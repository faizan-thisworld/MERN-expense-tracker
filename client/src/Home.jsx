import { useState } from 'react';
import Dashboard from './Dashboard.jsx';
import Import from './Import.jsx';
import Transactions from './Transactions.jsx';

export default function Home() {
  // Bumping this number tells both sections to reload.
  const [version, setVersion] = useState(0);
  const refresh = () => setVersion((v) => v + 1);

  return (
    <>
      <Dashboard version={version} onChange={refresh} />
      <Import onChange={refresh} />
      <h2>Transactions</h2>
      <Transactions version={version} onChange={refresh} />
    </>
  );
}
