import api from './axios';

export const getPresignedUrl = (filename, contentType) =>
  api.post('/api/uploads/presign', { filename, contentType });
