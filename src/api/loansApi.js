import api from './axios';

export const getAllLoans = () => api.get('/api/loans');
export const getLoansByClient = (clientId) => api.get(`/api/loans/client/${clientId}`);
export const getLoan = (id) => api.get(`/api/loans/${id}`);
export const createLoan = (clientId, data) => api.post('/api/loans', { clientId, ...data });
export const getRepaymentPlan = (loanId) => api.get(`/api/loans/${loanId}/repayment-plan`);
export const markInstallmentPaid = (installmentId) => api.patch(`/api/installments/${installmentId}/pay`);
export const getMyLoans = () => api.get('/api/me/loans');
export const getMyLoan = (loanId) => api.get(`/api/me/loans/${loanId}`);
export const getMyRepaymentPlan = (loanId) => api.get(`/api/me/loans/${loanId}/repayment-plan`);
export const getLoanProducts = () => api.get('/api/loan-products');
