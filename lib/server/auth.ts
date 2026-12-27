// ============================================================
// SERVER LOGIN — used when FIREBASE_SERVICE_ACCOUNT is set on the server.
//
// Without it the app keeps its previous login. With it:
//   * passwords are checked here and kept only as hashes in /madina_private,
//     which no browser can read
//   * a signed-in browser gets a one-hour database token, so the database
//     rules (firebase-database-rules.json) can refuse everybody else
//   * the session is an HttpOnly cookie signed by the server
// ============================================================
import { createHmac, createSign, randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { FIREBASE_CONFIG } from '../config';

export type Role = 'ADMIN' | 'STAFF';
const account: { client_email: string; private_key: string } | null = (() => {
  try {
    const a = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '');
    return a.client_email && a.private_key ? { client_email: a.client_email, private_key: String(a.private_key).replace(/\\n/g, '\n') } : null;
  } catch { return null; }
})();
export const isSecure = () => account !== null;

// ── Tokens ───────────────────────────────────────────────────
const b64 = (x: object) => Buffer.from(JSON.stringify(x)).toString('base64url');
const customToken = (uid: string, claims: object) => {
  const now = Math.floor(Date.now() / 1000);
  const text = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: account!.client_email, sub: account!.client_email, uid, claims, iat: now, exp: now + 3600,
    aud: 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit',
  })}`;
  return `${text}.${createSign('RSA-SHA256').update(text).sign(account!.private_key).toString('base64url')}`;
};
const AUTH_HOST = process.env.FIREBASE_AUTH_URL || 'https://identitytoolkit.googleapis.com';
const signIn = async (uid: string, claims: object): Promise<{ token: string; seconds: number }> => {
  const res = await fetch(`${AUTH_HOST}/v1/accounts:signInWithCustomToken?key=${FIREBASE_CONFIG.apiKey}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: customToken(uid, claims), returnSecureToken: true }),
  });
  if (!res.ok) throw new Error(`FIREBASE_AUTH_${res.status}: ${(await res.text()).slice(0, 200)}`);
  const x = await res.json();
  return { token: x.idToken, seconds: Number(x.expiresIn) || 3600 };
};
export const browserToken = (root: string, role: Role) => signIn(`${root}-${role.toLowerCase()}`, { root, role });

let own = { token: '', until: 0 };
const db = async (path: string, init?: { method: string; body: unknown }) => {
  if (Date.now() > own.until) { const t = await signIn('shop-server', { server: true }); own = { token: t.token, until: Date.now() + (t.seconds - 120) * 1000 }; }
  const res = await fetch(`${FIREBASE_CONFIG.databaseURL}/${path}.json?auth=${own.token}`, { cache: 'no-store', ...(init ? { method: init.method, body: JSON.stringify(init.body) } : {}) });
  if (!res.ok) throw new Error(`DB_${res.status}`);
  return res.json();
};

// ── Passwords ────────────────────────────────────────────────
const hash = (password: string, salt = randomBytes(16).toString('hex')) => `${salt}:${scryptSync(password, salt, 32).toString('hex')}`;
const matches = (password: string, stored: string) => {
  const [salt, key] = stored.split(':');
  const a = Buffer.from(key || '', 'hex'), b = scryptSync(password, salt || '', 32);
  return a.length === b.length && timingSafeEqual(a, b);
};
interface Logins { admin_user: string; admin_hash: string; staff_user: string; staff_hash: string; telegram_bot_token: string; telegram_chat_id: string; version: number }
const place = (root: string) => `madina_private/${root}`;
/** Reads the logins. The first time, the old readable passwords are moved here and removed from the shop data. */
export const readLogins = async (root: string): Promise<Logins> => {
  const kept = await db(`${place(root)}/logins`);
  if (kept) return { telegram_bot_token: '', telegram_chat_id: '', version: 1, ...kept };
  const keys = ['admin_user', 'admin_pass', 'staff_user', 'staff_pass', 'telegram_bot_token', 'telegram_chat_id', 'creator_user', 'creator_pass'];
  const old = Object.fromEntries(await Promise.all(keys.map(async k => [k, await db(`${root}/madina_v7_${k}`)] as const)));
  const next: Logins = {
    admin_user: old.admin_user || 'admin', admin_hash: hash(old.admin_pass || '2026'), staff_user: old.staff_user || 'staff', staff_hash: hash(old.staff_pass || 'staff123'),
    telegram_bot_token: old.telegram_bot_token || '', telegram_chat_id: old.telegram_chat_id || '', version: 1,
  };
  await db(`${place(root)}/logins`, { method: 'PUT', body: next });
  await db(root, { method: 'PATCH', body: Object.fromEntries(keys.flatMap(k => [[`madina_v7_${k}`, null], [`_rev/madina_v7_${k}`, null]])) });
  return next;
};
export const saveLogins = async (root: string, x: { admin_user?: string; admin_pass?: string; staff_user?: string; staff_pass?: string; telegram_bot_token?: string; telegram_chat_id?: string }) => {
  const now = await readLogins(root), { admin_pass, staff_pass, ...rest } = x;
  const next: Logins = { ...now, ...Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v === 'string')) };
  if (admin_pass) next.admin_hash = hash(admin_pass);
  if (staff_pass) next.staff_hash = hash(staff_pass);
  if (admin_pass || staff_pass) next.version = now.version + 1; // signs out everybody else
  await db(`${place(root)}/logins`, { method: 'PUT', body: next });
  return next;
};
export const checkPassword = async (root: string, role: Role, username: string | null, password: string) => {
  const l = await readLogins(root), admin = role === 'ADMIN';
  const good = matches(password, admin ? l.admin_hash : l.staff_hash); // always computed, so timing tells nothing
  return good && (username === null || username === (admin ? l.admin_user : l.staff_user)) ? l : null;
};

// ── Session cookie ───────────────────────────────────────────
export const COOKIE = 'madina_session';
const sign = (text: string) => createHmac('sha256', account!.private_key).update(text).digest('base64url');
export const makeSession = (root: string, role: Role, version: number, until: number) => {
  const text = Buffer.from(JSON.stringify({ root, role, version, until })).toString('base64url');
  return `${text}.${sign(text)}`;
};
export const readSession = (req: NextRequest): { root: string; role: Role; version: number; until: number } | null => {
  if (!account) return null;
  const [text, sig] = (req.cookies.get(COOKIE)?.value || '').split('.');
  if (!text || !sig) return null;
  const a = Buffer.from(sig), b = Buffer.from(sign(text));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try { const s = JSON.parse(Buffer.from(text, 'base64url').toString()); return s.until > Date.now() ? s : null; } catch { return null; }
};

// ── Forgotten password ───────────────────────────────────────
export const sendCode = async (root: string, role: Role, shop: string) => {
  const l = await readLogins(root);
  if (!l.telegram_bot_token || !l.telegram_chat_id) return 'NO_TELEGRAM';
  const code = String(randomInt(100000, 1000000));
  const res = await fetch(`https://api.telegram.org/bot${l.telegram_bot_token}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: l.telegram_chat_id, text: `🔐 ${shop.slice(0, 60)}\n${role === 'ADMIN' ? 'Admin' : 'Staff'} password reset code:\n${code}\n\nThis code expires in 5 minutes. If you didn't request this, ignore this message.` }),
  });
  if (!res.ok) return 'TELEGRAM_FAILED';
  await db(`${place(root)}/code`, { method: 'PUT', body: { hash: hash(code), role, until: Date.now() + 300000, tries: 0 } });
  return 'OK';
};
export const checkCode = async (root: string, role: Role, code: string) => {
  const c = await db(`${place(root)}/code`);
  if (!c || c.role !== role) return 'NONE';
  if (Date.now() > c.until || c.tries >= 5) return 'EXPIRED';
  if (matches(code, c.hash)) return 'OK';
  await db(`${place(root)}/code/tries`, { method: 'PUT', body: c.tries + 1 });
  return 'WRONG';
};
export const dropCode = (root: string) => db(`${place(root)}/code`, { method: 'PUT', body: null });

// ── Requests ─────────────────────────────────────────────────
/** Only this website's own pages may call the server routes. */
export const sameSite = (req: NextRequest) => {
  try { return new URL(req.headers.get('origin') || req.headers.get('referer') || '').host === req.headers.get('host'); } catch { return false; }
};
const hits = new Map<string, number[]>();
/** Best effort: the counter lives in this server instance. */
export const tooMany = (req: NextRequest, kind: string, limit: number, ms: number) => {
  const key = `${kind}|${(req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim()}`, now = Date.now();
  const recent = (hits.get(key) || []).filter(t => now - t < ms);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
  return recent.length > limit;
};
