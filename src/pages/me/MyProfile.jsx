import { useEffect, useState } from 'react';
import { getMyProfile, updateMyProfile } from '../../api/profileApi';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Spinner from '../../components/Spinner';
import Alert from '../../components/Alert';
import Badge from '../../components/Badge';

export default function MyProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    getMyProfile()
      .then((res) => { setProfile(res.data); setForm(res.data); })
      .catch(() => setError('Failed to load profile.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await updateMyProfile({ phone: form.phone, address: form.address });
      setProfile(res.data);
      setSuccess('Profile updated successfully.');
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">My Profile</h1>
        {!editing && (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>Edit</Button>
        )}
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      <Card>
        {!editing ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {profile?.clientType === 'INDIVIDUAL' ? (
              <>
                <Field label="First Name" value={profile?.firstName} />
                <Field label="Last Name" value={profile?.lastName} />
                <Field label="EGN" value={profile?.egn} />
              </>
            ) : (
              <>
                <Field label="Company Name" value={profile?.companyName} />
                <Field label="EIK" value={profile?.eik} />
                <Field label="Representative" value={profile?.representativeName} />
              </>
            )}
            <Field label="Email" value={profile?.email} />
            <Field label="Phone" value={profile?.phone} />
            <Field label="Address" value={profile?.address} />
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Status</p>
              <div className="mt-1"><Badge status={profile?.status}>{profile?.status}</Badge></div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <Input id="phone" label="Phone" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input id="address" label="Address" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</Button>
              <Button type="button" variant="outline" onClick={() => { setEditing(false); setForm(profile); }}>Cancel</Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="mt-1 text-sm font-medium text-gray-800">{value || '—'}</p>
    </div>
  );
}
