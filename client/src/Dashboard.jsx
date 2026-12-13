import { useEffect, useState } from 'react';
import { api } from './api.js';
import { formatMoney, toMinor, today } from './money.js';

export default function Dashboard({ version, onChange }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.dashboard(today()).then(setData).catch((err) => setError(err.message));
  }, [version]);

  async function run(action) {
    try {
      setError('');
      await action();
      onChange();
    } catch (err) {
      setError(err.message);
    }
  }

  function saveSettings(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    run(() => api.saveSettings({ monthlyIncomeMinor: toMinor(f.get('income')), savingsGoalMinor: toMinor(f.get('savings')) }));
  }

  function addBill(e) {
    e.preventDefault();
    const form = e.target;
    const f = new FormData(form);
    run(async () => {
      await api.addBill({ name: f.get('name'), amountMinor: toMinor(f.get('amount')), dueDay: Number(f.get('dueDay')) });
      form.reset();
    });
  }

  if (!data) return <p>{error || 'Loading…'}</p>;
  const { settings } = data;

  return (
    <section>
      {error && <p role="alert">{error}</p>}
      <div className="hero">
      <p>Safe to spend today</p>
      <h1 className={data.safeToday < 0 ? 'over' : ''}>{formatMoney(data.safeToday)}</h1>
      <p>{data.daysLeft} days left · {formatMoney(data.upcomingBills)} in unpaid bills</p>
      </div>

      <details open={!settings.monthlyIncomeMinor}>
        <summary>Income and savings goal</summary>
        <form onSubmit={saveSettings}>
          <label>Monthly income <input name="income" type="number" min="0" step="0.01" defaultValue={settings.monthlyIncomeMinor / 100} required /></label>
          <label>Savings goal <input name="savings" type="number" min="0" step="0.01" defaultValue={settings.savingsGoalMinor / 100} required /></label>
          <button>Save</button>
        </form>
      </details>

      <h2>Monthly bills</h2>
      <ul>
        {data.bills.map((b) => (
          <li key={b._id}>
            <span>{b.name} · day {b.dueDay}</span>
            <strong>{formatMoney(b.amountMinor)}</strong>
            <button disabled={b.paid} onClick={() => run(() => api.payBill(b._id, today()))}>{b.paid ? 'Paid' : 'Mark paid'}</button>
            <button onClick={() => run(() => api.removeBill(b._id))}>Remove</button>
          </li>
        ))}
      </ul>
      <form onSubmit={addBill}>
        <input name="name" placeholder="Bill name" maxLength={60} required />
        <input name="amount" type="number" min="0.01" step="0.01" placeholder="Amount" required />
        <input name="dueDay" type="number" min="1" max="31" placeholder="Due day" required />
        <button>Add bill</button>
      </form>

      <h2>This month by category</h2>
      <ul>
        {data.categories.map((c) => (
          <li key={c.name}><span>{c.name}</span><strong>{formatMoney(c.total)}</strong></li>
        ))}
      </ul>
    </section>
  );
}
