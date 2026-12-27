// Decides what may go into the cart from a read prescription. The AI only
// suggests; a medicine is ticked by itself only when the letters and the
// strength really agree with the shop's own name. Everything else waits for
// the pharmacist. Pure functions, tested in prescription.test.ts.
/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ReadItem { written: string; strength: string; form: string; perDay: number; days: number; shop: number; sure: boolean }
export interface RxRow { key: number; item: ReadItem; med: any | null; options: any[]; ticked: boolean; qty: number }

const FORMS = /\b(tablets?|tab|capsules?|cap|syrup|syp|syr|suspension|susp|drops?|cream|ointment|oint|gel|injection|inj|inhaler|suppo(sitory)?|sachet|solution|oral|pot|pce|pcs)\b/g;
const UNITS = /(\d+(?:\.\d+)?)\s*(mg|mcg|gm|g|ml|%|iu)?\b/g;
/** The name without form words, numbers and signs: "Cef-3 200mg Capsule" -> "cef3". Short numbers inside the brand stay. */
export const brand = (name: string): string => name.toLowerCase().replace(FORMS, ' ').replace(/\d+(?:\.\d+)?\s*(mg|mcg|gm|g|ml|%|iu)\b/g, ' ')
  .replace(/\s\d{2,}(\.\d+)?\b/g, ' ').replace(/[^a-z0-9]+/g, '');
const numbers = (text: string): string[] => [...text.toLowerCase().matchAll(UNITS)].filter(m => m[2] || m[1].length > 1).map(m => String(parseFloat(m[1])));

const distance = (a: string, b: string): number => {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
};
/** 1 = same letters, 0 = nothing in common. */
export const alike = (a: string, b: string): number => {
  const x = brand(a), y = brand(b);
  return x && y ? 1 - distance(x, y) / Math.max(x.length, y.length) : 0;
};
/** False when both say a strength and they differ. */
export const sameStrength = (item: ReadItem, medName: string): boolean => {
  const asked = numbers(item.strength), has = numbers(medName);
  return !asked.length || !has.length || asked.some(n => has.includes(n));
};

const sellable = (m: any, now: Date) => m.stock > 0 && !(new Date(m.expire) < now);
const pieces = (item: ReadItem, med: any | null): number => {
  const counted = /tablet|capsule/i.test(item.form) && /^(tablet|capsule)$/i.test(med?.category || 'Tablet');
  return counted && item.perDay > 0 && item.days > 0 ? Math.max(1, Math.ceil(item.perDay * item.days)) : 1;
};
/** Quantity to sell of `med` for this line, never more than the shop has. */
export const quantityFor = (item: ReadItem, med: any | null): number => med ? Math.min(pieces(item, med), Math.max(1, med.stock)) : pieces(item, med);

export const planCart = (items: ReadItem[], meds: any[], now = new Date()): RxRow[] => items.map((item, key) => {
  const hit = item.shop >= 0 ? meds[item.shop] ?? null : null;
  const near = meds.map(m => ({ m, s: alike(item.written, m.name) + (sameStrength(item, m.name) ? 0.05 : 0) }))
    .filter(x => x.s >= 0.6).sort((a, b) => b.s - a.s || Number(b.m.stock > 0) - Number(a.m.stock > 0)).slice(0, 6).map(x => x.m);
  const options = hit ? [hit, ...near.filter(m => m !== hit)].slice(0, 6) : near;
  const good = !!hit && item.sure && alike(item.written, hit.name) >= 0.8 && sameStrength(item, hit.name) && sellable(hit, now);
  // Another entry with the same letters and strength (tablet and syrup, say) means a person must choose.
  const twin = good && options.some(m => m !== hit && brand(m.name) === brand(hit.name) && sameStrength(item, m.name) && (item.strength === '' || !numbers(hit.name).length));
  return { key, item, med: hit, options, ticked: good && !twin, qty: quantityFor(item, hit) };
});
