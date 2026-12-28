/* eslint-disable @typescript-eslint/no-explicit-any */
// ============================================================
// B/F AND C/F — what was brought forward from before a period and what is
// carried to the next one. Always: B/F + everything inside = C/F.
//
// Nothing here is stored. Dues, debts and stock are counted BACK from today's
// real balance, so C/F of today is exactly what the other pages show. The cash
// box is counted FORWARD from the last time somebody counted the money.
// ============================================================
import { r2, recordDay, returnDay, sameCustomer, sameName, type Books, type Rec } from './accounting.ts';

const when = (r: Rec): string => r.timestamp || r.date || `${recordDay(r)}T06:00:00.000Z`;
const signed = (c: Rec): number => c.direction === 'IN' ? c.amount || 0 : -(c.amount || 0);

// ── Cash box ─────────────────────────────────────────────────
export interface Box { bf: number; lines: Record<string, number>; diff: number; cf: number; firstDay: string; entries: Rec[] }
/** The cash box from day `from` to day `to`. null: nobody had counted the money yet. */
export const boxOf = (cash: Rec[], from: string, to: string): Box | null => {
  const all = cash.filter(c => (c.paymentMethod || 'Cash') === 'Cash');
  const first = all.filter(c => c.type === 'CASH_COUNT').sort((a, b) => when(a) < when(b) ? -1 : 1)[0];
  if (!first) return null;
  const firstDay = recordDay(first);
  if (to < firstDay) return null;
  const rows = all.map(c => ({ c, day: recordDay(c), at: when(c) })).filter(x => x.day <= to && (x.c === first || x.at > when(first))).sort((a, b) => a.at < b.at ? -1 : a.at > b.at ? 1 : 0);
  // The first count is where the box begins: what happened earlier that day is not known completely.
  let now = first.balance;
  let bf: number | null = null, diff = 0;
  const lines: Record<string, number> = {}, entries: Rec[] = [];
  for (const { c, day } of rows) {
    const inside = day >= from;
    if (inside && bf === null) bf = now;
    if (c.type === 'CASH_COUNT') {
      if (inside) { diff += c.balance - now; entries.push({ ...c, difference: r2(c.balance - now) }); }
      now = c.balance;
    } else {
      now += signed(c);
      if (inside) { lines[c.type] = r2((lines[c.type] || 0) + signed(c)); if (c.type === 'BOX_MOVE') entries.push(c); }
    }
  }
  return { bf: r2(bf ?? now), lines, diff: r2(diff), cf: r2(now), firstDay, entries: entries.reverse() };
};

// ── Balances counted back from today ─────────────────────────
export interface Row { day: string; at: string; kind: string; ref: string; amount: number; note?: string }
export interface Carry { bf: number; up: number; down: number; cf: number }
const back = (now: number, rows: Row[], from: string, to: string): Carry => {
  let later = 0, up = 0, down = 0;
  for (const x of rows) if (x.day > to) later += x.amount; else if (x.day >= from) { if (x.amount > 0) up += x.amount; else down -= x.amount; }
  const cf = r2(now - later);
  return { bf: r2(cf - up + down), up: r2(up), down: r2(down), cf };
};

type DueBooks = Pick<Books, 'invoices' | 'dueLog' | 'payments' | 'dueList'>;
/** Everything that changed what customers owe. */
export const dueRows = (b: DueBooks, only?: (name: string, phone: string) => boolean): Row[] => {
  const out: Row[] = [], ok = (n: string, p: string) => !only || only(n, p);
  for (const i of b.invoices) {
    const less = i.returnDetails?.dueReduced || 0, made = r2(Math.max(0, i.due || 0) + less);
    if (made <= 0 || !ok(i.customer, i.phone)) continue;
    out.push({ day: recordDay(i), at: when(i), kind: 'SALE', ref: i.invoiceId, amount: made });
    if (less > 0) out.push({ day: returnDay(i), at: i.returnDetails.returnedAt || `${returnDay(i)}T17:59:00.000Z`, kind: 'RETURN', ref: i.invoiceId, amount: -less });
  }
  for (const l of b.dueLog) if (ok(l.customerName, l.phone)) out.push({ day: recordDay(l), at: when(l), kind: 'PAID', ref: '', amount: -(l.amount || 0) });
  for (const p of b.payments) if (p.paymentType === 'DUE_ADJUSTMENT' && ok(p.customer, p.phone)) out.push({ day: recordDay(p), at: when(p), kind: 'ADJUST', ref: '', note: p.note, amount: p.amount || 0 });
  return out;
};
export const duesOf = (b: DueBooks, from: string, to: string): Carry =>
  back(b.dueList.reduce((s, d) => s + (d.totalDue || 0), 0), dueRows(b), from, to);

type DebtBooks = Pick<Books, 'purchases' | 'payments'>;
/** Everything that changed what the shop owes to companies. One row per voucher. */
export const debtRows = (b: DebtBooks, company?: string): Row[] => {
  const vouchers = new Map<string, Row>(), out: Row[] = [];
  for (const p of b.purchases) {
    if (company !== undefined && !sameName(p.companyName, company)) continue;
    const owed = r2((p.due || 0) + (p.paidLater || 0)), key = p.transactionId || p.id;
    const v = vouchers.get(key);
    if (v) v.amount = r2(v.amount + owed); else vouchers.set(key, { day: recordDay(p), at: when(p), kind: 'PURCHASE', ref: p.billNo || p.voucherId || '', amount: owed });
  }
  for (const v of vouchers.values()) if (v.amount > 0) out.push(v);
  for (const p of b.payments) if (p.paymentType === 'SUPPLIER_PAYMENT' && (company === undefined || sameName(p.customer, company))) out.push({ day: recordDay(p), at: when(p), kind: 'PAID', ref: '', amount: -(p.amount || 0) });
  return out;
};
const owedNow = (b: DebtBooks, company?: string) => b.purchases.reduce((s, p) => s + (company === undefined || sameName(p.companyName, company) ? p.due || 0 : 0), 0);
export const debtsOf = (b: DebtBooks, from: string, to: string): Carry => back(owedNow(b), debtRows(b), from, to);

// ── Statements: a page of the account book ───────────────────
export interface Statement { bf: number; rows: (Row & { balance: number })[]; cf: number }
const page = (now: number, rows: Row[], from: string): Statement => {
  const list = rows.filter(x => x.day >= from).sort((a, b) => a.at < b.at ? -1 : a.at > b.at ? 1 : 0);
  let run = r2(now - list.reduce((s, x) => s + x.amount, 0));
  const bf = run;
  return { bf, rows: list.map(x => ({ ...x, balance: run = r2(run + x.amount) })), cf: r2(now) };
};
export const customerPage = (b: DueBooks, d: Rec, from: string): Statement =>
  page(d.totalDue || 0, dueRows(b, (n, p) => sameCustomer(d, n, p)), from);
export const companyPage = (b: DebtBooks, company: string, from: string): Statement => page(owedNow(b, company), debtRows(b, company), from);

// ── Stock ────────────────────────────────────────────────────
export interface StockLine extends Carry { med: Rec }
/** Pieces of every medicine: at the start, came in, went out, at the end. */
export const stockOf = (b: Pick<Books, 'meds' | 'movements'>, from: string, to: string): StockLine[] => {
  const by = new Map<any, { later: number; up: number; down: number }>();
  for (const m of b.movements) {
    const day = recordDay(m);
    if (day < from) continue;
    const d = (m.resultingStock || 0) - (m.previousStock || 0);
    let x = by.get(m.medicineId);
    if (!x) by.set(m.medicineId, x = { later: 0, up: 0, down: 0 });
    if (day > to) x.later += d; else if (d > 0) x.up += d; else x.down -= d;
  }
  return b.meds.map(med => {
    const x = by.get(med.id) || { later: 0, up: 0, down: 0 }, cf = (med.stock || 0) - x.later;
    return { med, bf: cf - x.up + x.down, up: x.up, down: x.down, cf };
  });
};
