import apiClient from './apiClient.js';

export const getDashboardStats = async (options = {}) => {
  const response = await apiClient.get('/dashboard/stats', {
    signal: options.signal,
  });
  return response.data;
};
