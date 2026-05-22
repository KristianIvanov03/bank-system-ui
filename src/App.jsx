import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import RoleProtectedRoute from './auth/RoleProtectedRoute';
import Layout from './components/Layout';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

import ClientsList from './pages/clients/ClientsList';
import CreateClient from './pages/clients/CreateClient';
import ClientDetails from './pages/clients/ClientDetails';
import AccountsList from './pages/accounts/AccountsList';
import AllAccounts from './pages/accounts/AllAccounts';
import LoansList from './pages/loans/LoansList';
import AllLoans from './pages/loans/AllLoans';
import RepaymentPlan from './pages/loans/RepaymentPlan';

import EmployeesList from './pages/employees/EmployeesList';
import MyProfile from './pages/me/MyProfile';
import MyAccounts from './pages/me/MyAccounts';
import MyLoans from './pages/me/MyLoans';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />

              <Route element={<RoleProtectedRoute roles={['ADMIN']} />}>
                <Route path="/employees" element={<EmployeesList />} />
              </Route>

              <Route element={<RoleProtectedRoute roles={['ADMIN', 'EMPLOYEE']} />}>
                <Route path="/clients" element={<ClientsList />} />
                <Route path="/clients/new" element={<CreateClient />} />
                <Route path="/clients/:id" element={<ClientDetails />} />
                <Route path="/clients/:id/accounts" element={<AccountsList />} />
                <Route path="/clients/:id/loans" element={<LoansList />} />
                <Route path="/accounts" element={<AllAccounts />} />
                <Route path="/loans" element={<AllLoans />} />
              </Route>

              <Route path="/loans/:loanId/repayment" element={<RepaymentPlan />} />

              <Route element={<RoleProtectedRoute roles={['CLIENT']} />}>
                <Route path="/me/profile" element={<MyProfile />} />
                <Route path="/me/accounts" element={<MyAccounts />} />
                <Route path="/me/loans" element={<MyLoans />} />
              </Route>
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
