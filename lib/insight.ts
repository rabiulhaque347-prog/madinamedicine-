/* eslint-disable @typescript-eslint/no-explicit-any */
// ============================================================
// What the assistant can work out about the shop: how fast things sell,
// what to order, what is stuck, and how a period went.
// Pure functions over the books. Nothing here changes anything.
// ============================================================
import { r2, recordDay, returnDay, sameName, shopDay, cashAtSale, type Books, type Rec } from './accounting.ts';

const DAY = 86400000;
export const daysBefore = (day: string, n: number): string => shopDay(Date.parse(`${day}T12:00:00+06:00`) - n * DAY);
const span = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1;

/** Pieces sold (returns taken off) per medicine id. */
export const soldIn = (b: Pick<Books, 'movements'>, from: string, to: string): Map<any, number> => {
  const out = new Map<any, number>();
  for (const m of b.movements) {
    if (m.type !== 'SALE' && m.type !== 'RETURN') continue;
    const day = recordDay(m);
    if (day >= from && day <= to) out.set(m.medicineId, (out.get(m.medicineId) || 0) + (m.previousStock || 0) - (m.resultingStock || 0));
  }
  return out;
};

/** The days the shop's records cover, up to `days`: a new shop must not look slower than it is. */
const window = (b: Pick<Books, 'movements'>, today: string, days: number) => {
  let first = today;
  for (const m of b.movements) { const d = recordDay(m); if (d && d < first) first = d; }
  const from = daysBefore(today, days - 1);
  return first > from ? { from: first, days: span(first, today) } : { from, days };
};

export interface Reorder { med: Rec; sold: number; perDay: number; daysLeft: number | null; order: number; cost: number }
/** Medicines that will not last `cover` days at the speed of the last 30 days. */
export const reorderPlan = (b: Pick<Books, 'meds' | 'movements'>, today: string, cover = 15, alert = 10): Reorder[] => {
  const w = window(b, today, 30), sold = soldIn(b, w.from, today);
  return b.meds.map(med => {
    const n = Math.max(0, sold.get(med.id) || 0), perDay = n / w.days, stock = Math.max(0, med.stock || 0), low = parseInt(med.lowStockAlert) || alert;
    const order = n > 0 ? Math.max(0, Math.ceil(perDay * cover - stock)) : 0;
    return { med, sold: n, perDay: r2(perDay), daysLeft: n > 0 ? Math.floor(stock / perDay) : null, order, cost: r2(order * (med.buyPrice || 0)), low: stock <= low };
  }).filter(x => x.order > 0 || (x.low && x.sold > 0)).sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999) || b.sold - a.sold);
};

/** In stock but not one piece sold in `days` days: money that is stuck. */
export const stuckStock = (b: Pick<Books, 'meds' | 'movements'>, today: string, days = 60) => {
  const w = window(b, today, days), sold = soldIn(b, w.from, today);
  const items = b.meds.filter(m => (m.stock || 0) > 0 && (sold.get(m.id) || 0) <= 0)
    .map(med => ({ med, tied: r2((med.stock || 0) * (med.buyPrice || 0)) })).sort((a, b) => b.tied - a.tied);
  return { days: w.days, items, tied: r2(items.reduce((s, x) => s + x.tied, 0)) };
};

/** Everything about one medicine: speed, stock left, last purchases, same generic. */
export const medicineStory = (b: Books, med: Rec, today: string) => {
  const w = window(b, today, 30), sold = Math.max(0, soldIn(b, w.from, today).get(med.id) || 0), sold7 = Math.max(0, soldIn(b, daysBefore(today, 6), today).get(med.id) || 0);
  const generic = String(med.generic || '').trim().toLowerCase();
  return {
    sold7, sold30: sold, daysCounted: w.days, perDay: r2(sold / w.days), daysLeft: sold > 0 ? Math.floor(Math.max(0, med.stock || 0) / (sold / w.days)) : null,
    purchases: b.purchases.filter(p => p.medicineId === med.id || sameName(p.medicineName, med.name)).slice(0, 5),
    sameGeneric: generic ? b.meds.filter(m => m.id !== med.id && String(m.generic || '').trim().toLowerCase() === generic) : [],
  };
};

const hour = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', hourCycle: 'h23' });
const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dhaka', weekday: 'long' });
/** How a period went, in the same rules as the report pages. */
export const periodOf = (b: Books, from: string, to: string) => {
  const inside = (d: string) => d >= from && d <= to;
  const bills = b.invoices.filter(i => inside(recordDay(i))), sum = (l: Rec[], f: (x: Rec) => number) => r2(l.reduce((s, x) => s + (f(x) || 0), 0));
  const byHour: Record<string, number> = {}, byWeekday: Record<string, number> = {};
  for (const i of bills) {
    const at = Date.parse(i.timestamp); if (!Number.isFinite(at)) continue;
    const h = hour.format(at), w = weekday.format(at);
    byHour[h] = r2((byHour[h] || 0) + (i.finalBill || 0)); byWeekday[w] = r2((byWeekday[w] || 0) + (i.finalBill || 0));
  }
  const sales = sum(bills, i => i.finalBill), profit = sum(bills, i => i.profit), expenses = sum(b.expenses.filter(e => inside(recordDay(e))), e => e.amount);
  const bought = b.purchases.filter(p => inside(recordDay(p)));
  return {
    days: span(from, to), bills: bills.length, sales, averageBill: bills.length ? r2(sales / bills.length) : 0, averagePerDay: r2(sales / span(from, to)),
    cashAtSale: sum(bills, cashAtSale), newDue: sum(bills, i => Math.max(0, i.due || 0)), dueCollected: sum(b.dueLog.filter(d => inside(recordDay(d))), d => d.amount),
    returns: b.invoices.filter(i => i.isReturned && inside(returnDay(i))).length, purchases: sum(bought, p => p.totalCost),
    profit, expenses, netProfit: r2(profit - expenses), byHour, byWeekday,
  };
};
