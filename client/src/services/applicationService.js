import apiClient from './apiClient.js';

export const getApplications = async (params = {}, options = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== '')
  );
  const response = await apiClient.get('/applications', {
    params: cleanParams,
    signal: options.signal,
  });
  return response.data;
};

export const getApplicationById = async (id, options = {}) => {
  const response = await apiClient.get(`/applications/${id}`, {
    signal: options.signal,
  });
  return response.data;
};

export const createApplication = async (payload) => {
  const response = await apiClient.post('/applications', payload);
  return response.data;
};

export const updateApplication = async (id, payload) => {
  const response = await apiClient.patch(`/applications/${id}`, payload);
  return response.data;
};

export const deleteApplication = async (id) => {
  const response = await apiClient.delete(`/applications/${id}`);
  return response.data;
};
