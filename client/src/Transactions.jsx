import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { formatMoney } from './money.js';
import TransactionForm from './TransactionForm.jsx';

export default function Transactions({ version, onChange }) {
  const [data, setData] = useState({ items: [], pages: 1 });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const next = await api.list(page);
      if (page > next.pages) setPage(next.pages);
      else setData(next);
    } catch (err) {
      setError(err.message);
    }
  }, [page, version]); // reload when a bill is paid

  useEffect(() => { load(); }, [load]);

  async function run(action) {
    try {
      setError('');
      await action();
      await load();
      onChange();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  const save = (tx) =>
    run(async () => {
      if (editing) await api.update(editing._id, tx);
      else await api.create(tx);
      setEditing(null);
    });

  return (
    <>
      <TransactionForm key={editing?._id ?? 'new'} editing={editing} onSave={save} onCancel={() => setEditing(null)} />
      {error && <p role="alert">{error}</p>}
      {data.items.length === 0 && <p>No transactions yet. Add your first one.</p>}
      <ul>
        {data.items.map((t) => (
          <li key={t._id}>
            <span>{t.date.slice(0, 10)} · {t.category} {t.note && `· ${t.note}`}</span>
            <strong>{t.type === 'income' ? '+' : '−'}{formatMoney(t.amountMinor)}</strong>
            <button onClick={() => setEditing(t)}>Edit</button>
            <button onClick={() => run(() => api.remove(t._id))}>Delete</button>
          </li>
        ))}
      </ul>
      <nav>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>{page} / {data.pages}</span>
        <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
      </nav>
    </>
  );
}
