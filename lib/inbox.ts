"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
// ============================================================
// PHONE -> COMPUTER. The camera app (/scan) puts a read prescription at
// /_rev/rx/<id>. Every open shop page already listens to /_rev, so it is
// there within a second. The computer that takes it removes it. Only the
// medicines are sent: no photo, no patient.
// ============================================================
import { fetchWithTimeout, getJson, patch, url } from './cloud';
import type { ReadItem } from './prescription';

/** A line that does not depend on the order of a list: `med` is the medicine's id. */
export interface SentItem extends Omit<ReadItem, 'shop'> { med: any | null }
export interface Rx { id: string; at: number; items: SentItem[] }
const KEEP = 2 * 3600 * 1000;

export const sendRx = async (items: SentItem[]): Promise<string> => {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  await patch({ [`_rev/rx/${id}`]: JSON.stringify({ at: Date.now(), items }) }, 15000);
  return id;
};
export const isTaken = async (id: string) => (await getJson(url(`_rev/rx/${id}`), 8000)).value === null;
export const dropRx = (id: string) => void fetchWithTimeout(url(`_rev/rx/${id}`), { method: 'DELETE' }, 15000).catch(() => { /* removed again the next time it is seen */ });

const waiting = new Map<string, Rx>(), done = new Set<string>();
export const finishRx = (id: string) => { done.add(id); waiting.delete(id); dropRx(id); };
/** Feed the changed stamps in; gives the waiting list when it changed. */
export const inboxFrom = (revs: Record<string, string | null>, every: boolean): Rx[] | null => {
  const keys = Object.keys(revs).filter(k => k.startsWith('rx/'));
  let changed = false;
  if (every) for (const id of [...waiting.keys()]) if (!(`rx/${id}` in revs)) { waiting.delete(id); changed = true; }
  for (const k of keys) {
    const id = k.slice(3), text = revs[k];
    if (text === null) { changed = waiting.delete(id) || changed; continue; }
    if (done.has(id)) { dropRx(id); continue; }
    try {
      const x = JSON.parse(text);
      if (Date.now() - x.at > KEEP || !Array.isArray(x.items)) { dropRx(id); continue; }
      waiting.set(id, { id, at: x.at, items: x.items }); changed = true;
    } catch { dropRx(id); }
  }
  return changed ? [...waiting.values()].sort((a, b) => a.at - b.at) : null;
};
