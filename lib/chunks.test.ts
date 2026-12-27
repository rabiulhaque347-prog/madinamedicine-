import test from 'node:test';
import assert from 'node:assert/strict';
import { cutAll, join, recut, sortPieces, type Name, type Piece } from './chunks.ts';

const rec = (i: number) => ({ id: i });
const changed = (a: Piece[], b: Piece[]) => b.filter(p => !a.includes(p)).length + a.filter(p => !b.some(q => q.id === p.id)).length;

test('cut and join give the same list', () => {
  for (const name of ['invoices', 'meds'] as Name[]) for (const n of [0, 1, 29, 30, 31, 1000]) {
    const list = Array.from({ length: n }, (_, i) => rec(i));
    const p = cutAll(name, list, []);
    assert.deepEqual(join(p), list);
    assert.deepEqual(sortPieces(name, [...p].reverse()), p);
  }
});
test('one new sale touches one piece', () => {
  let list = Array.from({ length: 6000 }, (_, i) => rec(i)), p = cutAll('invoices', list, []);
  for (let i = 0; i < 200; i++) {
    const next = [rec(10000 + i), ...list], q = recut('invoices', p, next);
    assert.deepEqual(join(q), next); assert.equal(changed(p, q), 1);
    assert.deepEqual(sortPieces('invoices', q), q);
    list = next; p = q;
  }
  assert.ok(p[0].items.length <= 45);
});
test('editing one medicine touches one piece', () => {
  const list = Array.from({ length: 2500 }, (_, i) => rec(i)), p = cutAll('meds', list, []);
  for (const i of [0, 59, 60, 61, 2499]) {
    const q = recut('meds', p, list.map((x, k) => k === i ? { id: i, stock: 5 } as any : x));
    assert.equal(changed(p, q), 1); assert.equal((join(q)[i] as any).stock, 5);
  }
});
test('5000 random changes always join to the right list', () => {
  let s = 7; const rnd = (n: number) => (s = (s * 1103515245 + 12345) % 2147483648) % n;
  for (const name of ['cash', 'meds', 'companies'] as Name[]) {
    const text = name === 'companies'; let k = 0;
    const make = (): any => text ? `n${++k}` : rec(++k);
    let list = Array.from({ length: 300 }, make), p = cutAll(name, list, []);
    for (let i = 0; i < 1700; i++) {
      let next = [...list];
      for (let c = rnd(3); c >= 0; c--) {
        const w = rnd(12), at = rnd(next.length || 1);
        if (w < 6) { if (name === 'cash') next.unshift(make()); else next.push(make()); }
        else if (w < 9 && next.length) next[at] = make();
        else if (w < 11) next.splice(at, 1 + rnd(3));
        else if (rnd(20) === 0) next = next.reverse();
      }
      const q = recut(name, p, next);
      assert.deepEqual(join(q), next); assert.deepEqual(sortPieces(name, q), q);
      assert.equal(new Set(q.map(x => x.id)).size, q.length);
      list = next; p = q;
    }
  }
});
