async function request(path, method = 'GET', body) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.details?.[0]?.message || data.error || 'Request failed');
  return data;
}

export const api = {
  demo: (today) => request('/auth/demo', 'POST', { today }),
  previewImport: (rows) => request('/import/preview', 'POST', { rows }),
  importRows: (rows) => request('/import', 'POST', { rows }),
  dashboard: (today) => request(`/dashboard?today=${today}`),
  saveSettings: (settings) => request('/settings', 'PUT', settings),
  addBill: (bill) => request('/bills', 'POST', bill),
  payBill: (id, date) => request(`/bills/${id}/pay`, 'POST', { date }),
  removeBill: (id) => request(`/bills/${id}`, 'DELETE'),
  me: () => request('/auth/me'),
  auth: (mode, creds) => request(`/auth/${mode}`, 'POST', creds),
  logout: () => request('/auth/logout', 'POST'),
  list: (page) => request(`/transactions?page=${page}`),
  create: (tx) => request('/transactions', 'POST', tx),
  update: (id, tx) => request(`/transactions/${id}`, 'PATCH', tx),
  remove: (id) => request(`/transactions/${id}`, 'DELETE'),
};
