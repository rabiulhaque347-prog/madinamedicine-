/* eslint-disable @typescript-eslint/no-explicit-any */
// ============================================================
// CHUNKS — every list is kept in the cloud as small pieces.
//
// One sale used to upload whole lists again (17 MB on the live shop). Now a
// list is cut into pieces and only the pieces that changed are uploaded.
// Pieces are neighbouring parts of the list, in order, so joining them always
// gives back exactly the same list. Pure functions, tested in chunks.test.ts.
// ============================================================
import type { Books } from './accounting';

export type Name = keyof Books;
export interface Piece { id: string; items: any[] }

/** Records per piece while the shop works (about 30 KB), and for old history (about 200 KB). */
const SIZE: Record<Name, number> = {
  invoices: 30, movements: 120, payments: 100, cash: 100, purchases: 60, dueLog: 100, expenses: 100, audit: 100,
  meds: 60, dueList: 40, medMeta: 150, medNames: 500, companies: 500,
};
const ARCHIVE = 6;
/** These lists get new records at the front; all others at the end. */
const NEW_FIRST = new Set<Name>(['invoices', 'movements', 'payments', 'cash', 'purchases', 'dueLog', 'expenses', 'audit']);

const idOf = (n: number) => `c${String(n).padStart(6, '0')}`;
const numOf = (id: string) => parseInt(id.slice(1), 10);
/** Order of the pieces in the list. Ids only grow, so "newest first" lists are read backwards. */
export const sortPieces = (name: Name, pieces: Piece[]): Piece[] =>
  [...pieces].sort((a, b) => (NEW_FIRST.has(name) ? -1 : 1) * (numOf(a.id) - numOf(b.id)));
export const join = (pieces: Piece[]): any[] => pieces.length === 1 ? pieces[0].items : pieces.flatMap(p => p.items);

/** Cut a whole list into new pieces with ids above `after`. */
export const cutAll = (name: Name, list: any[], after: Piece[]): Piece[] => {
  let n = after.reduce((m, p) => Math.max(m, numOf(p.id)), 0);
  const first = NEW_FIRST.has(name), all = first ? [...list].reverse() : list, out: Piece[] = [];
  // Archive-size pieces for the bulk; the newest records stay in a small piece because they change most.
  const live = NEW_FIRST.has(name) ? SIZE[name] : all.length, big = SIZE[name] * (first ? ARCHIVE : 1);
  const bulk = Math.max(0, all.length - live);
  for (let i = 0; i < all.length;) {
    const end = i < bulk ? Math.min(bulk, i + big) : Math.min(all.length, i + SIZE[name]);
    const items = all.slice(i, end);
    out.push({ id: idOf(++n), items: first ? items.reverse() : items });
    i = end;
  }
  return sortPieces(name, out);
};

const same = (a: any[], b: any[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * Pieces of `next`, given the pieces of the list before it. Unchanged records
 * must be the same objects (lib/accounting guarantees that). A piece that did
 * not change is returned as the same object.
 */
export const recut = (name: Name, prev: Piece[], next: any[]): Piece[] => {
  if (!prev.length) return cutAll(name, next, prev);
  const old = join(prev), owner: number[] = [];
  prev.forEach((p, i) => { for (let k = 0; k < p.items.length; k++) owner.push(i); });
  const at = new Map(old.map((x, i) => [x, i])), kept = new Set(next);
  const parts: any[][] = prev.map(() => []), fresh: any[] = [];
  const first = NEW_FIRST.has(name), last = old.length - 1;
  let p = 0, piece = 0;
  for (const x of next) {
    const i = at.get(x);
    if (i !== undefined) { p = i + 1; piece = Math.max(piece, owner[i]); parts[piece].push(x); }
    else if (p <= last && !kept.has(old[p])) { piece = Math.max(piece, owner[p]); p++; parts[piece].push(x); } // edited in place
    else if (first ? p === 0 : p > last) fresh.push(x); // really new
    else parts[piece].push(x);
  }
  // New records join the newest piece until it is full.
  let made: Piece[] = [];
  if (fresh.length) {
    const top = first ? 0 : prev.length - 1;
    if (parts[top].length + fresh.length <= SIZE[name] * 1.5 && parts[top].length < SIZE[name]) {
      parts[top] = first ? [...fresh, ...parts[top]] : [...parts[top], ...fresh];
    } else made = cutAll(name, fresh, prev);
  }
  const rest = prev.map((q, i) => same(q.items, parts[i]) ? q : { id: q.id, items: parts[i] }).filter(q => q.items.length);
  const out = first ? [...made, ...rest] : [...rest, ...made];
  return same(join(out), next) ? out : cutAll(name, next, prev); // re-ordered list: start over
};
