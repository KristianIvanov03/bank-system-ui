import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './useAuth';

export default function RoleProtectedRoute({ roles }) {
  const { role, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!roles.includes(role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
