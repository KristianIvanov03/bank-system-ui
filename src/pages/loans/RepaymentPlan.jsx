import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getLoan, getRepaymentPlan, getMyLoan, getMyRepaymentPlan, markInstallmentPaid } from '../../api/loansApi';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Spinner from '../../components/Spinner';
import Alert from '../../components/Alert';
import { useAuth } from '../../auth/useAuth';

export default function RepaymentPlan() {
  const { loanId } = useParams();
  const navigate = useNavigate();
  const { isAdmin, isAdminOrEmployee, isClient } = useAuth();

  const [loan, setLoan] = useState(null);
  const [plan, setPlan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const loanCall = isClient ? getMyLoan(loanId) : getLoan(loanId);
      const planCall = isClient ? getMyRepaymentPlan(loanId) : getRepaymentPlan(loanId);
      const [loanRes, planRes] = await Promise.all([loanCall, planCall]);
      setLoan(loanRes.data);
      setPlan(Array.isArray(planRes.data) ? planRes.data : planRes.data?.installments ?? []);
    } catch {
      setError('Failed to load repayment plan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [loanId]);

  const handleMarkPaid = async (installmentId) => {
    try {
      await markInstallmentPaid(installmentId);
      setSuccess('Installment marked as paid.');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update installment.');
    }
  };

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-sm text-blue-600 hover:underline">
          ← Back
        </button>
        <h1 className="text-xl font-bold text-gray-900">Repayment Plan</h1>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      {loan && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <InfoCard label="Amount" value={`$${Number(loan.amount).toLocaleString()}`} />
          <InfoCard label="Term" value={`${loan.termMonths} months`} />
          <InfoCard label="Interest Rate" value={`${loan.annualInterestRate}%`} />
          <InfoCard label="Status" value={<Badge status={loan.status}>{loan.status}</Badge>} />
        </div>
      )}

      <Card title="Installments">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['#', 'Due Date', 'Total', 'Principal', 'Interest', 'Remaining', 'Status', isAdmin ? 'Action' : ''].filter(Boolean).map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {plan.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-gray-400">No installments found.</td>
                </tr>
              )}
              {plan.map((inst) => (
                <tr key={inst.id ?? inst.installmentNumber} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{inst.installmentNumber}</td>
                  <td className="px-4 py-3">{inst.dueDate ? new Date(inst.dueDate).toLocaleDateString() : '—'}</td>
                  <td className="px-4 py-3">{Number(inst.totalPayment ?? 0).toLocaleString()} EUR</td>
                  <td className="px-4 py-3">{Number(inst.principalPart ?? 0).toLocaleString()} EUR</td>
                  <td className="px-4 py-3">{Number(inst.interestPart ?? 0).toLocaleString()} EUR</td>
                  <td className="px-4 py-3">{Number(inst.remainingPrincipal ?? 0).toLocaleString()} EUR</td>
                  <td className="px-4 py-3">
                    <Badge status={inst.status ?? (inst.paid ? 'PAID' : 'UNPAID')}>
                      {inst.status ?? (inst.paid ? 'PAID' : 'UNPAID')}
                    </Badge>
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-3">
                      {inst.status !== 'PAID' && (
                        <Button size="sm" variant="success" onClick={() => handleMarkPaid(inst.id)}>
                          Mark Paid
                        </Button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-xl bg-white border border-gray-200 p-4 shadow-sm">
      <p className="text-xs text-gray-500">{label}</p>
      <div className="mt-1 font-semibold text-gray-800">{value}</div>
    </div>
  );
}
