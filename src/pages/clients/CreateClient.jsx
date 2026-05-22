import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createClient } from '../../api/clientsApi';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Button from '../../components/Button';
import Alert from '../../components/Alert';

const initialIndividual = {
  clientType: 'INDIVIDUAL',
  firstName: '',
  lastName: '',
  egn: '',
  email: '',
  phone: '',
  address: '',
};

const initialCompany = {
  clientType: 'COMPANY',
  companyName: '',
  eik: '',
  representativeName: '',
  email: '',
  phone: '',
  address: '',
};

export default function CreateClient() {
  const navigate = useNavigate();
  const [clientType, setClientType] = useState('INDIVIDUAL');
  const [form, setForm] = useState(initialIndividual);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [createdClient, setCreatedClient] = useState(null);

  const handleTypeChange = (e) => {
    const type = e.target.value;
    setClientType(type);
    setForm(type === 'INDIVIDUAL' ? initialIndividual : initialCompany);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await createClient(form);
      setCreatedClient(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create client.');
    } finally {
      setLoading(false);
    }
  };

  if (createdClient) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/clients')} className="text-sm text-blue-600 hover:underline">
            ← Clients
          </button>
          <h1 className="text-xl font-bold text-gray-900">Client Created</h1>
        </div>
        <Card>
          <div className="space-y-4">
            <div className="rounded-lg bg-green-50 border border-green-200 p-4">
              <p className="text-sm font-semibold text-green-800">✓ Client created successfully!</p>
              <p className="mt-1 text-sm text-green-700">Save the login credentials below — the password will not be shown again.</p>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Email (username)</p>
                <p className="mt-1 font-mono text-sm bg-gray-100 rounded px-3 py-2 select-all">{createdClient.email}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Generated Password</p>
                <p className="mt-1 font-mono text-sm bg-yellow-50 border border-yellow-200 rounded px-3 py-2 select-all text-yellow-900 font-bold tracking-widest">{createdClient.generatedPassword}</p>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button onClick={() => navigate(`/clients/${createdClient.id}`)}>Go to Client</Button>
              <Button variant="outline" onClick={() => navigate('/clients/new')}>Add Another Client</Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/clients')} className="text-sm text-blue-600 hover:underline">
          ← Clients
        </button>
        <h1 className="text-xl font-bold text-gray-900">New Client</h1>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5 max-w-xl">
          <Alert type="error" message={error} onClose={() => setError('')} />

          <Select
            id="clientType"
            name="clientType"
            label="Client Type"
            value={clientType}
            onChange={handleTypeChange}
            options={[
              { value: 'INDIVIDUAL', label: 'Individual' },
              { value: 'COMPANY', label: 'Company' },
            ]}
          />

          {clientType === 'INDIVIDUAL' ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input id="firstName" name="firstName" label="First Name" value={form.firstName} onChange={handleChange} required />
                <Input id="lastName" name="lastName" label="Last Name" value={form.lastName} onChange={handleChange} required />
              </div>
              <Input id="email" name="email" type="email" label="Email" value={form.email} onChange={handleChange} required />
              <Input id="phone" name="phone" label="Phone" value={form.phone} onChange={handleChange} />
              <Input id="egn" name="egn" label="EGN (10 digits)" value={form.egn} onChange={handleChange} pattern="\d{10}" title="EGN must be exactly 10 digits" />
              <Input id="address" name="address" label="Address" value={form.address} onChange={handleChange} />
            </>
          ) : (
            <>
              <Input id="companyName" name="companyName" label="Company Name" value={form.companyName} onChange={handleChange} required />
              <Input id="eik" name="eik" label="EIK (9 or 13 digits)" value={form.eik} onChange={handleChange} required />
              <Input id="representativeName" name="representativeName" label="Representative Name" value={form.representativeName} onChange={handleChange} />
              <Input id="email" name="email" type="email" label="Email" value={form.email} onChange={handleChange} required />
              <Input id="phone" name="phone" label="Phone" value={form.phone} onChange={handleChange} />
              <Input id="address" name="address" label="Address" value={form.address} onChange={handleChange} />
            </>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating…' : 'Create Client'}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate('/clients')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
