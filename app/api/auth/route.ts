import { NextRequest, NextResponse } from 'next/server';
import { COOKIE, browserToken, checkCode, checkPassword, dropCode, isSecure, makeSession, readLogins, readSession, sameSite, saveLogins, sendCode, tooMany, type Role } from '../../../lib/server/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Bangladesh midnight: the login ends with the shop day. */
const midnight = () => { const day = 86400000, bd = 6 * 3600000; return Math.floor((Date.now() + bd) / day) * day + day - bd; };
const rootOf = (req: NextRequest) => /^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|$)/.test(req.headers.get('host') || '') ? 'madina_data_test' : 'madina_data';
const signedIn = async (req: NextRequest, role: Role, version: number) => {
  const until = midnight(), t = await browserToken(rootOf(req), role);
  const res = NextResponse.json({ secure: true, role, token: t.token, seconds: t.seconds });
  res.cookies.set(COOKIE, makeSession(rootOf(req), role, version, until), { httpOnly: true, secure: rootOf(req) === 'madina_data', sameSite: 'strict', path: '/', expires: new Date(until) });
  return res;
};
const no = (error: string, status = 400) => NextResponse.json({ secure: true, error }, { status });
const text = (v: unknown, max = 200) => typeof v === 'string' ? v.slice(0, max) : '';

/** Who am I? Gives a fresh database token to a browser that is signed in. */
export async function GET(req: NextRequest) {
  if (!isSecure()) return NextResponse.json({ secure: false });
  const s = readSession(req);
  if (!s || s.root !== rootOf(req)) return NextResponse.json({ secure: true, role: null });
  try {
    if ((await readLogins(s.root)).version !== s.version) return NextResponse.json({ secure: true, role: null }); // password was changed
    return await signedIn(req, s.role, s.version);
  } catch (e) { console.error('[auth]', e); return no('SERVER', 502); }
}

export async function POST(req: NextRequest) {
  if (!isSecure()) return NextResponse.json({ secure: false }, { status: 400 });
  if (!sameSite(req)) return no('FORBIDDEN', 403);
  if (tooMany(req, 'auth', 20, 300000)) return no('TOO_MANY', 429);
  let x: Record<string, unknown> = {};
  try { x = await req.json(); } catch { return no('BAD_REQUEST'); }
  const root = rootOf(req), role: Role = x.role === 'STAFF' ? 'STAFF' : 'ADMIN', s = readSession(req);
  try {
    switch (x.action) {
      case 'login': {
        const l = await checkPassword(root, role, text(x.username), text(x.password));
        return l ? await signedIn(req, role, l.version) : no('WRONG', 401);
      }
      case 'logout': { const res = NextResponse.json({ secure: true }); res.cookies.delete(COOKIE); return res; }
      case 'unlock': { // the admin opens the login settings, or confirms a reset
        const l = s?.role === 'ADMIN' && s.root === root ? await checkPassword(root, 'ADMIN', null, text(x.password)) : null;
        return l ? NextResponse.json({ secure: true, admin_user: l.admin_user, staff_user: l.staff_user, telegram_chat_id: l.telegram_chat_id, telegram_ready: !!l.telegram_bot_token }) : no('WRONG', 401);
      }
      case 'save': {
        if (s?.role !== 'ADMIN' || s.root !== root || !await checkPassword(root, 'ADMIN', null, text(x.password))) return no('WRONG', 401);
        const l = await saveLogins(root, {
          admin_user: text(x.admin_user) || undefined, admin_pass: text(x.admin_pass), staff_user: text(x.staff_user) || undefined, staff_pass: text(x.staff_pass),
          telegram_bot_token: text(x.telegram_bot_token) || undefined, telegram_chat_id: text(x.telegram_chat_id) || undefined,
        });
        return await signedIn(req, 'ADMIN', l.version);
      }
      case 'sendCode': { const r = await sendCode(root, role, text(x.shop)); return r === 'OK' ? NextResponse.json({ secure: true }) : no(r); }
      case 'checkCode': { const r = await checkCode(root, role, text(x.code)); return r === 'OK' ? NextResponse.json({ secure: true }) : no(r); }
      case 'reset': {
        const r = await checkCode(root, role, text(x.code));
        if (r !== 'OK') return no(r);
        const user = text(x.username), pass = text(x.newPassword);
        if (!user || !pass) return no('BAD_REQUEST');
        await saveLogins(root, role === 'ADMIN' ? { admin_user: user, admin_pass: pass } : { staff_user: user, staff_pass: pass });
        await dropCode(root);
        return NextResponse.json({ secure: true });
      }
      default: return no('BAD_REQUEST');
    }
  } catch (e) { console.error('[auth]', e); return no('SERVER', 502); }
}
