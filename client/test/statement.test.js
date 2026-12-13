import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDate, toTransactions } from '../src/statement.js';

test('reads common date formats and rejects impossible dates', () => {
  assert.equal(parseDate('05/04/2026'), '2026-04-05');
  assert.equal(parseDate('05-Apr-26'), '2026-04-05');
  assert.equal(parseDate('2026-04-05'), '2026-04-05');
  assert.equal(parseDate('31/02/2026'), null);
});

test('handles separate debit and credit columns', () => {
  const [tx] = toTransactions([['05/04/2026', 'SWIGGY', '1,250.50', '']], { date: 0, note: 1, debit: 2, credit: 3 });
  assert.equal(tx.amountMinor, 125050);
  assert.equal(tx.type, 'expense');
  assert.equal(tx.category, 'food');
});
