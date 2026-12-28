import test from 'node:test';
import assert from 'node:assert/strict';
import { buyLessons, needsBetterLook, nameKey, piecesIn, planBill, priceRow, toPurchase, type Bill, type BillRow } from './purchase.ts';

const meds = [['Napa Extend', 1.72, 2], ['Sergel 20mg', 7.04, 8], ['Sergel 40mg', 9.68, 11], ['ACE 100ML', 40, 50], ['Comet 500mg', 4.29, 5], ['Rolac 10mg', 14.29, 18]].map(([name, buyPrice, price], i) => ({ id: 50 + i, name: name as string, buyPrice: buyPrice as number, price: price as number, stock: 5, category: /ML/.test(name as string) ? 'Syrup' : 'Tablet', expire: '2028-01-01', lowStockAlert: 7 }));
const row = (written: string, shop: number[], x: Partial<BillRow> = {}): BillRow => ({ original: written.toUpperCase(), written, form: 'tablet', pack: '', perPack: 0, packs: 1, free: 0, price: 0, amount: 0, mrp: 0, batch: '', expiry: '', shop, sure: true, box: null, ...x });
const bill = (rows: BillRow[], x: Partial<Bill> = {}): Bill => ({ company: 'Healthcare Pharma', billNo: 'H-1', date: '2026-12-27', rows, discount: 0, vat: 0, payable: Math.round(rows.reduce((s, r) => s + r.amount, 0) * 100) / 100, ...x });
const now = new Date('2026-12-28'), plan = (b: Bill, c = b, l = {}) => planBill([b, c], meds, l, now);

test('pack sizes', () => { assert.deepEqual(['10x10\'s', '3 X 10', "50's", '100 ml', '1x5', '15 gm', '', '৫x১০'].map(piecesIn), [100, 30, 50, 0, 5, 0, 0, 50]); });
test('boxes become pieces and the money is divided', () => {
  const p = plan(bill([row('Sergel 20 mg', [1], { pack: '10x10', packs: 2, price: 704, amount: 1408, expiry: '2028-06', batch: 'X1' })])), r = p.rows[0];
  assert.equal(r.qty, 200); assert.equal(r.ticked, true); assert.equal(r.sell, 8); assert.equal(p.sumOk, true); assert.deepEqual(r.notes, []);
  const [x] = toPurchase(p.rows, now); assert.deepEqual([x.medicineName, x.quantity, x.unitPrice, x.totalCost, x.retailPrice, x.expireDate, x.batchNo, x.lowStockAlert], ['Sergel 20mg', 200, 7.04, 1408, 8, '2028-06-30', 'X1', 7]);
});
test('pack size not printed: the last price of one piece tells it, but a person checks unless it fits exactly', () => {
  assert.equal(plan(bill([row('Napa Extend', [0], { packs: 3, price: 172, amount: 516 })])).rows[0].ticked, true);
  const r = plan(bill([row('Napa Extend', [0], { packs: 3, price: 180, amount: 540 })])).rows[0]; assert.equal(r.qty, 300); assert.ok(r.notes.includes('PACK')); assert.equal(r.ticked, false);
  const one = plan(bill([row('Sergel 20 mg', [1], { packs: 100, price: 7.04, amount: 704 })])).rows[0]; assert.equal(one.qty, 100); assert.equal(one.ticked, true); // bill in single tablets
});
test('printed pack that does not fit the known price is not believed', () => {
  const r = plan(bill([row('Comet 500 mg', [4], { pack: '10x10', perPack: 100, packs: 1, price: 214.5, amount: 214.5 })])).rows[0]; assert.equal(r.perPack, 50); assert.equal(r.ticked, false);
});
test('bottle: one piece; free goods lower the cost', () => {
  const r = plan(bill([row('Ace Syrup 100 ml', [3], { form: 'syrup', pack: '100 ml', packs: 10, free: 1, price: 40, amount: 400 })])).rows[0]; assert.equal(r.qty, 11); assert.equal(r.ticked, true); assert.equal(toPurchase([r], now)[0].unitPrice, 36.36);
});
test('discount and VAT of the whole bill are spread over the rows', () => {
  const rows = [row('Sergel 20 mg', [1], { pack: '10x10', packs: 1, price: 750, amount: 750 }), row('Rolac 10 mg', [5], { pack: '5x10', packs: 1, price: 750, amount: 750 })];
  const p = plan(bill(rows, { discount: 150, vat: 50, payable: 1400 })); assert.equal(p.sumOk, true); assert.equal(p.rows.reduce((s, r) => s + r.cost, 0), 1400); assert.equal(p.rows[0].cost, 700);
});
test('wrong sums are seen', () => { const p = plan(bill([row('Sergel 20 mg', [1], { pack: '10x10', packs: 2, price: 704, amount: 1408 })], { payable: 2112 })); assert.equal(p.sumOk, false); assert.equal(needsBetterLook(p, [bill([]), bill([])]), true); });
test('readings with different numbers: not ticked; two of three that fit decide', () => {
  const a = bill([row('Sergel 20 mg', [1], { pack: '10x10', packs: 2, price: 704, amount: 1408 })]), b = bill([row('Sergel 20 mg', [1], { pack: '10x10', packs: 7, price: 704, amount: 1408 })]);
  const p = plan(a, b); assert.equal(p.rows[0].ticked, false); assert.equal(p.rows[0].qty, 200); assert.ok(p.rows[0].notes.includes('NUMBERS'));
  assert.equal(planBill([a, b, a], meds, {}, now).rows[0].ticked, true);
});
test('another strength is never taken for the shop\'s medicine; a new one waits for a person', () => {
  assert.equal(plan(bill([row('Sergel 40 mg', [1], { pack: '10x10', packs: 1, price: 968, amount: 968 })])).rows[0].ticked, false);
  const r = plan(bill([row('Zzyrofen 75 mg', [], { pack: '3x10', packs: 1, price: 300, amount: 300, mrp: 360 })])).rows[0]; assert.equal(r.med, null); assert.equal(r.ticked, false); assert.equal(r.qty, 30); assert.equal(r.sell, 12); assert.deepEqual(r.notes, ['NEW']);
});
test('a price that jumped is pointed out, and selling below cost', () => {
  const up = plan(bill([row('Sergel 20 mg', [1], { pack: '10x10', packs: 1, price: 810, amount: 810, mrp: 930 })])).rows[0]; assert.ok(up.notes.includes('COST') && up.notes.includes('SELL')); assert.equal(up.sell, 8);
});
test('what a person chose is used next time', () => {
  const odd = row('Napa-XR 665', [], { pack: '', packs: 2, price: 172, amount: 344 }), first = plan(bill([odd])).rows[0]; assert.equal(first.ticked, false);
  const fixed = { ...priceRow(first, meds[0], 100), ticked: true }; assert.equal(fixed.qty, 200);
  const [l] = buyLessons([fixed]); assert.deepEqual(l, { key: nameKey('NAPA-XR 665'), med: 50, name: 'Napa Extend', perPack: 100 });
  const again = plan(bill([odd]), bill([odd]), { [l.key]: { ...l, n: 1 } }).rows[0]; assert.equal(again.ticked, true); assert.equal(again.qty, 200);
});

test('readings that differ: the one that adds up to the total of the bill is taken', () => {
  const r = (a: number, b: number, c: number) => bill([row('Rolac 10 mg', [5], { pack: '3x10', packs: 1, amount: a }), row('Sergel 20 mg', [1], { pack: '10x10', packs: 2, amount: b }), row('Ace Syrup 100 ml', [3], { form: 'syrup', packs: 6, amount: c })], { payable: 2077 });
  const p = plan(r(42, 1408, 240), r(429, 1408, 24)); assert.deepEqual(p.rows.map(x => x.cost), [429, 1408, 240]); assert.equal(p.sumOk, true); assert.deepEqual(p.rows.map(x => x.ticked), [true, true, true]);
  const q = plan(r(42, 1408, 24), r(43, 1408, 25)); assert.equal(q.sumOk, false); assert.equal(q.rows[0].ticked, false);
});

test('the total does not match: rows without a price of their own are not ticked', () => {
  const p = plan(bill([row('Rolac 10 mg', [5], { pack: '', packs: 3, amount: 42 }), row('Sergel 20 mg', [1], { pack: '10x10', packs: 2, price: 704, amount: 1408 })], { payable: 1837 }));
  assert.equal(p.sumOk, false); assert.deepEqual(p.rows.map(r => r.ticked), [false, true]);
});
