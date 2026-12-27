import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as A from './accounting.ts';

 
const med = (id: number, stock = 100, buyPrice = 6, price = 10) => ({ id, name: `Med ${id}`, category: 'Tablet', buyPrice, price, stock, expire: '2030-01-01' });
const start = () => ({ ...A.emptyBooks(), meds: [med(1), med(2, 50, 3.33, 5.55), med(3)] });
let n = 0;
const sale = (b: A.Books, o: Partial<A.SaleInput> & { q?: Record<number, number> } = {}) => {
  const k = ++n, cart = Object.entries(o.q || { 1: 10 }).map(([id, qty]) => ({ ...b.meds.find(m => m.id === +id)!, qty }));
  return A.buildSale({ cart, customer: 'Karim', phone: '017', discount: 0, vat: 0, paymentMethod: 'Cash', cashGiven: 1e6, footerMsg: '', transactionId: `T${k}`, invoiceId: `M${k}`, at: new Date(1.8e12 + k * 1000).toISOString(), ...o });
};
const balanced = (b: A.Books) => {
  const c = A.checkBooks(b);
  assert.equal(c.ledgerCash, c.expectedCash, 'cash'); assert.equal(c.listedDue, c.expectedDue, 'due'); assert.deepEqual(c.stockMismatch, [], 'stock');
};
const later = () => new Date(1.8e12 + ++n * 1000).toISOString();

test('cash sale: stock, cash, change', () => {
  const op = sale(start(), { cashGiven: 150 }), b = A.applySale(start(), op);
  assert.equal(op.invoice.changeAmount, 50); assert.equal(b.cash[0].amount, 100); assert.equal(b.meds[0].stock, 90); assert.equal(op.invoice.profit, 40); balanced(b);
});
test('saving the same sale twice changes nothing', () => {
  const op = sale(start()), b = A.applySale(start(), op); assert.equal(A.applySale(b, op), b);
});
test('credit sale, then old due is paid together with a new bill', () => {
  let b = A.applySale(start(), sale(start(), { cashGiven: 30 }));
  assert.equal(b.dueList[0].totalDue, 70);
  const op = sale(b, { cashGiven: 150, previousDue: b.dueList[0] });
  b = A.applySale(b, op);
  assert.equal(b.dueList[0].totalDue, 20); assert.equal(op.invoice.due, 0); assert.equal(op.invoice.changeAmount, 0);
  assert.equal(b.cash.filter(c => c.type === 'DUE_COLLECTION')[0].amount, 50); balanced(b);
});
test('returning an unpaid bill reduces the due and gives no cash', () => {
  let b = A.applySale(start(), sale(start(), { cashGiven: 0 }));
  b = A.applyReturn(b, { invoiceId: b.invoices[0].invoiceId, qty: { 1: 4 }, action: 'CASH_REFUND', reason: '', transactionId: 'R1', at: later() });
  assert.equal(b.dueList[0].totalDue, 60); assert.equal(b.cash.length, 0); assert.equal(b.meds[0].stock, 94); balanced(b);
});
test('returning a part-paid bill: due first, rest in cash', () => {
  let b = A.applySale(start(), sale(start(), { cashGiven: 70 }));
  b = A.applyReturn(b, { invoiceId: b.invoices[0].invoiceId, qty: { 1: 5 }, action: 'CASH_REFUND', reason: '', transactionId: 'R2', at: later() });
  assert.equal(b.dueList.length, 0); assert.equal(b.invoices[0].returnDetails.cashRefunded, 20); balanced(b);
});
test('return after the due was collected gives cash back', () => {
  let b = A.applySale(start(), sale(start(), { cashGiven: 0 }));
  b = A.applyDuePayment(b, { dueId: b.dueList[0].id, amount: 100, transactionId: 'D1', at: later() });
  b = A.applyReturn(b, { invoiceId: b.invoices[0].invoiceId, qty: { 1: 10 }, action: 'CASH_REFUND', reason: '', transactionId: 'R3', at: later() });
  assert.equal(b.invoices[0].returnDetails.cashRefunded, 100); balanced(b);
  assert.throws(() => A.applyReturn(b, { invoiceId: b.invoices[0].invoiceId, qty: { 1: 1 }, action: 'CASH_REFUND', reason: '', transactionId: 'R4' }), /ALREADY_RETURNED/);
});
test('store credit is a payment, not a discount', () => {
  let b = A.applySale(start(), sale(start()));
  b = A.applyReturn(b, { invoiceId: b.invoices[0].invoiceId, qty: { 1: 10 }, action: 'STORE_CREDIT', reason: '', transactionId: 'R5', at: later() });
  const op = sale(b, { q: { 3: 15 }, storeCredit: 100, cashGiven: 50 }); b = A.applySale(b, op);
  assert.equal(op.invoice.finalBill, 150); assert.equal(op.invoice.due, 0); assert.equal(A.totals(b.invoices).sales, 150); balanced(b);
});
test('deleting bills in every state keeps the books balanced', () => {
  for (const step of ['none', 'paid', 'returned']) {
    let b = A.applySale(start(), sale(start(), { cashGiven: 40 }));
    const id = b.invoices[0].invoiceId;
    if (step === 'paid') b = A.applyDuePayment(b, { dueId: b.dueList[0].id, amount: 25, transactionId: 'D' + n, at: later() });
    if (step === 'returned') b = A.applyReturn(b, { invoiceId: id, qty: { 1: 3 }, action: 'CASH_REFUND', reason: '', transactionId: 'R' + n, at: later() });
    b = A.applyDeleteInvoice(b, id, later());
    assert.equal(b.meds[0].stock, 100, step); assert.equal(b.dueList.length, 0, step); balanced(b);
  }
});
test('manual due correction and expense edit/delete stay balanced', () => {
  let b = A.applySale(start(), sale(start(), { cashGiven: 0 }));
  b = A.applyDueCorrection(b, b.dueList[0].id, 35.5, later()); balanced(b);
  b = A.applyExpense(b, { category: 'Rent', amount: 50, note: '', paymentMethod: 'Cash' }); balanced(b);
  b = A.applyExpense(b, { id: b.expenses[0].id, category: 'Rent', amount: 80, note: '', paymentMethod: 'Cash' });
  assert.equal(b.cash[0].amount, 80); balanced(b);
  b = A.applyDeleteExpense(b, b.expenses[0].id); balanced(b);
});
test('purchase: new medicine, zero cost and rounding', () => {
  const item = (medicineName: string, quantity: number, totalCost: number) => ({ medicineName, quantity, totalCost, unitPrice: totalCost / quantity, retailPrice: 9, category: 'Tablet', genericName: 'N/A', rackLocation: 'N/A', batchNo: '', expireDate: '2030-01-01' });
  let b = A.applyPurchase(start(), { company: 'Square', items: [item('Med 1', 10, 33.33), item('New', 5, 33.33), item('New', 5, 33.34)], paid: 50, lowStockDefault: 10, transactionId: 'P1', at: later() });
  assert.equal(b.meds.length, 4); assert.equal(b.meds[3].stock, 10); assert.equal(A.r2(b.purchases.reduce((s, p) => s + p.paid, 0)), 50); balanced(b);
  b = A.applyPurchase(b, { company: 'Square', items: [item('Free', 5, 0)], paid: null, lowStockDefault: 10, transactionId: 'P2', at: later() });
  assert.equal(b.purchases[0].due, 0); balanced(b);
});
test('editing stock keeps a sale that happened meanwhile', () => {
  let b = A.applySale(start(), sale(start()));
  b = A.applyMedicineEdits(b, [{ id: 1, fields: { price: 11 }, stockDelta: 20 }], later());
  assert.equal(b.meds[0].stock, 110); balanced(b);
});
test('days: Bangladesh time, English and Bangla text', () => {
  assert.equal(A.dayOf('2026-12-27T19:30:00.000Z'), '2026-12-28'); assert.equal(A.dayOf('Dec 27, 2026 | 10:00 PM'), '2026-12-27');
  assert.equal(A.dayOf('২৭ ডিসে, ২০২৬'), '2026-12-27'); assert.equal(A.dayOf('garbage'), '');
});
test('applying the same op again gives exactly the same books', () => {
  const op = A.makeOp('purchase', { company: 'ACME', paid: null, lowStockDefault: 10, transactionId: 'PX', items: [{ medicineName: 'Zed', quantity: 4, totalCost: 20, unitPrice: 5, retailPrice: 6, category: 'Tablet', genericName: 'N/A', rackLocation: 'N/A', expireDate: '2030-01-01' }] });
  assert.deepEqual(A.applyOp(start(), op), A.applyOp(start(), op));
  const e = A.makeOp('expense', { category: 'Rent', amount: 5, note: '', paymentMethod: 'Cash' });
  assert.deepEqual(A.applyOp(start(), e), A.applyOp(start(), e));
});
test('deleting a purchase can take the stock back', () => {
  const item = { medicineName: 'Med 1', quantity: 7, totalCost: 20, unitPrice: 5, retailPrice: 6, category: 'Tablet', genericName: 'N/A', rackLocation: 'N/A', expireDate: '2030-01-01' };
  const b = A.applyPurchase(start(), { company: 'A', items: [item], paid: null, lowStockDefault: 10, transactionId: 'PY', at: later() });
  const d = A.applyDeletePurchases(b, [b.purchases[0].id], true, later());
  assert.equal(d.meds[0].stock, 100); assert.equal(d.purchases.length, 0); balanced(d);
});
test('3000 random actions: cash, due and stock always balance', () => {
  let seed = 42; const rnd = (m: number) => (seed = seed * 48271 % 2147483647) % m;
  let b: A.Books = start();
  for (let i = 0; i < 3000; i++) {
    const inv = b.invoices[rnd(Math.min(30, b.invoices.length || 1))], due = b.dueList[rnd(b.dueList.length || 1)], k = rnd(12);
    if (k < 5) {
      const q: Record<number, number> = {}; for (const m of b.meds) if (rnd(2) && m.stock > 3) q[m.id] = 1 + rnd(3);
      if (Object.keys(q).length) b = A.applySale(b, sale(b, { q, customer: `C${rnd(4)}`, cashGiven: rnd(60) + rnd(100) / 100, discount: rnd(3) / 3, previousDue: rnd(2) ? due : null }));
    } else if (k === 5 && inv && !inv.isReturned) b = A.applyReturn(b, { invoiceId: inv.invoiceId, qty: { [inv.items[0].id]: 1 }, action: rnd(2) ? 'CASH_REFUND' : 'STORE_CREDIT', reason: '', transactionId: `RR${i}`, at: later() });
    else if (k === 6 && inv) b = A.applyDeleteInvoice(b, inv.invoiceId, later());
    else if (k === 7 && due) b = A.applyDuePayment(b, { dueId: due.id, amount: Math.max(0.01, A.r2(due.totalDue / (1 + rnd(3)))), transactionId: `DD${i}`, at: later() });
    else if (k === 8 && due) b = A.applyDueCorrection(b, due.id, rnd(100), later());
    else if (k === 9) b = A.applyExpense(b, { category: 'x', amount: rnd(50) + 0.1, note: '', paymentMethod: 'Cash' });
    else if (k === 10 && b.expenses[0]) b = rnd(2) ? A.applyDeleteExpense(b, b.expenses[0].id) : A.applyExpense(b, { id: b.expenses[0].id, category: 'y', amount: rnd(70), note: '', paymentMethod: 'Cash' });
    else if (k === 11) b = A.applyMedicineEdits(b, [{ id: 1 + rnd(3), fields: {}, stockDelta: 10 }], later());
    if (i % 25 === 0) balanced(b);
  }
  balanced(b);
});

test('VAT is not profit, and comes back out of the bill on a return', () => {
  const item = { id: 1, name: 'A', price: 100, buyPrice: 60, qty: 2 };
  const b0 = { ...A.emptyBooks(), meds: [{ id: 1, name: 'A', stock: 10, price: 100, buyPrice: 60 }] };
  const sale = A.buildSale({ cart: [item], customer: 'V', phone: '', discount: 0, vat: 10, paymentMethod: 'Cash', cashGiven: 210, footerMsg: '', transactionId: 'V1', invoiceId: 'V1' });
  const b = A.applySale(b0, sale);
  assert.equal(b.invoices[0].profit, 80);
  const r = A.applyReturn(b, { invoiceId: 'V1', qty: { 1: 1 }, action: 'CASH_REFUND', reason: '', transactionId: 'R1' });
  assert.equal(r.invoices[0].profit, 40); assert.equal(r.invoices[0].finalBill, 105); balanced(r);
  const full = A.applyReturn(b, { invoiceId: 'V1', qty: { 1: 2 }, action: 'CASH_REFUND', reason: '', transactionId: 'R2' });
  assert.equal(full.invoices[0].profit, 0); balanced(full);
});
test('purchase from the drawer, paying the company later, deleting it', () => {
  const buy = (tx: string, cost: number, paid: number) => A.makeOp('purchase', { company: 'Square', paid, fromCash: true, lowStockDefault: 10, transactionId: tx, items: [{ medicineName: tx, quantity: 10, totalCost: cost, unitPrice: cost / 10, retailPrice: cost / 5, category: 'Tablet', genericName: 'N/A', rackLocation: 'N/A', expireDate: '2030-01-01' }] });
  let b = A.applyOp(A.applyOp(A.emptyBooks(), buy('P1', 100, 40)), buy('P2', 50, 0)); balanced(b);
  assert.equal(A.checkBooks(b).ledgerCash, -40); assert.equal(A.supplierDue(b, 'square '), 110);
  b = A.applyOp(b, A.makeOp('supplierPayment', { company: 'Square', amount: 70, fromCash: true, transactionId: 'S1' })); balanced(b);
  assert.equal(b.purchases.find(p => p.medicineName === 'P1')!.due, 0); assert.equal(A.supplierDue(b, 'Square'), 40);
  b = A.applyOp(b, A.makeOp('supplierPayment', { company: 'Square', amount: 40, fromCash: false, transactionId: 'S2' })); balanced(b);
  assert.equal(A.checkBooks(b).ledgerCash, -110);
  assert.throws(() => A.applyOp(b, A.makeOp('supplierPayment', { company: 'Square', amount: 1, fromCash: true, transactionId: 'S3' })));
  b = A.applyDeletePurchases(b, b.purchases.map(p => p.id), true); balanced(b);
  assert.equal(A.checkBooks(b).ledgerCash, 0);
});

test('paper book due: 100 + 200 = 300, then it is collected like any other due', () => {
  let b: A.Books = A.applyAddDue(A.emptyBooks(), { dueId: 7, customer: 'Karim', phone: '017', amount: 100, transactionId: 'K1' }); balanced(b);
  const op = A.makeOp('addDue', { dueId: 7, customer: 'Karim', phone: '017', amount: 200, note: 'page 12', transactionId: 'K2' });
  b = A.applyOp(b, op); balanced(b);
  assert.equal(b.dueList.length, 1); assert.equal(b.dueList[0].totalDue, 300); assert.equal(b.cash.length, 0); assert.equal(b.invoices.length, 0);
  assert.equal(A.applyOp(b, op), b); // saved twice changes nothing
  b = A.applyDuePayment(b, { dueId: 7, amount: 250, transactionId: 'D1', at: later() }); balanced(b);
  assert.equal(b.dueList[0].totalDue, 50); assert.equal(A.r2(b.dueList[0].invoices.reduce((s: number, i: any) => s + i.amount, 0)), 50);
  b = A.applyDuePayment(b, { dueId: 7, amount: 50, transactionId: 'D2', at: later() });
  b = A.applyOp(b, A.makeOp('addDue', { dueId: 7, customer: 'Karim', phone: '017', amount: 30, transactionId: 'K3' })); balanced(b);
  assert.equal(b.dueList[0].totalDue, 30);
});

test('new customer due: a new line, and the same name and phone joins the old line', () => {
  const add = (b: A.Books, id: number, customer: string, phone: string, amount: number, tx: string) => A.applyOp(b, A.makeOp('addDue', { dueId: id, customer, phone, amount, transactionId: tx }));
  let b = add(A.emptyBooks(), 1, 'Rahim', 'N/A', 200, 'N1'); balanced(b);
  b = add(b, 2, ' rahim', 'N/A', 50, 'N2'); balanced(b);
  assert.equal(b.dueList.length, 1); assert.equal(b.dueList[0].totalDue, 250);
  b = add(b, 3, 'Rahim', '018', 10, 'N3'); balanced(b);
  assert.equal(b.dueList.length, 2);
});
