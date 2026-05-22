import { useEffect, useState } from 'react';
import { getMyAccounts } from '../../api/accountsApi';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Spinner from '../../components/Spinner';
import Alert from '../../components/Alert';
import EmptyState from '../../components/EmptyState';

export default function MyAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyAccounts()
      .then((res) => setAccounts(Array.isArray(res.data) ? res.data : res.data?.content ?? []))
      .catch(() => setError('Failed to load accounts.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">My Bank Accounts</h1>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {accounts.length === 0 ? (
        <Card>
          <EmptyState title="No accounts found" description="You don't have any bank accounts yet." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((acc) => (
            <div key={acc.id} className="rounded-xl bg-white border border-gray-200 p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">{acc.accountType}</span>
                <Badge status={acc.status}>{acc.status}</Badge>
              </div>
              <div>
                <p className="text-xs text-gray-400">IBAN</p>
                <p className="text-sm font-mono font-medium text-gray-800 break-all">{acc.iban}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Balance</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Number(acc.balance ?? 0).toLocaleString()} <span className="text-base font-normal text-gray-500">{acc.currency}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Opened</p>
                <p className="text-sm text-gray-600">{acc.createdAt ? new Date(acc.createdAt).toLocaleDateString() : '—'}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
