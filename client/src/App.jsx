import { useEffect, useState } from 'react';
import { api } from './api.js';
import AuthForm from './AuthForm.jsx';
import Home from './Home.jsx';

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = still checking

  useEffect(() => {
    api.me().then((d) => setUser(d.user)).catch(() => setUser(null));
  }, []);

  if (user === undefined) return <main>Loading…</main>;
  if (!user) return <AuthForm onAuth={setUser} />;

  return (
    <main>
      <header>
        <span>{user.email.endsWith('@demo.local') ? 'Demo account' : user.email}</span>
        <button onClick={() => api.logout().then(() => setUser(null))}>Log out</button>
      </header>
      <Home />
    </main>
  );
}
