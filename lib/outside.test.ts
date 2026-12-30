import test from 'node:test';
import assert from 'node:assert/strict';
import { nowInShop } from './server/assistant.ts';
test('usual periods, in shop time', () => {
  const s = nowInShop(new Date('2026-12-30T19:00:00Z')); // 1 AM Thursday the 31st in the shop
  assert.match(s, /now: 2026-12-31, Thursday/); assert.match(s, /yesterday 2026-12-30; this week 2026-12-26 to 2026-12-31; last week 2026-12-19 to 2026-12-25/); assert.match(s, /last month 2026-11-01 to 2026-11-30/);
  assert.match(nowInShop(new Date('2027-01-02T06:00:00Z')), /this week 2027-01-02 to 2027-01-02; .*last month 2026-12-01 to 2026-12-31/);
});
