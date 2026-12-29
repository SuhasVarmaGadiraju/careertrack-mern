import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extracts a user-friendly error message from an Axios error response.
 */
export const extractErrorMessage = (error) => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.';
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the CareerTrack API server.';
  }
  return error?.message || 'An unexpected error occurred.';
};

/**
 * Extracts field-level validation errors from a backend 400 response into a key-value map.
 */
export const extractFieldErrors = (error) => {
  const apiErrors = error?.response?.data?.errors;
  if (!Array.isArray(apiErrors)) return {};

  return apiErrors.reduce((acc, item) => {
    if (item?.field && item?.message) {
      acc[item.field] = item.message;
    }
    return acc;
  }, {});
};

export const isRequestCanceled = (error) =>
  axios.isCancel(error) ||
  error?.name === 'CanceledError' ||
  error?.name === 'AbortError' ||
  error?.code === 'ERR_CANCELED';

export default apiClient;
