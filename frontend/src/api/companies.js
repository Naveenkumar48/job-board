import api from './axios';

export const getCompanies = () => api.get('/api/companies');
export const getCompanyById = (id) => api.get(`/api/companies/${id}`);
export const createCompany = (data) => api.post('/api/companies', data);
export const updateCompany = (id, data) => api.put(`/api/companies/${id}`, data);
