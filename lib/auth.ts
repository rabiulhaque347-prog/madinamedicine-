"use client";
// Browser side of the server login (lib/server/auth.ts). When the server has no
// FIREBASE_SERVICE_ACCOUNT, `secure` is false and the app keeps its old login.
import { onDenied, setDbToken } from './cloud';

export interface Who { secure: boolean; role: 'ADMIN' | 'STAFF' | null; offline?: boolean }
const FLAG = 'madina_secure';
export const wasSecure = () => { try { return localStorage.getItem(FLAG) === '1'; } catch { return false; } };

let renewTimer: ReturnType<typeof setTimeout> | null = null;
const accept = (x: { secure?: boolean; role?: Who['role']; token?: string; seconds?: number }): Who => {
  try { localStorage.setItem(FLAG, x.secure ? '1' : '0'); } catch { /* blocked */ }
  if (x.token) {
    setDbToken(x.token);
    if (renewTimer) clearTimeout(renewTimer);
    renewTimer = setTimeout(() => void whoAmI(), Math.max(60, (x.seconds || 3600) - 300) * 1000);
  }
  return { secure: !!x.secure, role: x.token ? x.role ?? null : null };
};
let asking: Promise<Who> | null = null;
export const whoAmI = (): Promise<Who> => asking ??= fetch('/api/auth', { cache: 'no-store' })
  .then(r => { if (!r.ok) throw new Error(`HTTP_${r.status}`); return r.json(); }).then(accept)
  .catch((): Who => ({ secure: wasSecure(), role: null, offline: true })).finally(() => { asking = null; });
// The database refused a request: the one-hour token is over (a phone that slept), so get a new one.
onDenied(async () => { const w = await whoAmI(); return w.secure && w.role !== null; });

/** Ask the server. `error` is a short code, or 'OFFLINE'. */
export const authCall = async (action: string, data: Record<string, string> = {}): Promise<Record<string, string> & { error?: string }> => {
  try {
    const x = await (await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...data }) })).json();
    if (x.token) accept(x);
    return x;
  } catch { return { error: 'OFFLINE' }; }
};
