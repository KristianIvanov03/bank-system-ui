import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAllLoans, getLoansByClient, createLoan, getLoanProducts } from '../../api/loansApi';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Spinner from '../../components/Spinner';
import Alert from '../../components/Alert';
import Input from '../../components/Input';
import Select from '../../components/Select';
import { useAuth } from '../../auth/useAuth';

export default function LoansList() {
  const { id: clientId } = useParams();
  const navigate = useNavigate();
  const { isAdminOrEmployee } = useAuth();

  const [loans, setLoans] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ loanProductId: '', amount: '', termMonths: '' });
  const [formLoading, setFormLoading] = useState(false);

  const fetchLoans = () => {
    setLoading(true);
    const call = clientId ? getLoansByClient(clientId) : getAllLoans();
    call
      .then((res) => setLoans(Array.isArray(res.data) ? res.data : res.data?.content ?? []))
      .catch(() => setError('Failed to load loans.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLoans();
    if (isAdminOrEmployee && clientId) {
      getLoanProducts()
        .then((res) => {
          const data = Array.isArray(res.data) ? res.data : [];
          setProducts(data.map((p) => ({ value: String(p.id), label: `${p.type} (${p.interestRate}%)` })));
        })
        .catch(() => {});
    }
  }, [clientId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError('');
    try {
      await createLoan(clientId, form);
      setSuccess('Loan created successfully.');
      setShowForm(false);
      fetchLoans();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create loan.');
    } finally {
      setFormLoading(false);
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'amount', label: 'Amount', render: (v) => v != null ? `${Number(v).toLocaleString()} EUR` : '—' },
    { key: 'loanProductType', label: 'Type' },
    { key: 'termMonths', label: 'Term (mo)' },
    { key: 'annualInterestRate', label: 'Interest', render: (v) => v != null ? `${v}%` : '—' },
    { key: 'status', label: 'Status', render: (v) => <Badge status={v}>{v}</Badge> },
    {
      key: 'plan',
      label: '',
      render: (_, row) => (
        <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); navigate(`/loans/${row.id}/repayment`); }}>
          Repayment Plan
        </Button>
      ),
    },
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
            <h1 className="text-xl font-bold text-gray-900">Client Loans</h1>
          </div>
        ) : (
          <h1 className="text-xl font-bold text-gray-900">All Loans</h1>
        )}
        {isAdminOrEmployee && clientId && (
          <Button onClick={() => setShowForm(!showForm)}>+ New Loan</Button>
        )}
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      {showForm && (
        <Card title="Create Loan">
          <form onSubmit={handleCreate} className="space-y-4 max-w-sm">
            <Select
              id="loanProductId"
              label="Loan Product"
              value={form.loanProductId}
              onChange={(e) => setForm({ ...form, loanProductId: e.target.value })}
              placeholder="Select a product"
              options={products.length > 0 ? products : [
                { value: '1', label: 'Consumer Loan' },
                { value: '2', label: 'Mortgage' },
              ]}
              required
            />
            <Input
              id="amount"
              label="Amount"
              type="number"
              min="1"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
            <Input
              id="termMonths"
              label="Term (months)"
              type="number"
              min="1"
              value={form.termMonths}
              onChange={(e) => setForm({ ...form, termMonths: e.target.value })}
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
        <Table columns={columns} data={loans} emptyMessage="No loans found." />
      </Card>
    </div>
  );
}
