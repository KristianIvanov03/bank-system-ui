import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getClient } from '../../api/clientsApi';
import { getAccountsByClient } from '../../api/accountsApi';
import { getLoansByClient } from '../../api/loansApi';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Spinner from '../../components/Spinner';
import Alert from '../../components/Alert';
import Table from '../../components/Table';

export default function ClientDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [client, setClient] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [clientRes, accountsRes, loansRes] = await Promise.all([
          getClient(id),
          getAccountsByClient(id),
          getLoansByClient(id),
        ]);
        setClient(clientRes.data);
        setAccounts(Array.isArray(accountsRes.data) ? accountsRes.data : accountsRes.data?.content ?? []);
        setLoans(Array.isArray(loansRes.data) ? loansRes.data : loansRes.data?.content ?? []);
      } catch {
        setError('Failed to load client data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const accountColumns = [
    { key: 'iban', label: 'IBAN' },
    { key: 'balance', label: 'Balance', render: (v) => v != null ? `${Number(v).toLocaleString()} EUR` : '—' },
    { key: 'status', label: 'Status', render: (v) => <Badge status={v}>{v}</Badge> },
    { key: 'createdAt', label: 'Created', render: (v) => v ? new Date(v).toLocaleDateString() : '—' },
  ];

  const loanColumns = [
    { key: 'id', label: 'ID' },
    { key: 'amount', label: 'Amount', render: (v) => v != null ? `${Number(v).toLocaleString()} EUR` : '—' },
    { key: 'loanProductType', label: 'Type' },
    { key: 'termMonths', label: 'Term (mo)' },
    { key: 'status', label: 'Status', render: (v) => <Badge status={v}>{v}</Badge> },
  ];

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/clients')} className="text-sm text-blue-600 hover:underline">
          ← Clients
        </button>
        <h1 className="text-xl font-bold text-gray-900">Client Details</h1>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {client && (
        <Card title="Profile">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {client.clientType === 'INDIVIDUAL' ? (
              <>
                <Field label="First Name" value={client.firstName} />
                <Field label="Last Name" value={client.lastName} />
                <Field label="EGN" value={client.egn} />
              </>
            ) : (
              <>
                <Field label="Company Name" value={client.companyName} />
                <Field label="EIK" value={client.eik} />
                <Field label="Representative" value={client.representativeName} />
              </>
            )}
            <Field label="Email" value={client.email} />
            <Field label="Phone" value={client.phone} />
            <Field label="Address" value={client.address} />
            <div>
              <p className="text-xs text-gray-500">Client Type</p>
              <Badge variant="blue">{client.clientType}</Badge>
            </div>
          </div>
        </Card>
      )}

      <Card
        title="Bank Accounts"
        action={
          <Button size="sm" onClick={() => navigate(`/clients/${id}/accounts`)}>
            Manage Bank Accounts
          </Button>
        }
      >
        <Table columns={accountColumns} data={accounts} emptyMessage="No accounts." />
      </Card>

      <Card
        title="Loans"
        action={
          <Button size="sm" onClick={() => navigate(`/clients/${id}/loans`)}>
            Manage Loans
          </Button>
        }
      >
        <Table
          columns={loanColumns}
          data={loans}
          onRowClick={(row) => navigate(`/clients/${id}/loans`)}
          emptyMessage="No loans."
        />
      </Card>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-medium text-gray-800">{value || '—'}</p>
    </div>
  );
}
