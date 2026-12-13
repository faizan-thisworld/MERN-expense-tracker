import { useState } from 'react';
import { api } from './api.js';
import { today } from './money.js';

export default function AuthForm({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      const { user } = await api.auth(mode, Object.fromEntries(new FormData(e.target)));
      onAuth(user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <h1>Expense Tracker</h1>
      <p>Know how much you can safely spend today.</p>
      <button onClick={() => api.demo(today()).then((d) => onAuth(d.user)).catch((err) => setError(err.message))}>
        Try the demo
      </button>
      <form onSubmit={submit}>
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password (8+ characters)" minLength={8} required />
        <button>{mode === 'login' ? 'Log in' : 'Sign up'}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
        {mode === 'login' ? 'Create an account' : 'I have an account'}
      </button>
    </main>
  );
}
