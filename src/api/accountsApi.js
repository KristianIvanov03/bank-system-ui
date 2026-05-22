import api from './axios';

export const getAllAccounts = () => api.get('/api/accounts');
export const getAccountsByClient = (clientId) => api.get(`/api/accounts/client/${clientId}`);
export const createAccount = (clientId, data) => api.post('/api/accounts', { clientId, ...data });
export const closeAccount = (id) => api.patch(`/api/accounts/${id}/close`);
export const getMyAccounts = () => api.get('/api/me/accounts');
