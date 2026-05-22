import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getClients } from '../../api/clientsApi';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Button from '../../components/Button';
import Spinner from '../../components/Spinner';
import Alert from '../../components/Alert';
import Badge from '../../components/Badge';

export default function ClientsList() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getClients()
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.content ?? [];
        setClients(data);
      })
      .catch(() => setError('Failed to load clients.'))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'id', label: 'ID' },
    {
      key: 'firstName',
      label: 'Name',
      render: (val, row) =>
        row.clientType === 'COMPANY'
          ? (row.companyName || '—')
          : `${row.firstName ?? ''} ${row.lastName ?? ''}`.trim() || '—',
    },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'clientType',
      label: 'Type',
      render: (val) => val ? <Badge variant="blue">{val}</Badge> : '—',
    },
  ];

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Clients</h1>
        <Button onClick={() => navigate('/clients/new')}>+ New Client</Button>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      <Card>
        <Table
          columns={columns}
          data={clients}
          onRowClick={(row) => navigate(`/clients/${row.id}`)}
          emptyMessage="No clients found."
        />
      </Card>
    </div>
  );
}
