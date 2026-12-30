import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyBooks } from './accounting.ts';
import { daysBefore, medicineStory, periodOf, reorderPlan, soldIn, stuckStock } from './insight.ts';

const at = (d: string, h = '06') => `2026-12-${d}T${h}:00:00.000Z`;
const mv = (id: number, type: string, d: string, a: number, z: number) => ({ medicineId: id, type, timestamp: at(d), previousStock: a, resultingStock: z });
const shop = () => ({ ...emptyBooks(),
  meds: [{ id: 1, name: 'Napa', generic: 'Paracetamol', stock: 10, buyPrice: 1, lowStockAlert: 5 }, { id: 2, name: 'Ace', generic: 'paracetamol ', stock: 100, buyPrice: 2, lowStockAlert: 5 }, { id: 3, name: 'New', generic: '', stock: 0, buyPrice: 2 }],
  movements: [mv(1, 'SALE', '30', 20, 10), mv(1, 'RETURN', '22', 18, 20), mv(1, 'SALE', '21', 40, 18), mv(1, 'PURCHASE', '21', 0, 40)],
});
test('sold pieces leave out purchases and take returns off', () => { assert.equal(soldIn(shop(), '2026-12-01', '2026-12-30').get(1), 30); assert.equal(soldIn(shop(), '2026-12-30', '2026-12-30').get(1), 10); });
test('speed counts only the days the shop has records for', () => {
  const [x, ...rest] = reorderPlan(shop(), '2026-12-30', 15);
  assert.equal(rest.length, 0); assert.equal(x.perDay, 3); assert.equal(x.daysLeft, 3); assert.equal(x.order, 35); assert.equal(x.cost, 35);
});
test('stuck stock is what has not sold at all', () => { const s = stuckStock(shop(), '2026-12-30'); assert.deepEqual(s.items.map(x => x.med.name), ['Ace']); assert.equal(s.tied, 200); });
test('same generic is found whatever the spelling of case and spaces', () => { const b = shop(); assert.deepEqual(medicineStory(b, b.meds[0], '2026-12-30').sameGeneric.map(m => m.name), ['Ace']); });
test('a period in shop time, with net profit after expenses', () => {
  const b = { ...shop(), invoices: [{ timestamp: at('29', '19'), finalBill: 100, profit: 20, cashReceived: 60, due: 40 }, { timestamp: at('28'), finalBill: 50, profit: 5, cashReceived: 50, due: 0 }], expenses: [{ timestamp: at('30'), amount: 8 }] } as any; // eslint-disable-line @typescript-eslint/no-explicit-any
  const p = periodOf(b, '2026-12-30', '2026-12-30'); // 19:00 UTC on the 29th is 1 AM on the 30th in the shop
  assert.equal(p.sales, 100); assert.equal(p.newDue, 40); assert.equal(p.netProfit, 12); assert.deepEqual(p.byHour, { '01': 100 });
});
test('days before', () => { assert.equal(daysBefore('2027-01-01', 1), '2026-12-31'); });
