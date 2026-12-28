"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
// ============================================================
// CLOUD — Firebase Realtime Database over plain REST.
//
//   /madina_data/madina_v7_*      shop settings, one small value each
//   /madina_data/books/<list>/<piece>   shop records (see store.ts)
//   /madina_data/_rev             a short stamp per value: devices listen only
//                                 to this and download just what changed
//
// On localhost everything lives under /madina_data_test, so test sales never
// reach the real shop.
// ============================================================

import { FIREBASE_CONFIG } from './config';
export const isFirebaseConfigured = () => !!FIREBASE_CONFIG.databaseURL;

const host = typeof window === 'undefined' ? '' : window.location.hostname;
export const IS_LOCAL = host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0';
export const DATA_ROOT = IS_LOCAL ? 'madina_data_test' : 'madina_data';
/** On localhost the login page is skipped. */
export const DEV_BYPASS_LOGIN = IS_LOCAL;

// Increase when the backup format changes. Older backups can still be restored.
export const BACKUP_SCHEMA_VERSION = 6;
export const MIN_RESTORE_SCHEMA_VERSION = 1;

/** Shop settings kept in the cloud. (The logo stays on the device: it is a big image.) */
export const SETTING_KEYS = [
  'admin_user', 'admin_pass', 'staff_user', 'staff_pass', 'creator_user', 'creator_pass', 'telegram_bot_token', 'telegram_chat_id',
  'reset_otp', 'staff_perms', 'admin_perms', 'system_locked', 'creator_notice', 'name', 'slogan', 'address', 'currency', 'vat', 'threshold', 'footer',
].map(k => `madina_v7_${k}`);
/** Never kept on the device. */
export const PRIVATE = /_(pass|user|bot_token|chat_id|otp)$/;

// ── Requests ─────────────────────────────────────────────────
let token = '';
/** Signed-in token, used when the database is closed to strangers. */
export const setDbToken = (t: string) => { token = t; };
/** URL of a database path. '' = the whole database. */
export const absUrl = (path: string, query = ''): string => {
  const q = [query, token && `auth=${token}`].filter(Boolean).join('&');
  return `${FIREBASE_CONFIG.databaseURL}/${path}.json${q ? `?${q}` : ''}`;
};
/** URL of a path inside this shop's data. */
export const url = (path = '', query = '') => absUrl(path ? `${DATA_ROOT}/${path}` : DATA_ROOT, query);

let renew: (() => Promise<boolean>) | null = null;
/** What to do when the database refuses a request. True = there is a new token, try again. */
export const onDenied = (f: () => Promise<boolean>) => { renew = f; };
const request = async (address: string, options: RequestInit): Promise<Response> => {
  // Firebase answers a write with a copy of everything written, and counts it as a download. "silent" stops that.
  // It refuses "silent" together with If-Match (the lock), whose answers are a few letters anyway.
  if ((options.method === 'PATCH' || options.method === 'PUT') && !new Headers(options.headers).has('If-Match')) address += `${address.includes('?') ? '&' : '?'}print=silent`;
  const res = await fetch(address, options);
  if (res.status !== 401 || !renew || !await renew()) return res;
  const [path, query = ''] = address.split('?');
  return fetch(`${path}?${[...query.split('&').filter(q => q && !q.startsWith('auth=')), `auth=${token}`].join('&')}`, options);
};
export const fetchWithTimeout = (address: string, options: RequestInit = {}, timeoutMs = 10000): Promise<Response> => {
  const c = new AbortController(), timer = setTimeout(() => c.abort(), timeoutMs);
  return request(address, { ...options, signal: c.signal }).finally(() => clearTimeout(timer));
};
export const getJson = async (address: string, timeout = 15000, headers?: Record<string, string>) => {
  const c = new AbortController(), timer = setTimeout(() => c.abort(), timeout); // covers the download too
  try {
    const res = await request(address, { headers, signal: c.signal });
    if (!res.ok) throw new Error(`HTTP_${res.status}`);
    return { value: await res.json(), etag: res.headers.get('ETag') };
  } finally { clearTimeout(timer); }
};
/** One request: all paths are written, or none. Throws when the answer is not a clear yes. */
export const patch = async (body: Record<string, unknown>, timeout: number): Promise<void> => {
  const res = await fetchWithTimeout(url(), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, timeout);
  if (!res.ok) throw new Error(`HTTP_${res.status}`);
};
/** Safety copy outside the shop data. */
export const putBackup = async (name: string, data: unknown): Promise<boolean> => {
  try {
    return (await fetchWithTimeout(absUrl(`${IS_LOCAL ? 'madina_backups_test' : 'madina_backups'}/${name}`), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }, 180000)).ok;
  } catch { return false; }
};
export const newRev = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');

// ── Settings ─────────────────────────────────────────────────
type SaveListener = (pendingCount: number, hasFailure: boolean) => void;
export const saveListeners = new Set<SaveListener>();
let pendingSaves = 0;
const tell = (failed: boolean) => { for (const l of saveListeners) l(pendingSaves, failed); };
/** Stamps written by this page, so its own echo is not downloaded again. */
export const ownRevs = new Set<string>();

export const saveSettings = async (values: Record<string, string | null>): Promise<boolean> => {
  const body: Record<string, string | null> = {};
  for (const k of Object.keys(values)) {
    const rev = newRev();
    ownRevs.add(rev);
    body[k] = values[k];
    body[`_rev/${k}`] = values[k] === null ? null : rev;
  }
  pendingSaves++; tell(false);
  let ok = true;
  try { await patch(body, 15000); } catch { ok = false; }
  pendingSaves--; tell(!ok);
  return ok;
};
export const cloudSet = (key: string, value: string) => saveSettings({ [key]: value });
export const getSetting = async (key: string): Promise<string | null> => {
  try { const { value } = await getJson(url(key)); return typeof value === 'string' ? value : null; } catch { return null; }
};

// ── Live changes ─────────────────────────────────────────────
/** Follow /_rev. Gives a flat map of changed stamps; the first call after (re)connecting holds all of them. */
export const listenRevs = (onRevs: (revs: Record<string, string | null>, all: boolean) => void): (() => void) => {
  let es: EventSource | null = null, timer: ReturnType<typeof setTimeout> | null = null, delay = 2000, stopped = false;
  const flat = (path: string, v: any, out: Record<string, string | null>) => {
    if (v && typeof v === 'object') for (const k of Object.keys(v)) flat(`${path}/${k}`, v[k], out);
    else out[path.split('/').filter(Boolean).join('/')] = v == null ? null : String(v);
  };
  const open = () => {
    if (stopped || es) return;
    if (timer) { clearTimeout(timer); timer = null; }
    es = new EventSource(url('_rev'));
    const on = (e: MessageEvent) => {
      try {
        const { path, data } = JSON.parse(e.data), out: Record<string, string | null> = {};
        flat(path || '/', data, out);
        delay = 2000;
        onRevs(out, (path || '/') === '/' && e.type === 'put');
      } catch { /* malformed event */ }
    };
    const again = () => {
      es?.close(); es = null;
      if (stopped || timer) return;
      timer = setTimeout(() => { timer = null; open(); }, delay);
      delay = Math.min(delay * 2, 60000);
    };
    es.addEventListener('put', on); es.addEventListener('patch', on);
    es.addEventListener('auth_revoked', again); es.addEventListener('cancel', again);
    es.onerror = again;
  };
  const wakeUp = () => { if (document.visibilityState !== 'hidden') { delay = 2000; open(); } };
  open();
  document.addEventListener('visibilitychange', wakeUp);
  window.addEventListener('online', wakeUp);
  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
    document.removeEventListener('visibilitychange', wakeUp);
    window.removeEventListener('online', wakeUp);
    es?.close();
  };
};
