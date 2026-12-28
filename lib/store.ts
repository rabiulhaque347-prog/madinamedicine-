"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
// ============================================================
// STORE — makes every action instant and every save safe and small.
//
//   base  = what the cloud holds (last known), kept as small pieces
//   queue = actions done on this device that are not in the cloud yet
//   view  = base + queue; this is what the screen shows
//
// dispatch() changes the view at once and keeps the action in localStorage
// (so it survives a refresh or a power cut). In the background: take a short
// lock, download the pieces other devices changed, apply the actions on top,
// upload only the changed pieces in ONE atomic request.
//
// In the cloud:  books/<list>/<piece>      JSON text of some records
//                _rev/b/<list>/<piece>     stamp; ALSO the list of valid pieces
//                _rev/bv                   stamp of the newest save
//                _rev/b_ready              the old madina_v7_* lists were moved
//                _rev/_lock, _rev/_c_<device>
// A piece without a stamp does not count. So a very big change is uploaded
// first and then switched on in one small atomic request.
//
// The old madina_v7_* lists are never changed or deleted: they stay as a
// backup of the day of the move.
// ============================================================
import { applyOp, emptyBooks, newId, totals, type Books, type Op } from './accounting';
import { inboxFrom, type Rx } from './inbox';
import { cutAll, join, recut, sortPieces, type Name, type Piece } from './chunks';
import { DATA_ROOT, PRIVATE, SETTING_KEYS, fetchWithTimeout, getJson, listenRevs, newRev, ownRevs, patch, saveSettings, url } from './cloud';

type Raws = Record<string, string>;
const OLD_KEY: Record<Name, string> = {
  meds: 'madina_v7_meds', invoices: 'madina_v7_invoices', purchases: 'madina_v7_purchases', dueList: 'madina_v7_due_list',
  dueLog: 'madina_v7_due_collection_log', expenses: 'madina_v7_expenses', payments: 'madina_v7_payment_ledger', cash: 'madina_v7_cash_ledger',
  movements: 'madina_v7_stock_movements', audit: 'madina_v7_audit_log', companies: 'madina_v7_companies', medNames: 'madina_v7_mednames', medMeta: 'madina_v7_medmeta',
};
const NAMES = Object.keys(OLD_KEY) as Name[];
/** Enough to sell: loaded and shown first. The history follows. */
const FIRST: Name[] = ['meds', 'dueList', 'companies', 'medNames', 'medMeta'];
const LATER = NAMES.filter(n => !FIRST.includes(n));

let base = emptyBooks(), view = base;
const pieces = Object.fromEntries(NAMES.map(n => [n, [] as Piece[]])) as Record<Name, Piece[]>;
const revOf = Object.fromEntries(NAMES.map(n => [n, new Map<string, string>()])) as Record<Name, Map<string, string>>;
let baseV = '';        // _rev/bv that `base` belongs to ('' = unknown)
let complete = false;  // the whole history is in `base`
let oldFormat = false; // the cloud still has only the madina_v7_* lists
const oldRevs: Record<string, string> = {};

export type Stage = 'sell' | 'all' | 'failed';
interface Handlers {
  onView: (view: Books, changed: Set<Name>) => void;
  onError: (op: Op, message: string) => void;
  onStatus: (waiting: number, offline: boolean) => void;
  /** `fresh`: straight from the cloud, passwords included. */
  onSettings: (values: Raws, fresh: boolean) => void;
  onStage: (stage: Stage, empty: boolean) => void;
  /** Prescriptions sent by the phone app that nobody has taken yet. */
  onInbox: (list: Rx[]) => void;
  /** The phone app asks whether a computer is listening. */
  onPhone: (ping: string) => void;
}
let on: Handlers | null = null;

// ── Queue ────────────────────────────────────────────────────
const QUEUE_KEY = `madina_queue_${DATA_ROOT}`;
let memoryQueue: Op[] = []; // used only when localStorage is blocked
const readQueue = (): Op[] => { try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]'); } catch { return memoryQueue; } };
const writeQueue = (q: Op[]) => { memoryQueue = q; try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); } catch { /* memory only */ } };
export const waitingCount = () => readQueue().length;
const clientId = ((id = '') => () => {
  if (id) return id;
  try { id = localStorage.getItem('madina_device') || ''; } catch { /* blocked */ }
  if (!id) { id = Math.random().toString(36).slice(2, 12); try { localStorage.setItem('madina_device', id); } catch { /* blocked */ } }
  return id;
})();

// ── View ─────────────────────────────────────────────────────
export const getBooks = () => view;
export const isComplete = () => complete;
const emit = (next: Books) => {
  const changed = new Set(NAMES.filter(n => next[n] !== view[n]));
  view = next;
  if (changed.size) on?.onView(view, changed);
};
const replay = (from: Books, ops: Op[], bad?: Map<string, string>): Books => {
  let b = from;
  for (const op of ops) try { b = applyOp(b, op); } catch (e: any) { bad?.set(op.id, String(e?.message || e)); }
  return b;
};
const refresh = () => emit(replay(base, readQueue()));

const setPieces = (name: Name, next: Piece[]) => { pieces[name] = next; base = { ...base, [name]: join(next) }; };
const parse = (name: string, text: unknown): any[] => {
  const list = text == null ? [] : JSON.parse(String(text));
  if (!Array.isArray(list)) throw new Error(`BAD_DATA:${name}`); // never build on, or overwrite, unreadable data
  return list;
};
const breathe = () => new Promise(r => setTimeout(r, 0)); // let the screen answer taps between big steps
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

// ── Reading the cloud ────────────────────────────────────────
type RevTree = { [list: string]: Record<string, string> };
/** Download the pieces whose stamp differs from ours. */
const pullPieces = async (tree: RevTree, names: Name[]) => {
  await Promise.all(names.map(async name => {
    const want = tree[name] || {}, ids = Object.keys(want), mine = revOf[name];
    const need = ids.filter(id => mine.get(id) !== want[id]);
    if (!need.length && ids.length === pieces[name].length) return;
    let got: Record<string, string> = {};
    if (need.length > 6 && need.length > ids.length / 2) got = (await getJson(url(`books/${name}`), 120000)).value || {};
    else await Promise.all(need.map(async id => { got[id] = (await getJson(url(`books/${name}/${id}`), 60000)).value; }));
    const kept = new Map(pieces[name].map(p => [p.id, p]));
    const next: Piece[] = [];
    for (const id of ids) {
      if (!need.includes(id)) { next.push(kept.get(id)!); continue; }
      if (typeof got[id] !== 'string') throw new Error(`MISSING:${name}/${id}`); // replaced a moment ago: the next try sees it
      next.push({ id, items: parse(name, got[id]) });
    }
    revOf[name] = new Map(Object.entries(want));
    setPieces(name, sortPieces(name, next));
    if (!complete) void remember(); // a page closed in the middle of the first download goes on from here next time
  }));
};
/** Bring `base` up to date. Throws if anything cannot be read. */
const pull = async () => {
  const v = (await getJson(url('_rev/bv'))).value || '';
  if (v && v === baseV && complete) return;
  const tree = (await getJson(url('_rev/b'), 30000)).value || {};
  await pullPieces(tree, NAMES);
  baseV = v; complete = true; oldFormat = false;
};

/** The lists as the app stored them before. */
const uniqueIds = (name: Name, list: any[]): any[] => {
  if (name !== 'meds' && name !== 'purchases' && name !== 'dueList' && name !== 'expenses') return list;
  const seen = new Set();
  return list.map(x => { if (x.id != null && !seen.has(x.id)) { seen.add(x.id); return x; } return { ...x, id: newId() }; });
};
const pullOld = async (revs: Record<string, any>, names: Name[]) => {
  await Promise.all(names.map(async name => {
    const key = OLD_KEY[name], rev = typeof revs[key] === 'string' ? revs[key] : '';
    if (rev && oldRevs[key] === rev) return;
    const { value } = await getJson(url(key), 180000);
    base = { ...base, [name]: uniqueIds(name, parse(key, value)) };
    if (rev) oldRevs[key] = rev;
  }));
};

// ── Lock ─────────────────────────────────────────────────────
// The owner renews its lock every few seconds. No clocks are compared between
// devices: a lock that has not changed for LOCK_STALE ms (as seen here) belongs
// to a page that went away. The last request of a save gives up sooner than that.
const LOCK = '_rev/_lock', LOCK_STALE = 16000, OWN_STALE = 7000, LAST_STEP = 12000;
let held: string | null = null, beat: ReturnType<typeof setTimeout> | null = null, beating: Promise<void> = Promise.resolve();
const keepLock = () => { beat = setTimeout(() => { beating = renew().finally(() => { if (beat) keepLock(); }); }, 4000); };
const quiet = async () => { if (beat) clearTimeout(beat); beat = null; await beating; };
const own = (value: string) => { held = value; keepLock(); };
const takeLock = async () => {
  const mine = `${clientId()}-${newRev()}`;
  let seen: string | null = null, since = Date.now();
  for (;;) {
    const { value, etag } = await getJson(url(LOCK), 8000, { 'X-Firebase-ETag': 'true' });
    if (value !== seen) { seen = value; since = Date.now(); }
    // Our own old lock (page closed in the middle of a save) can go sooner: navigator.locks allows one saver per device.
    const ours = typeof value === 'string' && value.startsWith(`${clientId()}-`) && typeof navigator !== 'undefined' && !!navigator.locks;
    if (!value || Date.now() - since > (ours ? OWN_STALE : LOCK_STALE)) {
      const res = await fetchWithTimeout(url(LOCK), { method: 'PUT', body: JSON.stringify(mine), headers: { 'Content-Type': 'application/json', ...(etag ? { 'If-Match': etag } : {}) } }, 8000);
      if (res.ok) {
        if (etag) return own(mine);
        await sleep(250); // the browser hid the ETag: whoever wrote last owns it
        if ((await getJson(url(LOCK), 8000)).value === mine) return own(mine);
      } else if (res.status !== 412) throw new Error(`HTTP_${res.status}`);
    }
    await sleep(150 + Math.random() * 250);
  }
};
const renew = async () => {
  const next = `${clientId()}-${newRev()}`;
  try {
    const { value, etag } = await getJson(url(LOCK), 4000, { 'X-Firebase-ETag': 'true' });
    if (value !== held) { held = null; return; } // taken over: the save below notices it
    if ((await fetchWithTimeout(url(LOCK), { method: 'PUT', body: JSON.stringify(next), headers: { 'Content-Type': 'application/json', ...(etag ? { 'If-Match': etag } : {}) } }, 4000)).ok) held = next;
  } catch { /* the next beat tries again */ }
};
const freeLock = async () => {
  await quiet();
  const mine = held;
  held = null;
  if (!mine) return;
  try {
    const { value, etag } = await getJson(url(LOCK), 8000, { 'X-Firebase-ETag': 'true' });
    if (value === mine) await fetchWithTimeout(url(LOCK), { method: 'DELETE', headers: etag ? { 'If-Match': etag } : {} }, 8000);
  } catch { /* goes stale by itself */ }
};

// ── Writing ──────────────────────────────────────────────────
const BIG = 400_000;
/** Save `next`. Releases the lock in the same request. */
const write = async (next: Books, marker?: string, extra: Record<string, unknown> = {}) => {
  const names = NAMES.filter(n => oldFormat || next[n] !== base[n]);
  if (!names.length && !Object.keys(extra).length) return;
  const cut = new Map<Name, Piece[]>(), revs = new Map<Name, Map<string, string>>();
  const data: Record<string, string | null> = {}, stamps: Record<string, unknown> = {};
  let size = 0;
  const plan = (whole: boolean) => {
    size = 0;
    for (const k of Object.keys(data)) delete data[k];
    for (const k of Object.keys(stamps)) delete stamps[k];
    for (const n of names) {
      const prev = pieces[n], after = whole ? cutAll(n, next[n], prev) : recut(n, prev, next[n]), r = new Map<string, string>();
      const old = new Map(prev.map(p => [p.id, p]));
      for (const p of after) {
        if (old.get(p.id) === p) r.set(p.id, revOf[n].get(p.id)!);
        else {
          const text = JSON.stringify(p.items), rev = newRev();
          size += text.length;
          data[`books/${n}/${p.id}`] = text; stamps[`_rev/b/${n}/${p.id}`] = rev; r.set(p.id, rev);
        }
        old.delete(p.id);
      }
      for (const id of old.keys()) stamps[`_rev/b/${n}/${id}`] = null;
      cut.set(n, after); revs.set(n, r);
    }
  };
  plan(false);
  const staged = size > BIG;
  // Big change: new pieces get new names, so nobody sees them before the last step.
  if (staged && !oldFormat) plan(true);
  const v = newRev();
  Object.assign(stamps, extra, { '_rev/bv': v, [LOCK]: null });
  if (marker) stamps[`_rev/_c_${clientId()}`] = marker;
  const gone = Object.keys(stamps).filter(k => stamps[k] === null && k.startsWith('_rev/b/')).map(k => k.replace('_rev/b/', 'books/'));

  if (staged) {
    let part: Record<string, string | null> = {}, n = 0;
    const send = async () => { if (n) { for (let tries = 0; ; tries++) try { await patch(part, 90000); break; } catch (e) { if (tries > 3) throw e; await sleep(1000 * 2 ** tries); } part = {}; n = 0; } };
    for (const k of Object.keys(data)) { part[k] = data[k]; n += data[k]!.length; if (n > 300_000) await send(); }
    await send();
  } else for (const k of gone) data[k] = null;

  await quiet();
  if (!held) throw new Error('LOCK_LOST');
  ownRevs.add(v);
  try { await patch(staged ? stamps : { ...data, ...stamps }, LAST_STEP); }
  catch (e) { // no clear answer: look at what the cloud really holds
    if ((await getJson(url('_rev/bv'))).value !== v) { ownRevs.delete(v); throw e; }
  }
  held = null;
  if (staged && gone.length) void patch(Object.fromEntries(gone.map(k => [k, null])), 60000).catch(() => { /* unused leftovers */ });
  for (const n of names) { revOf[n] = revs.get(n)!; pieces[n] = cut.get(n)!; }
  base = next; baseV = v; complete = true; oldFormat = false;
};

// A page of the previous version may stay open on some computer and keep
// writing to the old lists. Its new bills are added here, once each.
const importOld = async () => {
  const { value: r } = await getJson(url('_rev'), 30000);
  const rev = r?.[OLD_KEY.invoices];
  if (!r?.b_ready || !rev || rev === r.b_old) return;
  const since = String(r.b_old_at || ''), known = new Set(base.invoices.map(i => i.transactionId));
  const list = parse(OLD_KEY.invoices, (await getJson(url(OLD_KEY.invoices), 180000)).value);
  const ops: Op[] = list.filter(i => i.transactionId && !i.isReturned && i.timestamp > since && !known.has(i.transactionId)).reverse()
    .map((i, k) => ({ id: i.transactionId, n: Date.now() * 1000 + k * 100, at: i.timestamp, kind: 'sale', x: { kind: 'sale', id: i.transactionId, at: i.timestamp, invoice: i, dueId: newId(), oldDue: null } }));
  await write(replay(base, ops), undefined, { '_rev/b_old': rev, '_rev/b_old_at': new Date(Date.now() - 600000).toISOString() });
  if (ops.length) console.warn(`[store] ${ops.length} bill(s) from a page of the old version were added`);
};
let oldPageWrote = false;

const saveQueue = async () => {
  if (!readQueue().length && !oldFormat && !oldPageWrote) return;
  await takeLock();
  try {
    if (oldFormat) {
      const revs = (await getJson(url('_rev'), 30000)).value || {};
      if (revs.b_ready) await pull(); // another device just did it
      else {
        await pullOld(revs, NAMES);
        const ops = readQueue(), bad = new Map<string, string>(), next = replay(base, ops, bad);
        await write(next, ops.at(-1)?.id, { '_rev/b_ready': '1', '_rev/b_old': revs[OLD_KEY.invoices] || '', '_rev/b_old_at': new Date(Date.now() - 600000).toISOString() });
        finish(ops, bad);
        return;
      }
    }
    const [, last] = await Promise.all([pull(), getJson(url(`_rev/_c_${clientId()}`)).then(r => r.value)]);
    if (oldPageWrote) { oldPageWrote = false; await importOld(); if (!held) await takeLock().then(pull); }
    // A save whose answer never reached us: those actions are already in the cloud.
    const queue = readQueue(), done = queue.findIndex(o => o.id === last);
    if (done >= 0) writeQueue(queue.slice(done + 1));
    const ops = readQueue(), bad = new Map<string, string>();
    if (!ops.length) return;
    await write(replay(base, ops, bad), ops.at(-1)!.id);
    finish(ops, bad);
  } finally { await freeLock(); }
};
const finish = (ops: Op[], bad: Map<string, string>) => {
  const saved = new Set(ops.map(o => o.id));
  writeQueue(readQueue().filter(o => !saved.has(o.id)));
  for (const op of ops) if (bad.has(op.id)) on?.onError(op, bad.get(op.id)!);
};

/** One saver at a time on this device, even with several tabs open. */
const alone = <T,>(job: () => Promise<T>): Promise<T> =>
  typeof navigator !== 'undefined' && navigator.locks ? navigator.locks.request(`madina-save-${DATA_ROOT}`, job) as Promise<T> : job();

let busy = false, missed = false, failures = 0;
let timer: ReturnType<typeof setTimeout> | null = null;
const wake = (ms: number) => { if (timer) clearTimeout(timer); timer = setTimeout(() => { timer = null; void run(); }, ms); };
const status = () => on?.onStatus(waitingCount(), failures > 0);
const run = async () => {
  if (busy || !complete) return; // the history is still coming: run() is called again after it
  busy = true;
  status();
  try { await alone(saveQueue); failures = 0; }
  catch (e) { failures++; console.warn('[store] will retry:', e); }
  finally { busy = false; }
  refresh(); rememberSoon(); status();
  if (failures) wake(Math.min(10000, 1000 * 1.6 ** (failures - 1)));
  else if (waitingCount()) wake(50);
  else if (missed) follow(50);
};
/** Read what other devices saved. */
let followTimer: ReturnType<typeof setTimeout> | null = null;
const follow = (ms: number) => {
  if (followTimer) return;
  followTimer = setTimeout(async () => {
    followTimer = null;
    if (busy || !complete) { missed = true; return; }
    busy = true; missed = false;
    let ok = true;
    try { await pull(); } catch { ok = false; } finally { busy = false; }
    refresh(); rememberSoon();
    if (waitingCount()) wake(50);
    if (!ok || missed) follow(ok ? 50 : 5000);
  }, ms);
};

/** Do one action. The screen changes at once; throws if the action is not allowed. */
export const dispatch = (op: Op): Books => {
  const next = applyOp(view, op);
  if (next === view) return view;
  writeQueue([...readQueue(), op]);
  emit(next); status();
  wake(failures ? 1000 : 250); // let the screen draw first
  return view;
};
/** Repairs, restore and reset: empty the queue, then change the newest cloud data under the lock. */
export const transact = async (change: (fresh: Books) => Promise<Books> | Books): Promise<Books> => {
  while (busy || !complete) await sleep(50);
  busy = true;
  try {
    await alone(async () => {
      await saveQueue();
      await takeLock();
      try { await pull(); await write(await change(base)); } finally { await freeLock(); }
    });
  } finally { busy = false; }
  refresh(); rememberSoon();
  if (waitingCount()) wake(50);
  return view;
};

// ── This device's copy ───────────────────────────────────────
// Opens the app at once next time. Passwords and tokens are never kept here.
const openDb = () => new Promise<IDBDatabase>((ok, no) => {
  const q = indexedDB.open(`madina2_${DATA_ROOT}`, 1);
  q.onupgradeneeded = () => q.result.createObjectStore('kv');
  q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error);
});
const keptRev = new Map<string, string>();
const readKept = async (prefix: string): Promise<[string, any][]> => {
  try {
    const db = await openDb();
    return await new Promise((ok, no) => {
      const range = IDBKeyRange.bound(prefix, `${prefix}~`), s = db.transaction('kv').objectStore('kv'), k = s.getAllKeys(range), v = s.getAll(range);
      v.onsuccess = () => { db.close(); ok(k.result.map((key, i) => [String(key).slice(prefix.length), v.result[i]])); };
      v.onerror = () => { db.close(); no(v.error); };
    });
  } catch { return []; }
};
const settings: Record<string, { rev: string; value: string }> = {};
let marked = false; // the copy on this device is known to be whole
const remember = async () => {
  if (oldFormat) return;
  const puts: [string, any][] = [], alive = new Set<string>(), whole = complete;
  const now = NAMES.map(n => [n, pieces[n], revOf[n]] as const), v = baseV; // one consistent picture
  for (const [n, list, revs] of now) for (const p of list) {
    const key = `b/${n}/${p.id}`, rev = revs.get(p.id)!;
    alive.add(key);
    if (keptRev.get(key) !== rev) { puts.push([key, { rev, value: JSON.stringify(p.items) }]); if (puts.length % 10 === 0) await breathe(); }
  }
  for (const k of Object.keys(settings)) if (!PRIVATE.test(k) && keptRev.get(`s/${k}`) !== settings[k].rev) puts.push([`s/${k}`, settings[k]]);
  const drops = whole ? [...keptRev.keys()].filter(k => k.startsWith('b/') && !alive.has(k)) : [];
  if (!puts.length && !drops.length && (!whole || marked)) return;
  try {
    const db = await openDb(), tx = db.transaction('kv', 'readwrite'), s = tx.objectStore('kv');
    for (const [k, x] of puts) s.put(x, k);
    for (const k of drops) s.delete(k);
    if (whole) { s.put({ v }, 'm/all'); marked = true; }
    tx.oncomplete = () => { for (const [k, x] of puts) keptRev.set(k, x.rev); for (const k of drops) keptRev.delete(k); db.close(); };
    tx.onerror = tx.onabort = () => db.close();
  } catch { /* private window or no space: only the next open is slower */ }
};
let rememberTimer: ReturnType<typeof setTimeout> | null = null;
const rememberSoon = () => { rememberTimer ??= setTimeout(() => { rememberTimer = null; void remember(); }, 4000); };
export const forgetDevice = () => { try { indexedDB.deleteDatabase(`madina2_${DATA_ROOT}`); } catch { /* nothing stored */ } };

const loadKept = async (names: Name[]) => {
  await Promise.all(names.map(async n => {
    const rows = await readKept(`b/${n}/`);
    if (!rows.length) return;
    const list: Piece[] = [], revs = new Map<string, string>();
    for (const [id, x] of rows) { list.push({ id, items: parse(n, x.value) }); revs.set(id, x.rev); keptRev.set(`b/${n}/${id}`, x.rev); }
    revOf[n] = revs; setPieces(n, sortPieces(n, list));
  }));
};

// ── Settings ─────────────────────────────────────────────────
const pullSettings = async (revs: Record<string, any>) => {
  const there = Object.keys((await getJson(url('', 'shallow=true'))).value || {});
  const need = SETTING_KEYS.filter(k => there.includes(k) && !k.endsWith('_otp') && (!revs[k] || settings[k]?.rev !== revs[k]));
  await Promise.all(need.map(async k => {
    const { value } = await getJson(url(k));
    if (typeof value === 'string') settings[k] = { rev: typeof revs[k] === 'string' ? revs[k] : '', value };
  }));
  on?.onSettings(Object.fromEntries(Object.keys(settings).map(k => [k, settings[k].value])), true);
};

// ── Start ────────────────────────────────────────────────────
/** Connect the screen. Shows this device's copy first, then the newest data, then follows live. */
export const start = (h: Handlers): (() => void) => {
  on = h;
  let stop = () => { };
  const online = () => { failures = 0; if (waitingCount()) wake(100); };
  const otherTab = (e: StorageEvent) => { if (e.key === QUEUE_KEY) { refresh(); status(); if (waitingCount()) wake(1500); else follow(50); } };
  window.addEventListener('online', online);
  window.addEventListener('storage', otherTab);
  // Page closed while holding the lock (but not in the last step of a save): let the others go on at once.
  const leaving = () => { if (held && beat) void fetch(url(LOCK), { method: 'DELETE', keepalive: true }).catch(() => { }); };
  window.addEventListener('pagehide', leaving);
  let stopped = false, sell = false, all = false;
  const stage = (s: Stage) => {
    if (s === 'sell') sell = true;
    if (s === 'all') { if (all) return; all = true; }
    if (!stopped) h.onStage(s, s === 'all' && !base.meds.length && !base.companies.length);
  };

  // Ask the browser never to throw this device's copy away: downloading everything again is the only big download left.
  if ('userAgentData' in navigator) void navigator.storage?.persist?.().catch(() => { /* only a wish */ }); // other browsers would show a question

  const begin = async () => {
    try { indexedDB.deleteDatabase(`madina_${DATA_ROOT}`); } catch { /* copy of the previous version */ }
    const full = (await readKept('m/')).length > 0;
    if (full) {
      for (const [k, x] of await readKept('s/')) { settings[k] = x; keptRev.set(`s/${k}`, x.rev); }
      h.onSettings(Object.fromEntries(Object.keys(settings).map(k => [k, settings[k].value])), false);
      await loadKept(FIRST);
      if (base.meds.length) { refresh(); stage('sell'); }
    } else await loadKept(NAMES); // what an interrupted first download left
    const revsNow = getJson(url('_rev'), 30000).then(r => r.value || {});
    revsNow.catch(() => { }); // handled below
    if (full) {
      await breathe();
      await loadKept(LATER);
      complete = true; refresh(); stage('all');
    }
    for (let tries = 0; !stopped; tries++) {
      try {
        const revs = tries ? (await getJson(url('_rev'), 30000)).value || {} : await revsNow;
        const shopSettings = pullSettings(revs);
        shopSettings.catch(() => { }); // awaited below
        busy = true;
        try {
          if (revs.b_ready) {
            const tree = revs.b || {};
            await pullPieces(tree, FIRST); refresh(); if (!sell) stage('sell');
            await pullPieces(tree, LATER);
            baseV = revs.bv || '';
          } else {
            oldFormat = true;
            await pullOld(revs, FIRST); refresh(); if (!sell) stage('sell');
            await pullOld(revs, LATER);
          }
          complete = true;
        } finally { busy = false; }
        await shopSettings;
        oldPageWrote = !!revs.b_ready && !!revs[OLD_KEY.invoices] && revs[OLD_KEY.invoices] !== revs.b_old;
        failures = 0;
        refresh(); stage('all'); rememberSoon();
        if (waitingCount() || oldFormat || oldPageWrote) wake(100); else status();
        break;
      } catch (e) {
        console.warn('[store] could not load:', e);
        failures++; status();
        if (!sell && tries >= 2) { stage('failed'); }
        await sleep(Math.min(10000, 1000 * 2 ** tries));
      }
    }
    if (stopped) return;
    stop = listenRevs((revs, every) => {
      const inbox = inboxFrom(revs, every);
      if (inbox) on?.onInbox(inbox);
      if (revs.rxPing && !every) on?.onPhone(revs.rxPing);
      if (revs.bv && revs.bv !== baseV && !ownRevs.has(revs.bv)) follow(300);
      const old = revs[OLD_KEY.invoices];
      if (old && !oldFormat && (!every || (revs.b_old && old !== revs.b_old))) { oldPageWrote = true; wake(3000); }
      const changed = SETTING_KEYS.filter(k => typeof revs[k] === 'string' && !k.endsWith('_otp') && settings[k]?.rev !== revs[k] && !ownRevs.has(revs[k]!));
      for (const k of changed) void getJson(url(k)).then(({ value }) => {
        if (typeof value !== 'string') return;
        settings[k] = { rev: revs[k]!, value };
        on?.onSettings({ [k]: value }, true); rememberSoon();
      }).catch(() => { /* the next change or opening gets it */ });
    });
  };
  void begin();
  return () => { stopped = true; on = null; stop(); window.removeEventListener('online', online); window.removeEventListener('storage', otherTab); window.removeEventListener('pagehide', leaving); };
};

// ── Backup files (same format as always) ─────────────────────
export const exportAll = async (): Promise<Raws | null> => {
  if (!complete) return null;
  try { if (!busy) await pull(); await pullSettings((await getJson(url('_rev'), 30000)).value || {}); } catch { return null; }
  refresh();
  const t = totals(view.invoices), out: Raws = {};
  for (const k of Object.keys(settings)) out[k] = settings[k].value;
  for (const n of NAMES) out[OLD_KEY[n]] = JSON.stringify(view[n]);
  return { ...out, madina_v7_sales: String(t.sales), madina_v7_profit: String(t.profit) };
};
/** Everything in the backup replaces the shop data. Lists switch over in one atomic step. */
export const importAll = async (data: Record<string, unknown>, withLogins: boolean): Promise<void> => {
  const next = { ...emptyBooks() } as Record<Name, any[]>;
  for (const n of NAMES) next[n] = uniqueIds(n, parse(OLD_KEY[n], data[OLD_KEY[n]]));
  await transact(() => next as Books);
  const values = Object.fromEntries(SETTING_KEYS.filter(k => !k.endsWith('_otp') && (withLogins || !PRIVATE.test(k))).map(k => [k, typeof data[k] === 'string' ? data[k] as string : null]));
  if (!await saveSettings(values)) throw new Error('SETTINGS_FAILED');
};
