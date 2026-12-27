import test from 'node:test';
import assert from 'node:assert/strict';
import { alignReadings, alike, brand, isDoubtful, lessonsFrom, planCart, sameStrength, settle, type Reading } from './prescription.ts';

const NAMES = ['MONTENE 5 MG', 'MONTENE 10 MG', 'Cef-3 200mg Capsule', 'Cef-3 50ml', 'ACE 100ML', 'Ace 500mg', 'Ace Plus', 'ALGITA D', 'Napa', 'Napa 60ml Syrup', 'Losectil 20', 'Losartas 50mg', 'Sergel 20mg', 'Seclo 20mg'];
const meds = NAMES.map((name, id) => ({ id: id + 100, name, stock: 50, expire: '2030-01-01', category: /capsule/i.test(name) ? 'Capsule' : /ml/i.test(name) ? 'Syrup' : 'Tablet' }));
const read = (written: string, shop: number[], x: Partial<Reading> = {}): Reading => ({ original: written, written, strength: '', form: 'tablet', perDay: 0, days: 0, shop, sure: true, box: null, ...x });
const now = new Date('2026-12-27');
const row = (rs: Reading[], list = meds, learned = {}, readers = 2) => planCart([settle(rs, list, learned, readers)], list, now)[0];

test('brand part of a name', () => {
  assert.equal(brand('Cef-3 200mg Capsule'), 'cef3'); assert.equal(brand('MONTENE 5 MG'), 'montene'); assert.equal(brand('Losectil 20'), 'losectil');
  assert.ok(alike('Montane', 'MONTENE 5 MG') > 0.8); assert.ok(alike('Losartas', 'Losectil 20') < 0.7);
});
test('two readings agree: ticked, with the right number of pieces', () => {
  const m = read('Montene', [0], { strength: '5 mg', perDay: 1, days: 30 });
  const r = row([m, { ...m, written: 'Montane' }]);
  assert.equal(r.ticked, true); assert.equal(r.med.id, 100); assert.equal(r.qty, 30);
  const s = read('Ace', [4], { strength: '100 ml', form: 'syrup', perDay: 3, days: 5 }); assert.equal(row([s, s]).qty, 1);
});
test('two readings disagree: never ticked, both offered', () => {
  const r = row([read('Sergel', [12], { strength: '20 mg' }), read('Seclo', [13], { strength: '20 mg' })]);
  assert.equal(r.ticked, false); assert.ok(r.options.some(m => m.name === 'Sergel 20mg') && r.options.some(m => m.name === 'Seclo 20mg'));
  assert.equal(isDoubtful(r.line), true);
});
test('one reading of four differs: the most likely is shown first, but not ticked', () => {
  const a = read('Sergel', [12, 13], { strength: '20 mg' }), b = read('Seclo', [13], { strength: '20 mg' });
  assert.equal(row([a, b, a, a]).ticked, false); assert.equal(row([a, a, a, a]).ticked, true); assert.equal(row([a, b, a, a]).med.name, 'Sergel 20mg'); assert.equal(row([a, b, a, b]).ticked, false);
});
test('both agree on a name that does not fit the letters: not ticked', () => {
  const w = read('Azithral', [10], { strength: '' }); assert.equal(row([w, w]).ticked, false);
});
test('another strength is never ticked', () => {
  assert.equal(sameStrength('8 mg', 'MONTENE 5 MG'), false);
  const w = read('Montene', [0], { strength: '10 mg' }); assert.equal(row([w, w]).ticked, false);
});
test('only one model answered: it must be sure and spelled right', () => {
  assert.equal(row([read('Montene', [0], { strength: '5 mg' })], meds, {}, 1).ticked, true);
  assert.equal(row([read('Montene', [0], { strength: '5 mg', sure: false })], meds, {}, 1).ticked, false);
  assert.equal(row([read('Mantane', [0], { strength: '5 mg' })], meds, {}, 1).ticked, false);
  assert.equal(row([read('Montene', [0], { strength: '5 mg' })], meds, {}, 2).ticked, false); // the other one did not see this line
});
test('tablet or syrup not clear: a person chooses', () => {
  const w = read('Napa', [8]); const r = row([w, w]); assert.equal(r.ticked, false); assert.ok(r.options.length >= 2);
});
test('out of stock and expired are not ticked; never more than the stock', () => {
  const w = read('Algita D', [7], { perDay: 3, days: 30 });
  assert.equal(row([w, w], meds.map(m => ({ ...m, stock: 0 }))).ticked, false); assert.equal(row([w, w], meds.map(m => ({ ...m, expire: '2020-01-01' }))).ticked, false);
  assert.equal(row([w, w]).qty, 50);
});
test('dose read differently is flagged', () => {
  assert.equal(settle([read('Algita D', [7], { perDay: 2, days: 5 }), read('Algita D', [7], { perDay: 3, days: 5 })], meds).doseDoubt, true);
  assert.equal(settle([read('Algita D', [7], { perDay: 2, days: 5 }), read('Algita D', [7], { perDay: 2, days: 5 })], meds).doseDoubt, false);
});
test('lines are matched even if one reading misses or invents a line', () => {
  const a = [read('Napa', [8]), read('Montene', [0]), read('Algita D', [7])], b = [read('Napa', [8]), read('Algita D', [7]), read('Cef-3', [2])];
  const odd = alignReadings([[read('Napa', [8]), read('Monas', [1]), read('Algita D', [7])], [read('Napa', [8]), read('Xtr', []), read('Algita D', [7])]]); assert.deepEqual(odd.map(x => x.length), [2, 2, 2]);
  const l = alignReadings([a, b]); assert.deepEqual(l.map(x => x.map(r => r.written)), [['Napa', 'Napa'], ['Montene'], ['Algita D', 'Algita D'], ['Cef-3']]);
  const c = alignReadings([[read('Xqz', [], { box: [100, 0, 140, 500] })], [read('Sergel', [12], { box: [104, 0, 139, 480] })]]); assert.equal(c.length, 1);
  assert.deepEqual(alignReadings([[], [read('Napa', [8])]]).length, 1); assert.deepEqual(alignReadings([]), []);
});
test('a correction is remembered: offered at once, ticked after two times', () => {
  const w = read('Sargol', [], { strength: '20 mg', sure: false }), r = row([w, w]); assert.equal(r.med, null);
  const lesson = lessonsFrom([{ ...r, med: meds[12], ticked: true, byHand: true }]); assert.deepEqual(lesson, [{ key: 'sargol', med: 112, name: 'Sergel 20mg' }]);
  const once = row([w, w], meds, { sargol: { med: 112, name: 'Sergel 20mg', n: 1 } }); assert.equal(once.med.id, 112); assert.equal(once.ticked, false);
  assert.equal(row([w, w], meds, { sargol: { med: 112, name: 'Sergel 20mg', n: 2 } }).ticked, true);
  assert.deepEqual(lessonsFrom([{ ...r, med: meds[12], ticked: true }]), []); // accepted without a person choosing: teaches nothing
  assert.equal(row([{ ...w, strength: '40 mg' }], meds, { sargol: { med: 112, name: 'Sergel 20mg', n: 5 } }).ticked, false);
});
test('not in the shop: nothing chosen', () => { const w = read('Zzyrofen', [], { strength: '75 mg' }), r = row([w, w]); assert.equal(r.med, null); assert.equal(r.ticked, false); });
test('a page that is mostly unreadable: nothing is ticked by itself', () => {
  const ok = settle([read('Montene', [0], { strength: '5 mg' }), read('Montene', [0], { strength: '5 mg' })], meds), bad = settle([read('Sergel', [12]), read('Azinum', [])], meds), gone = settle([read('Zzyrofen', []), read('Zzyrofen', [])], meds);
  assert.deepEqual(planCart([ok, bad, bad], meds, now).map(r => r.ticked), [false, false, false]);
  assert.deepEqual(planCart([ok, ok, ok, bad], meds, now).map(r => r.ticked), [true, true, true, false]);
  assert.equal(planCart([ok, gone, gone], meds, now)[0].ticked, true); // clear names the shop does not have are not a problem
});
