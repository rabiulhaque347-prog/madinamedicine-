"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
// The medicine list for the camera app. The phone keeps the pieces it has and
// downloads only those that changed since the last time.
import { DATA_ROOT, getJson, url } from './cloud';

type Kept = Record<string, { rev: string; text: string }>;
const open = () => new Promise<IDBDatabase>((ok, no) => {
  const q = indexedDB.open(`madina_camera_${DATA_ROOT}`, 1);
  q.onupgradeneeded = () => q.result.createObjectStore('kv');
  q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error);
});
const read = async (): Promise<Kept> => {
  try {
    const db = await open();
    return await new Promise((ok, no) => {
      const r = db.transaction('kv').objectStore('kv').get('meds');
      r.onsuccess = () => { db.close(); ok(r.result ?? {}); };
      r.onerror = () => { db.close(); no(r.error); };
    });
  } catch { return {}; } // private window: download everything
};
const keep = async (x: Kept) => {
  try {
    const db = await open(), tx = db.transaction('kv', 'readwrite');
    tx.objectStore('kv').put(x, 'meds');
    tx.oncomplete = tx.onerror = tx.onabort = () => db.close();
  } catch { /* only the next opening downloads more */ }
};

export const loadMeds = async (): Promise<any[]> => {
  const [{ value }, had] = await Promise.all([getJson(url('_rev/b/meds')), read()]);
  const want: Record<string, string> = value || {}, ids = Object.keys(want).sort(), need = ids.filter(id => had[id]?.rev !== want[id]);
  const all = need.length > 6 && need.length > ids.length / 2 ? (await getJson(url('books/meds'), 60000)).value || {} : null;
  const got = Object.fromEntries(await Promise.all(need.map(async id => [id, all ? all[id] : (await getJson(url(`books/meds/${id}`), 30000)).value] as const)));
  const now: Kept = {};
  for (const id of ids) {
    const text = id in got ? got[id] : had[id].text;
    if (typeof text !== 'string') throw new Error(`MISSING:meds/${id}`); // replaced a moment ago: the next try sees it
    now[id] = { rev: want[id], text };
  }
  const meds = ids.flatMap(id => JSON.parse(now[id].text) as any[]);
  if (need.length || Object.keys(had).length !== ids.length) void keep(now);
  return meds;
};
