import test from 'node:test';
import assert from 'node:assert/strict';
import { safeToSpend } from '../src/lib/safeToSpend.js';

const base = { today: '2026-04-21', income: 10000, savingsGoal: 2000, spent: 0, spentToday: 0, upcomingBills: 3000 };

test('splits what is left over the remaining days', () => {
  assert.equal(safeToSpend(base).safeToday, 500);
});

test("today's spending comes straight off today's number", () => {
  assert.equal(safeToSpend({ ...base, spent: 200, spentToday: 200 }).safeToday, 300);
});

test('goes negative when overspent', () => {
  assert.ok(safeToSpend({ ...base, spent: 9000 }).safeToday < 0);
});
