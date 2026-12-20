import axios from 'axios';

// Configure per environment with VITE_API_URL (see .env.example).
export const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? 'https://neuro-nest-api.onrender.com' : 'http://localhost:5000');

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  withCredentials: true, // auth lives in an httpOnly cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

// Lets the store react to an expired/invalid session without a circular import.
let onUnauthorized = null;
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    // Wrong password on login/password change is a 400, so a 401 here means the session is gone.
    if (status === 401 && onUnauthorized && !url.includes('/api/users/login')) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

// Normalises any axios error into a human-readable message.
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  // No response means offline, a timeout or a sleeping server; axios' own wording is too technical to show.
  (error?.isAxiosError && !error.response
    ? "We can't reach Neuro Nest right now. Check your connection and try again."
    : fallback);

export default axiosInstance;
