import { createContext, useState, useCallback, useEffect } from 'react';
import { login as loginApi, register as registerApi } from '../api/authApi';

export const AuthContext = createContext(null);

function isTokenExpired(token) {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

function clearStorage() {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('username');
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem('token');
    if (isTokenExpired(stored)) { clearStorage(); return null; }
    return stored;
  });
  const [role, setRole] = useState(() => isTokenExpired(localStorage.getItem('token')) ? null : localStorage.getItem('role'));
  const [username, setUsername] = useState(() => isTokenExpired(localStorage.getItem('token')) ? null : localStorage.getItem('username'));

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('username');
    setToken(null);
    setRole(null);
    setUsername(null);
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await loginApi(credentials);
    const { token: jwt, role: userRole, username, email } = res.data;
    const uname = username || email || '';
    localStorage.setItem('token', jwt);
    localStorage.setItem('role', userRole);
    localStorage.setItem('username', uname);
    setToken(jwt);
    setRole(userRole);
    setUsername(uname);
    return res.data;
  }, []);

  const register = useCallback(async (data) => {
    const res = await registerApi(data);
    return res.data;
  }, []);

  useEffect(() => {
    if (!token) return;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const msUntilExpiry = payload.exp * 1000 - Date.now();
      if (msUntilExpiry <= 0) { logout(); return; }
      const timer = setTimeout(() => logout(), msUntilExpiry);
      return () => clearTimeout(timer);
    } catch {
      logout();
    }
  }, [token, logout]);

  const isAuthenticated = !!token;
  const isAdmin = role === 'ADMIN';
  const isEmployee = role === 'EMPLOYEE';
  const isClient = role === 'CLIENT';
  const isAdminOrEmployee = isAdmin || isEmployee;

  return (
    <AuthContext.Provider
      value={{ token, role, username, login, register, logout, isAuthenticated, isAdmin, isEmployee, isClient, isAdminOrEmployee }}
    >
      {children}
    </AuthContext.Provider>
  );
}
