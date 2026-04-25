import api from './axios';

export const getUsers = (params) => api.get('/api/users', { params });
export const updateUserRole = (id, role) => api.patch(`/api/users/${id}/role`, { role });
export const deleteUser = (id) => api.delete(`/api/users/${id}`);
export const getProfile = () => api.get('/api/users/profile');
export const updateProfile = (data) => api.put('/api/users/profile', data);
