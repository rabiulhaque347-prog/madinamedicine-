import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as A from './accounting.ts';
import * as C from './carry.ts';

const D = (day: number, hour = 6) => new Date(Date.UTC(2026, 11, day, hour)).toISOString(); // hour is UTC, the shop is 6 hours ahead
const day = (d: number) => `2026-12-${String(d).padStart(2, '0')}`;
const med = (id: number) => ({ id, name: `Med ${id}`, category: 'Tablet', buyPrice: 6, price: 10, stock: 100, expire: '2030-01-01' });
const start = (): A.Books => ({ ...A.emptyBooks(), meds: [med(1), med(2)] });
let n = 0;
const sell = (b: A.Books, at: string, qty: number, cash: number, o: Partial<A.SaleInput> = {}) =>
  A.applySale(b, A.buildSale({ cart: [{ ...b.meds[0], qty }], customer: 'Karim', phone: '017', discount: 0, vat: 0, paymentMethod: 'Cash', cashGiven: cash, footerMsg: '', transactionId: `T${++n}`, invoiceId: `M${n}`, at, ...o }));
const ties = (x: C.Box) => assert.equal(A.r2(x.bf + Object.values(x.lines).reduce((s, v) => s + v, 0) + x.diff), x.cf);

test('no count yet: no box', () => assert.equal(C.boxOf(sell(start(), D(1), 1, 10).cash, day(1), day(1)), null));

test('the box goes from day to day', () => {
  let b = sell(start(), D(1, 4), 10, 100);                     // before the first count: does not matter
  b = A.applyCashCount(b, { counted: 2100, at: D(1, 5) });
  b = sell(b, D(1, 8), 5, 50);
  const d1 = C.boxOf(b.cash, day(1), day(1))!; ties(d1);
  assert.deepEqual([d1.bf, d1.cf, d1.diff], [2100, 2150, 0]);
  b = sell(b, D(2), 8, 80);
  b = A.applyExpense(b, { category: 'Tea', amount: 30, note: '', paymentMethod: 'Cash', at: D(2, 7) });
  b = A.applyCashMove(b, { amount: 1000, direction: 'OUT', note: 'Bank', at: D(2, 9) });
  b = A.applyCashCount(b, { counted: 1190, at: D(2, 15) });      // 1200 expected
  const d2 = C.boxOf(b.cash, day(2), day(2))!; ties(d2);
  assert.deepEqual([d2.bf, d2.cf, d2.diff, d2.lines.BOX_MOVE], [2150, 1190, -10, -1000]);
  const d3 = C.boxOf(b.cash, day(3), day(3))!; // a day without any entry
  assert.deepEqual([d3.bf, d3.cf], [1190, 1190]);
  const month = C.boxOf(b.cash, '2026-12-01', '2026-12-31')!; ties(month);
  assert.deepEqual([month.bf, month.cf, month.diff], [2100, 1190, -10]);
  assert.equal(C.boxOf(b.cash, '2026-11-30', '2026-11-30'), null);
});
test('bKash money is not in the box; the day changes at Bangladesh midnight', () => {
  let b = A.applyCashCount(start(), { counted: 500, at: D(1) });
  b = sell(b, D(1, 7), 5, 50, { paymentMethod: 'bKash/Nagad' });
  b = sell(b, D(1, 19), 3, 30);                                  // 1 am on the 2nd
  assert.equal(C.boxOf(b.cash, day(1), day(1))!.cf, 500);
  assert.equal(C.boxOf(b.cash, day(2), day(2))!.cf, 530);
});
test('a count fixes the box: deleting an older bill does not change it later', () => {
  let b = A.applyCashCount(start(), { counted: 0, at: D(1, 3) });
  b = sell(b, D(1), 10, 100);
  b = A.applyCashCount(b, { counted: 100, at: D(1, 15) });
  b = A.applyDeleteInvoice(b, b.invoices[0].invoiceId, D(2));
  assert.equal(C.boxOf(b.cash, day(2), day(2))!.bf, 100); ties(C.boxOf(b.cash, day(1), day(1))!);
});
test('box records do not disturb the account check, and can be removed', () => {
  let b = sell(start(), D(1), 10, 100);
  b = A.applyCashCount(b, { counted: 700, at: D(1, 8) });
  b = A.applyCashMove(b, { amount: 200, direction: 'OUT', at: D(1, 9) });
  const c = A.checkBooks(b); assert.equal(c.ledgerCash, c.expectedCash);
  const same = A.applyDeleteBoxEntry(b, b.cash.find(x => x.type === 'CASH_SALE')!.ledgerId); assert.equal(same, b);
  b = A.applyDeleteBoxEntry(b, b.cash[0].ledgerId); assert.equal(C.boxOf(b.cash, day(1), day(1))!.cf, 700);
  assert.throws(() => A.applyCashMove(b, { amount: 0, direction: 'IN' }));
});
test('customer dues: sale, payment, return, paper book', () => {
  let b = sell(start(), D(1), 10, 0);                            // +100
  b = A.applyDuePayment(b, { dueId: b.dueList[0].id, amount: 40, transactionId: 'P1', at: D(3) });
  b = sell(b, D(4), 5, 20);                                      // +30
  b = A.applyReturn(b, { invoiceId: b.invoices[0].invoiceId, qty: { 1: 2 }, action: 'CASH_REFUND', reason: '', transactionId: 'R1', at: D(5) }); // -20
  b = A.applyAddDue(b, { dueId: b.dueList[0].id, customer: 'Karim', phone: '017', amount: 200, transactionId: 'K1', at: D(6) });
  assert.deepEqual(C.duesOf(b, day(4), day(5)), { bf: 60, up: 30, down: 20, cf: 70 });
  assert.deepEqual(C.duesOf(b, day(1), day(31)), { bf: 0, up: 330, down: 60, cf: 270 });
  const p = C.customerPage(b, b.dueList[0], day(3));
  assert.equal(p.bf, 100); assert.deepEqual(p.rows.map(x => x.balance), [60, 90, 70, 270]); assert.equal(p.cf, 270);
});
test('one customer does not see the page of another', () => {
  let b = sell(start(), D(1), 10, 0); b = sell(b, D(2), 1, 0, { customer: 'Rahim', phone: '018' });
  assert.deepEqual(C.customerPage(b, b.dueList[1], day(1)).rows.map(x => x.amount), [10]);
});
test('debts to companies', () => {
  const item = { medicineName: 'Med 2', genericName: 'N/A', category: 'Tablet', batchNo: '', quantity: 10, unitPrice: 6, totalCost: 60, retailPrice: 10, expireDate: '2030-01-01', rackLocation: 'N/A' };
  let b = A.applyPurchase(start(), { company: 'Square', items: [item, item], paid: 20, lowStockDefault: 10, transactionId: 'B1', fromCash: true, at: D(1) }); // owes 100
  b = A.applySupplierPayment(b, { company: 'square ', amount: 70, fromCash: true, transactionId: 'S1', at: D(3) });
  assert.deepEqual(C.debtsOf(b, day(2), day(4)), { bf: 100, up: 0, down: 70, cf: 30 });
  const p = C.companyPage(b, 'Square', day(1)); assert.equal(p.bf, 0); assert.deepEqual(p.rows.map(x => x.balance), [100, 30]);
});
test('stock: start, in, out, end', () => {
  let b = sell(start(), D(1), 10, 100); b = sell(b, D(5), 4, 40);
  b = A.applyReturn(b, { invoiceId: b.invoices[0].invoiceId, qty: { 1: 1 }, action: 'CASH_REFUND', reason: '', transactionId: 'R2', at: D(6) }); b = sell(b, D(9), 7, 70);
  const { bf, up, down, cf } = C.stockOf(b, day(5), day(6))[0];
  assert.deepEqual([bf, up, down, cf], [90, 1, 4, 87]);
});
