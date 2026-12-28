// Turns a supplier's bill that was read by AI into lines for Stock In.
// The shop counts tablets one by one, a bill counts boxes: so boxes become
// pieces and the money is divided, and every number is checked against the
// others. A line is ticked by itself only when all readings agree, its own
// numbers fit together and the medicine is certain.
// Pure functions, tested in purchase.test.ts.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { alignReadings, alike, sameStrength } from './prescription.ts';

export interface BillRow {
  original: string; written: string; form: string; pack: string; perPack: number; packs: number; free: number; price: number; amount: number; mrp: number;
  batch: string; expiry: string; shop: number[]; sure: boolean; box: number[] | null;
}
export interface Bill { company: string; billNo: string; date: string; rows: BillRow[]; discount: number; vat: number; payable: number }
/** Why a person should look at a line. */
export type Note = 'NAME' | 'NEW' | 'PACK' | 'NUMBERS' | 'COST' | 'SELL';
export interface BuyRow {
  key: number; original: string; written: string;
  /** The shop's medicine, or null for a new one called `name`. */
  med: any | null; name: string; options: any[]; category: string;
  packs: number; free: number; perPack: number; pack: string;
  /** Pieces for the stock, and the money for all of them. */
  qty: number; cost: number; sell: number; mrp: number; batch: string; expiry: string;
  notes: Note[]; ticked: boolean;
}
export interface BuyBill { company: string; billNo: string; date: string; payable: number; rows: BuyRow[]; /** The rows add up to the total printed on the bill. */ sumOk: boolean; /** Sum of the rows as printed. */ sum: number }
/** How this shop named a product of an earlier bill: key = nameKey(original). */
export type LearnedBuys = Record<string, { med: any; name: string; perPack: number; n: number }>;

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const close = (a: number, b: number, part: number) => Math.abs(a - b) <= Math.max(0.02, Math.abs(b) * part);
export const nameKey = (name: string): string => name.toLowerCase().replace(/[^a-z0-9\u0980-\u09ff]+/g, '').slice(0, 60);
const SOLID = /tablet|capsule|suppository|injection/i;
const CATEGORY: Record<string, string> = { tablet: 'Tablet', capsule: 'Capsule', syrup: 'Syrup', drop: 'Drop', cream: 'Cream', ointment: 'Ointment', injection: 'Injection', inhaler: 'Inhaler', suppository: 'Suppository', powder: 'Powder' };

/** "10x10's" -> 100, "3 x 10" -> 30, "50's" -> 50. 0 when it says nothing about pieces ("100 ml"). */
export const piecesIn = (pack: string): number => {
  const s = pack.toLowerCase().replace(/[০-৯]/g, c => String('০১২৩৪৫৬৭৮৯'.indexOf(c)));
  if (/ml|gm|mg|\bg\b|litre|liter/.test(s)) return 0;
  const n = (s.match(/\d+/g) || []).map(Number).filter(x => x > 0);
  if (!n.length || !/[x×*]|'s|s\b|tab|cap|pc|পিস/.test(s)) return 0;
  const all = n.slice(0, 3).reduce((a, b) => a * b, 1);
  return all <= 5000 ? all : 0;
};
const most = <T,>(values: T[]): T | undefined => {
  const n = new Map<T, number>();
  for (const v of values) n.set(v, (n.get(v) || 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0];
};
/** Quantity x price gives the amount; a discount down to 65 % or VAT up to 18 % may be inside. */
const fits = (r: BillRow) => r.packs > 0 && r.amount > 0 && (r.price === 0 || (r.amount <= r.packs * r.price * 1.18 + 0.05 && r.amount >= r.packs * r.price * 0.65 - 0.05));
const exact = (r: BillRow) => fits(r) && r.price > 0 && close(r.amount, r.packs * r.price, 0.01);

const USUAL = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 28, 30, 32, 36, 40, 42, 48, 50, 56, 60, 64, 72, 80, 84, 90, 96, 100, 105, 112, 120, 140, 144, 150, 160, 180, 200, 210, 240, 250, 280, 300, 400, 500, 1000];
const COMMON = new Set([1, 10, 20, 30, 50, 60, 100, 120, 200, 250, 500]); // odd sizes fit any price that rose a little
/** Pieces in one sold unit. `certain` is false when a person should check it. */
const piecesOf = (row: BillRow, unitCost: number, known: number, learned: number): { n: number; certain: boolean } => {
  const printed = piecesIn(row.pack) || row.perPack, solid = SOLID.test(row.form);
  const fit = (n: number) => known > 0 && unitCost > 0 && close(unitCost / n, known, 0.22);
  for (const n of [learned, printed]) if (n > 0 && fit(n)) return { n, certain: true };
  if (known > 0 && unitCost > 0) { // the price of one piece last time tells how many are inside
    const off = (n: number) => Math.abs(unitCost / n / known - 1) + (COMMON.has(n) ? 0 : 0.06);
    const best = USUAL.filter(fit).sort((a, b) => off(a) - off(b))[0];
    if (best) return { n: best, certain: !printed && COMMON.has(best) && close(unitCost / best, known, 0.015) };
  }
  if (learned > 0) return { n: learned, certain: false };
  if (printed > 0) return { n: printed, certain: known === 0 && (piecesIn(row.pack) > 0 || !solid) };
  return { n: 1, certain: !solid };
};
const monthEnd = (ym: string) => { const [y, m] = ym.split('-').map(Number); return `${ym}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, '0')}`; };

/** Recalculate what depends on the medicine or the pack. Used for the first plan and after a change by hand. */
export const priceRow = (row: BuyRow, med: any | null, perPack: number): BuyRow => {
  const qty = Math.max(1, Math.round((row.packs + row.free) * perPack)), one = row.cost / qty;
  const mrps = row.mrp > 0 ? [row.mrp / perPack, row.mrp] : [], near = (med?.price ?? one * 1.15);
  const mrp = mrps.length ? r2(mrps.sort((a, b) => Math.abs(a - near) - Math.abs(b - near))[0]) : 0;
  const notes: Note[] = row.notes.filter(n => n !== 'COST' && n !== 'SELL');
  if (med?.buyPrice > 0 && !close(one, med.buyPrice, 0.1)) notes.push('COST');
  const sell = med?.price > 0 ? med.price : mrp || r2(one * 1.25);
  if (sell <= one || (med && mrp > 0 && !close(mrp, sell, 0.06))) notes.push('SELL');
  return { ...row, med, perPack, qty, sell, notes };
};

/**
 * Where readings differ about the money, take the ones that add up to the
 * total on the bill. Only when exactly one choice does, so it cannot be luck.
 */
const matchTotal = (lines: { rows: BillRow[]; row: BillRow; sameNumbers: boolean }[], totals: number[]) => {
  const hits = (sum: number) => totals.some(t => t > 0 && Math.abs(sum - t) < 0.06);
  const open = lines.map(l => [l.row, ...l.rows].filter((r, i, a) => r.amount > 0 && a.findIndex(x => x.amount === r.amount) === i));
  if (hits(lines.reduce((s, l) => s + l.row.amount, 0)) || open.reduce((n, c) => n * Math.max(1, c.length), 1) > 20000) return;
  const found: BillRow[][] = [];
  const walk = (i: number, sum: number, taken: BillRow[]) => {
    if (found.length > 1) return;
    if (i === lines.length) { if (hits(sum)) found.push(taken); return; }
    for (const r of open[i].length ? open[i] : [lines[i].row]) walk(i + 1, sum + r.amount, [...taken, r]);
  };
  walk(0, 0, []);
  if (found.length !== 1) return;
  found[0].forEach((r, i) => { if (r.amount !== lines[i].row.amount) lines[i].row = r; lines[i].sameNumbers ||= lines[i].rows.every(x => x.packs === r.packs && x.free === r.free); });
};

export const planBill = (bills: Bill[], meds: any[], learned: LearnedBuys = {}, now = new Date()): BuyBill => {
  const pick = <K extends 'company' | 'billNo' | 'date' | 'discount' | 'vat' | 'payable'>(k: K) => most(bills.map(b => b[k]).filter(Boolean)) ?? bills[0][k];
  const payable = pick('payable') as number, discount = pick('discount') as number, vat = pick('vat') as number;
  const lines = alignReadings(bills.map(b => b.rows)).map(rows => {
    // Whole rows are compared, not single cells: a mix of two readings could look right and be wrong.
    const cells = (r: BillRow) => `${r.packs}|${r.free}|${r.amount}`, count = (r: BillRow) => rows.filter(x => cells(x) === cells(r)).length;
    const row = [...rows].sort((a, b) => count(b) - count(a) || Number(exact(b)) - Number(exact(a)) || Number(fits(b)) - Number(fits(a)))[0];
    return { rows, row, sameNumbers: count(row) === rows.length || (count(row) >= 2 && exact(row)) };
  });
  matchTotal(lines, [payable, payable + discount - vat]);
  const sum = r2(lines.reduce((s, l) => s + l.row.amount, 0));
  const direct = payable > 0 && close(sum, payable, 0.003), adjusted = payable > 0 && !direct && close(sum - discount + vat, payable, 0.003);
  const share = adjusted && sum > 0 ? payable / sum : 1; // discount or VAT of the whole bill, spread over the rows

  const rows = lines.map(({ rows: seen, row, sameNumbers }, key): BuyRow => {
    const known = [row, ...seen].map(r => learned[nameKey(r.original)] ?? learned[nameKey(r.written)]).find(Boolean);
    const taught = known && meds.find(m => m.id === known.med);
    const firsts = seen.map(r => meds[r.shop[0]] ?? null), guess = taught ?? most(firsts.filter(Boolean)) ?? null;
    const sameName = !!taught || (!!guess && firsts.every(m => m === guess) && (seen.length > 1 || row.sure) && alike(row.written, guess.name) >= 0.7 && sameStrength(row.written, guess.name));
    const near = meds.map(m => ({ m, s: alike(row.written, m.name) + (sameStrength(row.written, m.name) ? 0.05 : 0) })).filter(x => x.s >= 0.62).sort((a, b) => b.s - a.s).map(x => x.m);
    const options = [...new Set([guess, ...seen.flatMap(r => r.shop.map(n => meds[n])), ...near].filter(Boolean))].slice(0, 6);
    // Not certain and hardly the same letters: rather a new medicine than a wrong one.
    const med = sameName || (guess && alike(row.written, guess.name) >= 0.55) ? guess : null;
    const cost = r2(row.amount * share), unitCost = row.packs > 0 ? cost / row.packs : 0, pieces = piecesOf(row, unitCost, med?.buyPrice || 0, taught ? known!.perPack : 0);
    const notes: Note[] = [];
    if (!med) notes.push('NEW'); else if (!sameName) notes.push('NAME');
    if (!pieces.certain) notes.push('PACK');
    // The rows do not add up to the bill: only a row whose own quantity x price is right can be trusted.
    if (!sameNumbers || !fits(row) || (!direct && !adjusted && !(row.price > 0 && fits(row)))) notes.push('NUMBERS');
    const read = most(seen.map(r => r.expiry).filter(Boolean)) ?? '', expiry = read ? monthEnd(read) : med && new Date(med.expire) > now ? String(med.expire).slice(0, 10) : '';
    const plan = priceRow({
      key, original: row.original, written: row.written, med, name: med?.name ?? row.written, options, category: med?.category ?? CATEGORY[row.form.toLowerCase()] ?? 'Tablet',
      packs: row.packs, free: row.free, perPack: pieces.n, pack: row.pack, qty: 0, cost, sell: 0, mrp: most(seen.map(r => r.mrp).filter(Boolean)) ?? 0, batch: most(seen.map(r => r.batch).filter(Boolean)) ?? '', expiry, notes, ticked: false,
    }, med, pieces.n);
    return { ...plan, ticked: !plan.notes.some(n => n === 'NEW' || n === 'NAME' || n === 'PACK' || n === 'NUMBERS') && !(plan.notes.includes('COST') && !close(plan.cost / plan.qty, med.buyPrice, 0.35)) };
  });
  return { company: pick('company') as string, billNo: pick('billNo') as string, date: pick('date') as string, payable, rows, sum, sumOk: direct || adjusted };
};
/** Should the best model read it too? When the readings differ, or the sums do not fit. */
export const needsBetterLook = (plan: BuyBill, bills: Bill[]): boolean =>
  !plan.sumOk || plan.rows.some(r => r.notes.includes('NUMBERS')) || bills.some(b => b.rows.length !== plan.rows.length);

/** Lines as Stock In stores them. */
export const toPurchase = (rows: BuyRow[], now = new Date()) => rows.filter(r => r.ticked && r.qty > 0 && r.name.trim()).map(r => ({
  medicineName: r.name.trim(), genericName: 'N/A', category: r.category, batchNo: r.batch || `B-${String(now.getTime()).slice(-4)}`, quantity: r.qty,
  expireDate: r.expiry || `${now.getUTCFullYear() + 2}-12-01`, totalCost: r2(r.cost), unitPrice: r2(r.cost / r.qty), retailPrice: r.sell, rackLocation: 'N/A', lowStockAlert: r.med?.lowStockAlert || 10,
}));
export const buyLessons = (rows: BuyRow[]) => rows.filter(r => r.ticked && r.med && nameKey(r.original || r.written)).map(r => ({ key: nameKey(r.original || r.written), med: r.med.id, name: r.med.name, perPack: r.perPack }));
