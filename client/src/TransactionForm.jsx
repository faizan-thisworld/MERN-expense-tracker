import { useState } from 'react';
import { toMinor } from './money.js';

const CATEGORIES = ['food', 'transport', 'bills', 'shopping', 'health', 'fun', 'salary', 'other'];
const today = () => new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD

export default function TransactionForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(() =>
    editing
      ? { amount: editing.amountMinor / 100, type: editing.type, category: editing.category, date: editing.date.slice(0, 10), note: editing.note }
      : { amount: '', type: 'expense', category: 'food', date: today(), note: '' },
  );
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const { amount, ...rest } = form;
    const saved = await onSave({ ...rest, amountMinor: toMinor(amount) });
    if (saved && !editing) setForm({ ...form, amount: '', note: '' });
  }

  return (
    <form onSubmit={submit}>
      <input name="amount" type="number" step="0.01" min="0.01" placeholder="Amount" value={form.amount} onChange={set} required autoFocus />
      <select name="type" value={form.type} onChange={set}>
        <option>expense</option>
        <option>income</option>
      </select>
      <select name="category" value={form.category} onChange={set}>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <input name="date" type="date" value={form.date} onChange={set} required />
      <input name="note" placeholder="Note (optional)" maxLength={140} value={form.note} onChange={set} />
      <button>{editing ? 'Save' : 'Add'}</button>
      {editing && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
