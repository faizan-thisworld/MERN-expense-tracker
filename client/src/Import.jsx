import { useState } from 'react';
import Papa from 'papaparse';
import { api } from './api.js';
import { formatMoney } from './money.js';
import { toTransactions } from './statement.js';

const FIELDS = ['date', 'note', 'amount', 'debit', 'credit'];

export default function Import({ onChange }) {
  const [file, setFile] = useState(null); // { header, rows }
  const [columns, setColumns] = useState({});
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState('');

  function read(e) {
    setPreview(null);
    setColumns({});
    setMessage('');
    if (!e.target.files[0]) return;
    Papa.parse(e.target.files[0], {
      skipEmptyLines: 'greedy',
      complete: ({ data }) => {
        // Banks often put account details above the real header row.
        const start = data.findIndex((r) => r.filter(Boolean).length >= 3);
        if (start < 0) return setMessage('No table found in this file.');
        setFile({ header: data[start], rows: data.slice(start + 1) });
      },
    });
  }

  async function run(action) {
    try {
      setMessage('');
      await action();
    } catch (err) {
      setMessage(err.message);
    }
  }

  const showPreview = () =>
    run(async () => {
      const rows = toTransactions(file.rows, columns);
      if (!rows.length) throw new Error('No valid rows. Check the chosen columns.');
      if (rows.length > 500) throw new Error('Import up to 500 rows at a time.');
      setPreview((await api.previewImport(rows)).rows);
    });

  const confirm = () =>
    run(async () => {
      const { imported } = await api.importRows(preview.map(({ status, billName, suggested, ...r }) => r));
      setPreview(null);
      setMessage(`Imported ${imported} transactions.`);
      onChange();
    });

  return (
    <details>
      <summary>Import bank statement (CSV)</summary>
      <input type="file" accept=".csv" onChange={read} />
      {file && (
        <form onSubmit={(e) => { e.preventDefault(); showPreview(); }}>
          {FIELDS.map((field) => (
            <label key={field}>
              {field}
              <select
                value={columns[field] ?? ''}
                onChange={(e) => {
                  setPreview(null);
                  setColumns({ ...columns, [field]: e.target.value === '' ? undefined : Number(e.target.value) });
                }}
              >
                <option value="">none</option>
                {file.header.map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}
              </select>
            </label>
          ))}
          <button>Preview</button>
        </form>
      )}
      {message && <p role="status">{message}</p>}
      {preview && (
        <>
          <ul>
            {preview.map((r, i) => (
              <li key={i}>
                <input
                  type="checkbox"
                  checked={r.selected}
                  disabled={r.status === 'imported'}
                  onChange={() => setPreview(preview.map((p, j) => (j === i ? { ...p, selected: !p.selected } : p)))}
                />
                <span>{r.date} · {r.note} · {r.category} {r.status !== 'new' && <em>({r.status})</em>}</span>
                {r.billName && (
                  <label>
                    <input type="checkbox" checked={Boolean(r.billId)} onChange={() => setPreview(preview.map((p, j) => (j === i ? { ...p, billId: p.billId ? undefined : p.suggested ?? r.billId, suggested: p.suggested ?? r.billId } : p)))} />
                    pays {r.billName}
                  </label>
                )}
                <strong>{r.type === 'income' ? '+' : '−'}{formatMoney(r.amountMinor)}</strong>
              </li>
            ))}
          </ul>
          <button onClick={confirm}>Import selected</button>
        </>
      )}
    </details>
  );
}
