"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
// Photo of a supplier's bill -> lines for Stock In. Two light AI models read
// it; when they differ or the sums are wrong, the best model reads it too.
import { needsBetterLook, planBill, type Bill, type BuyBill, type LearnedBuys } from './purchase';
import { bare, draw, jpeg, openPhoto, type Stage } from './readPhoto';

export interface ReadBill { bill: BuyBill; crops: (string | null)[] }
const ask = async (body: object, signal?: AbortSignal): Promise<Bill[]> => {
  let res: Response, x: { error?: string; readings?: Bill[] };
  try {
    res = await fetch('/api/invoice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal, body: JSON.stringify(body) });
    x = await res.json();
  } catch { throw new Error(navigator.onLine ? 'AI_FAILED' : 'OFFLINE'); }
  if (!res.ok || !x.readings) throw new Error(x.error || 'AI_FAILED');
  return x.readings;
};
/** Throws an Error with one of the codes of photoError (lib/readPhoto). */
export const readBill = async (file: File, meds: any[], learned: LearnedBuys, on: (stage: Stage, picture: string) => void, signal?: AbortSignal): Promise<ReadBill> => {
  const { photo, page } = await openPhoto(file, 2600);
  try {
    on('reading', page);
    const body = { image: bare(page), names: meds.map(m => m.name) };
    let bills = await ask(body, signal), bill = planBill(bills, meds, learned);
    if (needsBetterLook(bill, bills)) {
      on('zoom', page);
      try { bills = [...bills, ...await ask({ ...body, best: true }, signal)]; bill = planBill(bills, meds, learned); }
      catch { if (signal?.aborted) throw new Error('STOPPED'); /* the light models' reading stays, with its warnings */ }
    }
    if (!bill.rows.length) throw new Error('NO_BILL');
    on('done', page);
    const boxes = bills.flatMap(b => b.rows);
    const crops = bill.rows.map(row => {
      const box = boxes.find(r => r.original === row.original && r.box && r.box[2] > r.box[0] && r.box[3] > r.box[1])?.box;
      if (!box) return null;
      const high = Math.min(90, box[2] - box[0]), top = Math.max(0, box[0] - high * 0.25), y = (top / 1000) * photo.height, h = Math.min(photo.height - y, ((high * 1.5) / 1000) * photo.height);
      const x = (Math.max(0, box[1] - 10) / 1000) * photo.width, w = Math.min(photo.width - x, ((box[3] - box[1] + 20) / 1000) * photo.width), k = Math.min(1, 900 / w);
      const c = draw(w * k, h * k);
      c.getContext('2d')!.drawImage(photo, x, y, w, h, 0, 0, c.width, c.height);
      return jpeg(c, 0.55);
    });
    return { bill, crops };
  } finally { photo.close(); }
};
