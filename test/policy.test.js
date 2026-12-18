import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eligibleDate } from '../src/policy.js';

const local = (day, hour, minute) => new Date(2026, 11, day, hour, minute);
const dateKey = (day) => `2026-12-${String(day).padStart(2, '0')}`;

for (const [name, now, already, expected] of [
  ['23:59', local(18, 23, 59), null, null],
  ['midnight', local(19, 0, 0), null, dateKey(19)],
  ['00:01 already reminded', local(19, 0, 1), dateKey(19), null],
  ['05:59', local(19, 5, 59), null, dateKey(19)],
  ['06:00', local(19, 6, 0), null, null],
  ['noon', local(19, 12, 0), null, null],
  ['next day', local(20, 0, 0), dateKey(19), dateKey(20)],
]) {
  test(name, () => assert.equal(eligibleDate(now, already), expected));
}
