import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAllAccounts, getAccountsByClient, createAccount, closeAccount } from '../../api/accountsApi';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Spinner from '../../components/Spinner';
import Alert from '../../components/Alert';
import Input from '../../components/Input';
import { useAuth } from '../../auth/useAuth';

export default function AccountsList() {
  const { id: clientId } = useParams();
  const navigate = useNavigate();
  const { isAdminOrEmployee } = useAuth();

  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ initialBalance: '0' });
  const [formLoading, setFormLoading] = useState(false);

  const fetchAccounts = () => {
    setLoading(true);
    const call = clientId ? getAccountsByClient(clientId) : getAllAccounts();
    call
      .then((res) => setAccounts(Array.isArray(res.data) ? res.data : res.data?.content ?? []))
      .catch(() => setError('Failed to load accounts.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAccounts(); }, [clientId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!clientId) return;
    setFormLoading(true);
    setError('');
    try {
      await createAccount(clientId, form);
      setSuccess('Account created successfully.');
      setShowForm(false);
      fetchAccounts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create account.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleClose = async (accountId) => {
    if (!window.confirm('Close this account?')) return;
    try {
      await closeAccount(accountId);
      setSuccess('Account closed.');
      fetchAccounts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to close account.');
    }
  };

  const columns = [
    { key: 'iban', label: 'IBAN' },
    { key: 'balance', label: 'Balance', render: (v) => v != null ? `${Number(v).toLocaleString()} EUR` : '—' },
    { key: 'status', label: 'Status', render: (v) => <Badge status={v}>{v}</Badge> },
    { key: 'createdAt', label: 'Created', render: (v) => v ? new Date(v).toLocaleDateString() : '—' },
    ...(isAdminOrEmployee
      ? [{
          key: 'actions',
          label: '',
          render: (_, row) =>
            row.status === 'ACTIVE' ? (
              <Button size="sm" variant="danger" onClick={(e) => { e.stopPropagation(); handleClose(row.id); }}>
                Close
              </Button>
            ) : null,
        }]
      : []),
  ];

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        {clientId ? (
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(`/clients/${clientId}`)} className="text-sm text-blue-600 hover:underline">
              ← Client
            </button>
            <h1 className="text-xl font-bold text-gray-900">Client Bank Accounts</h1>
          </div>
        ) : (
          <h1 className="text-xl font-bold text-gray-900">All Bank Accounts</h1>
        )}
        {isAdminOrEmployee && clientId && (
          <Button onClick={() => setShowForm(!showForm)}>+ New Account</Button>
        )}
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      {showForm && (
        <Card title="Create Account">
          <form onSubmit={handleCreate} className="space-y-4 max-w-sm">
            <Input
              id="initialBalance"
              label="Initial Balance (EUR)"
              type="number"
              min="0"
              step="0.01"
              value={form.initialBalance}
              onChange={(e) => setForm({ ...form, initialBalance: e.target.value })}
              required
            />
            <div className="flex gap-3">
              <Button type="submit" disabled={formLoading}>{formLoading ? 'Creating…' : 'Create'}</Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <Table columns={columns} data={accounts} emptyMessage="No accounts found." />
      </Card>
    </div>
  );
}
