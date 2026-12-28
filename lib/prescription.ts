// Decides what may go into the cart from a prescription that was read by AI.
// Several readings of the same line are compared. A medicine is ticked by
// itself only when ALL readings (two, or four after enlarging) agree AND the letters and the strength fit the
// shop's own name. Everything else waits for the pharmacist.
// Pure functions, tested in prescription.test.ts.
/* eslint-disable @typescript-eslint/no-explicit-any */

/** One reading of one line. `shop`: positions in the shop's list, most likely first. `box`: [top, left, bottom, right] of 1000. */
export interface Reading { original: string; written: string; strength: string; form: string; perDay: number; days: number; shop: number[]; sure: boolean; box: number[] | null }
/** A line of the prescription after comparing its readings. */
export interface Line {
  original: string; written: string; strength: string; form: string; perDay: number; days: number;
  /** Medicines it can be, best first. */
  meds: any[];
  /** Every reading chose the same medicine, or the pharmacist taught it. */
  agreed: boolean;
  /** The pharmacist chose this medicine for this writing at least twice. */
  taught: boolean;
  /** The readings differ about the dose. */
  doseDoubt: boolean;
  /** Every way the name was read: used to learn from a correction. */
  heard: string[];
}
export interface RxRow { key: number; line: Line; med: any | null; options: any[]; ticked: boolean; qty: number; /** A person chose or ticked it. */ byHand?: boolean }
/** What the pharmacist chose before for a reading: key = brand(written). */
export type Learned = Record<string, { med: any; name: string; n: number }>;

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
export const sameStrength = (strength: string, medName: string): boolean => {
  const asked = numbers(strength), has = numbers(medName);
  return !asked.length || !has.length || asked.some(n => has.includes(n));
};

// ── Comparing the readings ───────────────────────────────────
/** What is needed to find the same line in two readings (also used for supplier bills). */
export interface Seen { written: string; shop: number[]; box: number[] | null }
const middle = (r: Seen) => r.box ? (r.box[0] + r.box[2]) / 2 : null;
/** How likely two readings are the same line of the paper. */
const sameLine = (a: Seen, b: Seen): number => {
  const y = middle(a), z = middle(b);
  const near = y !== null && z !== null ? Math.max(0, 1 - Math.abs(y - z) / 45) : 0;
  const name = a.shop[0] !== undefined && a.shop[0] === b.shop[0] ? 1 : Math.max(alike(a.written, b.written), a.shop.some(n => b.shop.includes(n)) ? 0.7 : 0);
  return Math.max(name, near * 0.9);
};
/** Put the readings of each line together. Lines stay in the order of the paper; the first list leads. */
export const alignReadings = <R extends Seen>(lists: R[][]): R[][] => {
  let lines: R[][] = (lists[0] ?? []).map(r => [r]);
  for (const list of lists.slice(1)) {
    const n = lines.length, m = list.length;
    const score = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
    const fit = (i: number, j: number) => { const s = Math.max(...lines[i].map(r => sameLine(r, list[j]))); return s >= 0.5 ? s : -1; };
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) score[i][j] = Math.max(score[i + 1][j], score[i][j + 1], fit(i, j) + score[i + 1][j + 1]);
    const out: R[][] = [];
    let i = 0, j = 0, alone: R[][] = [], extra: R[] = [];
    // Between two matched lines: the same number left on both sides are the same lines, read very differently.
    const flush = () => { out.push(...(alone.length === extra.length ? alone.map((l, k) => [...l, extra[k]]) : [...alone, ...extra.map(r => [r])])); alone = []; extra = []; };
    while (i < n || j < m) {
      if (i < n && j < m && fit(i, j) > 0 && score[i][j] === fit(i, j) + score[i + 1][j + 1]) { flush(); out.push([...lines[i++], list[j++]]); }
      else if (j >= m || (i < n && score[i][j] === score[i + 1][j])) alone.push(lines[i++]);
      else extra.push(list[j++]);
    }
    flush();
    lines = out;
  }
  return lines;
};
const common = <T,>(values: T[]): T | undefined => {
  const n = new Map<T, number>();
  for (const v of values) n.set(v, (n.get(v) || 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0];
};
/** `readers`: how many models answered. With only one there is nothing to compare, so it must be sure and spelled right. */
export const settle = (readings: Reading[], meds: any[], learned: Learned = {}, readers = 2): Line => {
  const points = new Map<any, number>(), firsts = new Map<any, number>();
  const give = (med: any, n: number) => { if (med) points.set(med, (points.get(med) || 0) + n); };
  let taught: any = null;
  for (const r of readings) {
    r.shop.forEach((n, rank) => {
      const med = meds[n];
      if (!med) return;
      give(med, [1, 0.45, 0.25][rank] * (0.6 + 0.4 * alike(r.written, med.name)) * (sameStrength(r.strength, med.name) ? 1 : 0.4));
      if (rank === 0) firsts.set(med, (firsts.get(med) || 0) + 1);
    });
    const known = learned[brand(r.written)], med = known && meds.find(m => m.id === known.med);
    if (med && sameStrength(r.strength, med.name)) { give(med, Math.min(3, known.n)); if (known.n >= 2) taught = med; }
  }
  const ranked = [...points].sort((a, b) => b[1] - a[1]).map(([m]) => m), best = ranked[0];
  const lead = readings.find(r => best && meds[r.shop[0]] === best) ?? readings[0];
  const strength = lead.strength || common(readings.map(r => r.strength).filter(Boolean)) || '';
  const doses = readings.map(r => `${r.perDay}x${r.days}`), dose = common(doses)!, chosen = readings[doses.indexOf(dose)];
  const votes = best ? firsts.get(best) || 0 : 0;
  return {
    taught: !!best && taught === best, original: lead.original, written: lead.written, strength, form: lead.form, perDay: chosen.perDay, days: chosen.days, meds: ranked.slice(0, 5),
    agreed: !!best && (taught === best || (readers < 2 ? lead.sure && alike(lead.written, best.name) >= 0.85 : votes >= 2 && votes === readings.length)),
    doseDoubt: new Set(doses).size > 1 && doses.filter(d => d === dose).length * 2 <= doses.length,
    heard: [...new Set(readings.map(r => r.written).filter(w => brand(w).length > 1))],
  };
};
/** Lines worth a second, enlarged look. */
export const isDoubtful = (line: Line): boolean => !line.agreed || line.doseDoubt || !line.meds[0] || alike(line.written, line.meds[0].name) < 0.75 || !sameStrength(line.strength, line.meds[0].name);

// ── Into the cart ────────────────────────────────────────────
const sellable = (m: any, now: Date) => m.stock > 0 && !(new Date(m.expire) < now);
/** Quantity to sell of `med` for this line, never more than the shop has. */
export const quantityFor = (line: Line, med: any | null): number => {
  const counted = /tablet|capsule/i.test(line.form) && /^(tablet|capsule)$/i.test(med?.category || 'Tablet');
  const pieces = counted && line.perDay > 0 && line.days > 0 ? Math.max(1, Math.ceil(line.perDay * line.days)) : 1;
  return med ? Math.min(pieces, Math.max(1, med.stock)) : pieces;
};
/** The readings do not even agree on the letters. */
const unclear = (line: Line) => !line.agreed && line.heard.some(w => alike(w, line.written) < 0.75);
/** On a page like this both models may invent the same wrong name, so nothing is ticked by itself. */
export const isHardPage = (lines: Line[]) => lines.length > 2 && lines.filter(unclear).length >= lines.length * 0.4;
export const planCart = (lines: Line[], meds: any[], now = new Date()): RxRow[] => { const hardPage = isHardPage(lines); return lines.map((line, key) => {
  const med = line.meds[0] ?? null;
  const near = meds.map(m => ({ m, s: Math.max(...[line.written, ...line.heard].map(w => alike(w, m.name))) + (sameStrength(line.strength, m.name) ? 0.05 : 0) }))
    .filter(x => x.s >= 0.6).sort((a, b) => b.s - a.s || Number(b.m.stock > 0) - Number(a.m.stock > 0)).map(x => x.m);
  const options = [...new Set([...line.meds, ...near])].slice(0, 7);
  const good = !!med && (!hardPage || line.taught) && line.agreed && (line.taught || alike(line.written, med.name) >= 0.7) && sameStrength(line.strength, med.name) && sellable(med, now);
  // Another entry with the same letters (tablet and syrup, say) and no strength on the paper: a person must choose.
  const twin = good && !line.strength && options.some(m => m !== med && brand(m.name) === brand(med.name));
  return { key, line, med, options, ticked: good && !twin, qty: quantityFor(line, med) };
}); };

/** What a correction teaches: each reading of the name that was not already plain. */
export const lessonsFrom = (rows: RxRow[]): { key: string; med: any; name: string }[] => rows.filter(r => r.byHand && r.ticked && r.med).flatMap(r =>
  r.line.heard.filter(w => alike(w, r.med.name) < 1 && brand(w).length > 2).map(w => ({ key: brand(w), med: r.med.id, name: r.med.name })));
