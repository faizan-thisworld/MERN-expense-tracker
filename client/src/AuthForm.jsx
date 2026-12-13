import { useState } from 'react';
import { api } from './api.js';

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
