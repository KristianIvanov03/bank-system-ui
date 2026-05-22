import { useEffect, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { getClients } from '../api/clientsApi';
import { getAllAccounts, getMyAccounts } from '../api/accountsApi';
import { getAllLoans, getMyLoans } from '../api/loansApi';
import { getMyProfile } from '../api/profileApi';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';
import Badge from '../components/Badge';

function StatCard({ title, value, icon, color }) {
  return (
    <div className={`flex items-center gap-4 rounded-xl bg-white p-6 shadow-sm border border-gray-200`}>
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { isAdminOrEmployee, isClient, username } = useAuth();

  const [stats, setStats] = useState({});
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (isAdminOrEmployee) {
          const [clientsRes, accountsRes, loansRes] = await Promise.all([
            getClients(),
            getAllAccounts(),
            getAllLoans(),
          ]);
          const loans = Array.isArray(loansRes.data) ? loansRes.data : [];
          setStats({
            clients: Array.isArray(clientsRes.data) ? clientsRes.data.length : 0,
            accounts: Array.isArray(accountsRes.data) ? accountsRes.data.length : 0,
            loans: loans.length,
            activeLoans: loans.filter((l) => l.status === 'ACTIVE').length,
          });
        } else if (isClient) {
          const [profileRes, accountsRes, loansRes] = await Promise.all([
            getMyProfile(),
            getMyAccounts(),
            getMyLoans(),
          ]);
          setProfile(profileRes.data);
          setStats({
            accounts: accountsRes.data?.length ?? 0,
            loans: loansRes.data?.length ?? 0,
            activeLoans: (Array.isArray(loansRes.data) ? loansRes.data : []).filter(
              (l) => l.status === 'ACTIVE'
            ).length,
          });
        }
      } catch (err) {
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isAdminOrEmployee, isClient]);

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {username}!
        </h1>
        <p className="mt-1 text-sm text-gray-500">Here&apos;s your overview for today.</p>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {isAdminOrEmployee && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Clients" value={stats.clients} color="bg-blue-50"
            icon={<svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
          />
          <StatCard title="Total Bank Accounts" value={stats.accounts} color="bg-green-50"
            icon={<svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>}
          />
          <StatCard title="Total Loans" value={stats.loans} color="bg-purple-50"
            icon={<svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          <StatCard title="Active Loans" value={stats.activeLoans} color="bg-orange-50"
            icon={<svg className="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
          />
        </div>
      )}

      {isClient && (
        <div className="space-y-6">
          {profile && (
            <Card title="My Profile">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-500">Full Name</p>
                  <p className="font-medium text-gray-800">
                    {profile.clientType === 'INDIVIDUAL'
                      ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || '—'
                      : profile.companyName || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="font-medium text-gray-800">{profile.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="font-medium text-gray-800">{profile.phone || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Client Type</p>
                  <Badge status={profile.clientType || 'CLIENT'}>{profile.clientType || '—'}</Badge>
                </div>
              </div>
            </Card>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="My Bank Accounts"
              value={stats.accounts}
              color="bg-blue-50"
              icon={
                <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              }
            />
            <StatCard
              title="My Loans"
              value={stats.loans}
              color="bg-purple-50"
              icon={
                <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
            <StatCard
              title="Active Loans"
              value={stats.activeLoans}
              color="bg-orange-50"
              icon={
                <svg className="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
