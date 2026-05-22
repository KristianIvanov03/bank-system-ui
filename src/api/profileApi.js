import api from './axios';

export const getMyProfile = () => api.get('/api/me/profile');
export const updateMyProfile = (data) => api.put('/api/me/profile', data);
