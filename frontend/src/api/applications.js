import api from './axios';

export const applyForJob = (formData) =>
  api.post('/api/applications', formData, {
    headers: { 'Content-Type': undefined },
  });


export const getMyApplications = () => api.get('/api/applications/mine');
export const getJobApplications = (jobId) => api.get(`/api/applications/job/${jobId}`);
export const updateApplicationStage = (id, data) => api.patch(`/api/applications/${id}/stage`, data);
export const getApplicationById = (id) => api.get(`/api/applications/${id}`);
export const deleteApplication = (id) => api.delete(`/api/applications/${id}`);
