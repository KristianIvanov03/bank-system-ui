import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyLoans } from '../../api/loansApi';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Spinner from '../../components/Spinner';
import Alert from '../../components/Alert';
import EmptyState from '../../components/EmptyState';

export default function MyLoans() {
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyLoans()
      .then((res) => setLoans(Array.isArray(res.data) ? res.data : res.data?.content ?? []))
      .catch(() => setError('Failed to load loans.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">My Loans</h1>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {loans.length === 0 ? (
        <Card>
          <EmptyState title="No loans found" description="You don't have any active loans." />
        </Card>
      ) : (
        <div className="space-y-3">
          {loans.map((loan) => (
            <div key={loan.id} className="rounded-xl bg-white border border-gray-200 p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-4">
                  <Field label="Amount" value={`$${Number(loan.amount ?? 0).toLocaleString()}`} />
                  <Field label="Type" value={loan.loanProductType} />
                  <Field label="Term" value={`${loan.termMonths} months`} />
                  <Field label="Interest" value={`${loan.annualInterestRate}%`} />
                </div>
                <div className="flex items-center gap-3">
                  <Badge status={loan.status}>{loan.status}</Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(`/loans/${loan.id}/repayment`)}
                  >
                    Repayment Plan
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-semibold text-gray-800">{value || '—'}</p>
    </div>
  );
}
