import test from 'node:test';
import assert from 'node:assert/strict';
import { alike, brand, planCart, sameStrength, type ReadItem } from './prescription.ts';

const meds = ['MONTENE 5 MG', 'MONTENE 10 MG', 'Cef-3 200mg Capsule', 'Cef-3 50ml', 'ACE 100ML', 'Ace 500mg', 'Ace Plus', 'ALGITA D', 'Napa', 'Napa 60ml Syrup', 'Losectil 20', 'Losartas 50mg']
  .map((name, id) => ({ id, name, stock: 50, expire: '2030-01-01', category: /capsule/i.test(name) ? 'Capsule' : /ml/i.test(name) ? 'Syrup' : 'Tablet' }));
const item = (written: string, shop: number, x: Partial<ReadItem> = {}): ReadItem => ({ written, strength: '', form: 'tablet', perDay: 0, days: 0, shop, sure: true, ...x });
const one = (i: ReadItem, list = meds) => planCart([i], list, new Date('2026-12-27'))[0];

test('brand part of a name', () => {
  assert.equal(brand('Cef-3 200mg Capsule'), 'cef3'); assert.equal(brand('MONTENE 5 MG'), 'montene'); assert.equal(brand('Losectil 20'), 'losectil');
  assert.ok(alike('Montane', 'MONTENE 5 MG') > 0.8); assert.ok(alike('Losartas', 'Losectil 20') < 0.8);
});
test('clear name and strength: ticked, with the right number of pieces', () => {
  const r = one(item('Montene', 0, { strength: '5 mg', perDay: 1, days: 30 }));
  assert.equal(r.ticked, true); assert.equal(r.med.id, 0); assert.equal(r.qty, 30);
  assert.equal(one(item('Cef-3', 2, { strength: '200 mg', form: 'capsule', perDay: 2, days: 7 })).qty, 14);
  assert.equal(one(item('Ace', 4, { strength: '100 ml', form: 'syrup', perDay: 3, days: 5 })).qty, 1);
});
test('another strength is never ticked', () => {
  assert.equal(sameStrength(item('Montene', 0, { strength: '8 mg' }), 'MONTENE 5 MG'), false);
  assert.equal(one(item('Montene', 0, { strength: '10 mg' })).ticked, false);
});
test('a wrong suggestion of the AI is never ticked', () => {
  assert.equal(one(item('Losartas', 10, { strength: '50 mg' })).ticked, false);
  assert.equal(one(item('Montene', 0, { sure: false, strength: '5 mg' })).ticked, false);
  assert.equal(one(item('Napa', 99)).ticked, false);
});
test('tablet or syrup not clear: a person chooses', () => {
  const r = one(item('Napa', 8)); assert.equal(r.ticked, false); assert.ok(r.options.length >= 2);
  assert.equal(one(item('Montene', 0)).ticked, false);
});
test('out of stock and expired are not ticked; never more than the stock', () => {
  assert.equal(one(item('Algita D', 7), meds.map(m => ({ ...m, stock: 0 }))).ticked, false);
  assert.equal(one(item('Algita D', 7), meds.map(m => ({ ...m, expire: '2020-01-01' }))).ticked, false);
  assert.equal(one(item('Algita D', 7, { perDay: 3, days: 30 })).qty, 50);
});
test('not in the shop: nothing chosen', () => { const r = one(item('Zzyrofen', -1, { strength: '75 mg' })); assert.equal(r.med, null); assert.equal(r.options.length, 0); });
