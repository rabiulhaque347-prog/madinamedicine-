"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
// ============================================================
// PHONE -> COMPUTER. The camera app (/scan) puts a read prescription at
// /_rev/rx/<id>. Every open shop page already listens to /_rev, so it is
// there within a second. The computer that takes it removes it. Sent are the
// medicines and a small picture of each medicine line (/rx/<id>), never the
// whole photo.
//   /_rev/rxPing, rxPong   "is a computer listening?" and its answer
//   /rxLearn               how the pharmacist corrected readings
// ============================================================
import { fetchWithTimeout, getJson, patch, url } from './cloud';
import type { Learned, Line } from './prescription';

/** A line that does not depend on the order of a list: `meds` are medicine ids. */
export interface SentLine extends Omit<Line, 'meds'> { meds: any[] }
export interface Rx { id: string; at: number; lines: SentLine[] }
const KEEP = 2 * 3600 * 1000;
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const sendRx = async (lines: (Line & { crop?: string | null })[]): Promise<string> => {
  const id = newId();
  const sent: SentLine[] = lines.map(({ crop: _crop, ...x }) => ({ ...x, meds: x.meds.map(m => m.id) }));
  await patch({ [`rx/${id}`]: JSON.stringify(lines.map(x => x.crop ?? null)), [`_rev/rx/${id}`]: JSON.stringify({ at: Date.now(), lines: sent }) }, 20000);
  return id;
};
export const isTaken = async (id: string) => (await getJson(url(`_rev/rx/${id}`), 8000)).value === null;
const dropRx = (id: string) => void patch({ [`rx/${id}`]: null, [`_rev/rx/${id}`]: null }, 15000).catch(() => { /* removed again the next time it is seen */ });
/** The handwriting of each line. */
export const cropsOf = async (id: string): Promise<(string | null)[]> => {
  const { value } = await getJson(url(`rx/${id}`), 20000), list = JSON.parse(value ?? '[]');
  return Array.isArray(list) ? list.map(x => typeof x === 'string' && x.startsWith('data:image/jpeg;base64,') ? x : null) : [];
};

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
      if (Date.now() - x.at > KEEP || !Array.isArray(x.lines)) { dropRx(id); continue; }
      waiting.set(id, { id, at: x.at, lines: x.lines }); changed = true;
    } catch { dropRx(id); }
  }
  return changed ? [...waiting.values()].sort((a, b) => a.at - b.at) : null;
};

/** Phone: does a computer with the website open answer? */
export const findComputer = async (): Promise<boolean> => {
  const id = newId();
  try {
    await patch({ '_rev/rxPing': id }, 8000);
    for (let i = 0; i < 5; i++) {
      await new Promise(r => setTimeout(r, 700));
      if ((await getJson(url('_rev/rxPong'), 6000)).value === id) return true;
    }
  } catch { /* offline */ }
  return false;
};
export const answerPhone = (id: string) => void fetchWithTimeout(url('_rev/rxPong'), { method: 'PUT', body: JSON.stringify(id) }, 8000).catch(() => { /* the phone asks again */ });

/** What the pharmacist taught so far. An empty list when it cannot be read: only a help. */
export const loadLearned = async (): Promise<Learned> => { try { return (await getJson(url('rxLearn'), 10000)).value ?? {}; } catch { return {}; } };
export const learn = async (lessons: { key: string; med: any; name: string }[]) => {
  if (!lessons.length) return;
  const now = await loadLearned(), body: Record<string, unknown> = {};
  for (const l of lessons) body[`rxLearn/${l.key}`] = { med: l.med, name: l.name, n: now[l.key]?.med === l.med ? now[l.key].n + 1 : 1 }; // another choice starts again
  await patch(body, 10000).catch(() => { /* next time */ });
};
