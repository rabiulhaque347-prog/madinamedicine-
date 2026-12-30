import test from 'node:test';
import assert from 'node:assert/strict';
import { strangeFigures } from './figures.ts';
const src = ['{"profit":2337.4,"netProfit":2237.4,"sales":419115,"from":"2026-12-30"}'];
test('swapped digits are caught, in Bangla digits too', () => { assert.deepEqual(strangeFigures('নেট লাভ ২,২৭৩ টাকা', src), [2273]); assert.deepEqual(strangeFigures('net 2,273 tk', src), [2273]); });
test('right, rounded and lakh-grouped amounts pass', () => assert.deepEqual(strangeFigures('বিক্রি ৪,১৯,১১৫, লাভ ২,৩৩৭, নেট 2237.4', src), []));
test('small numbers, years, dates, times and links are not amounts', () => assert.deepEqual(strangeFigures('10 din, 2026 sal, 2026-11-30, 12:45, https://x.com/429119, call 999', src), []));
