import { useEffect, useState } from 'react';
import { getEmployees, createEmployee, deleteEmployee } from '../../api/employeesApi';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import Badge from '../../components/Badge';

export default function EmployeesList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [formLoading, setFormLoading] = useState(false);

  const fetchEmployees = () => {
    setLoading(true);
    getEmployees()
      .then((res) => setEmployees(Array.isArray(res.data) ? res.data : []))
      .catch(() => setError('Failed to load employees.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchEmployees(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError('');
    try {
      await createEmployee(form);
      setSuccess(`Employee ${form.email} created successfully.`);
      setShowForm(false);
      setForm({ email: '', password: '' });
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create employee.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id, email) => {
    if (!window.confirm(`Delete employee ${email}?`)) return;
    try {
      await deleteEmployee(id);
      setSuccess('Employee deleted.');
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete employee.');
    }
  };

  const columns = [
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: (v) => <Badge status={v}>{v}</Badge> },
    { key: 'enabled', label: 'Status', render: (v) => <Badge status={v ? 'ACTIVE' : 'CLOSED'}>{v ? 'Active' : 'Disabled'}</Badge> },
    { key: 'createdAt', label: 'Created', render: (v) => v ? new Date(v).toLocaleDateString() : '—' },
    {
      key: 'actions', label: '',
      render: (_, row) => (
        <Button size="sm" variant="danger" onClick={(e) => { e.stopPropagation(); handleDelete(row.id, row.email); }}>
          Delete
        </Button>
      ),
    },
  ];

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Employees</h1>
        <Button onClick={() => setShowForm(!showForm)}>+ New Employee</Button>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      {showForm && (
        <Card title="New Employee">
          <form onSubmit={handleCreate} className="space-y-4 max-w-sm">
            <Input
              id="email"
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <Input
              id="password"
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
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
        <Table columns={columns} data={employees} emptyMessage="No employees found." />
      </Card>
    </div>
  );
}
