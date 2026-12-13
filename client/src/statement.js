// Pure helpers that turn CSV rows into transactions.
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const KEYWORDS = {
  food: /swiggy|zomato|restaurant|cafe|grocer|bigbasket|blinkit/i,
  transport: /uber|ola|rapido|fuel|petrol|metro|irctc/i,
  bills: /rent|electric|broadband|recharge|insurance/i,
  shopping: /amazon|flipkart|myntra/i,
  health: /pharma|hospital|clinic|medical/i,
  fun: /netflix|spotify|cinema|bookmyshow/i,
  salary: /salary/i,
};

// Accepts YYYY-MM-DD, DD/MM/YYYY, DD-MM-YY and DD-Mon-YYYY (day before month).
export function parseDate(text = '') {
  const parts = text.trim().split(/[-/ .]+/);
  if (parts.length < 3) return null;
  let [d, m, y] = parts[0].length === 4 ? [parts[2], parts[1], parts[0]] : parts;
  if (isNaN(m)) m = MONTHS.indexOf(m.slice(0, 3).toLowerCase()) + 1;
  y = String(y).length === 2 ? `20${y}` : String(y);
  const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).slice(0, 2).padStart(2, '0')}`;
  const date = new Date(iso);
  return !isNaN(date) && date.toISOString().startsWith(iso) ? iso : null;
}

const toNumber = (text = '') => Number(String(text).replace(/[^0-9.-]/g, '')) || 0;

// columns: { date, note, amount } or { date, note, debit, credit } (header indexes)
export function toTransactions(rows, columns) {
  return rows.flatMap((row) => {
    const date = parseDate(row[columns.date]);
    const value = columns.amount !== undefined
      ? toNumber(row[columns.amount]) // negative means money out
      : toNumber(row[columns.credit]) - toNumber(row[columns.debit]);
    if (!date || !value) return [];
    const note = String(row[columns.note] ?? '').trim().slice(0, 140);
    const type = value < 0 ? 'expense' : 'income';
    const category = Object.keys(KEYWORDS).find((k) => KEYWORDS[k].test(note)) ?? 'other';
    return [{ date, note, type, category, amountMinor: Math.round(Math.abs(value) * 100) }];
  });
}
