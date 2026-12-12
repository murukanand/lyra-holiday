import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Separate token storage keys so Admin and User sessions stay cleanly isolated
export const USER_TOKEN_KEY = 'lyra_user_token';
export const ADMIN_TOKEN_KEY = 'lyra_admin_token';

api.interceptors.request.use((config) => {
  const isAdminEndpoint =
    config.url?.startsWith('/admin') || config.url?.includes('/auth/admin');
  const token = isAdminEndpoint
    ? localStorage.getItem(ADMIN_TOKEN_KEY)
    : localStorage.getItem(USER_TOKEN_KEY) || localStorage.getItem(ADMIN_TOKEN_KEY);

  // If explicitly hitting user-only endpoints, strictly prefer user token
  const isUserOnlyEndpoint =
    config.url?.startsWith('/bookings') ||
    config.url?.startsWith('/payments') ||
    config.url?.startsWith('/users');

  const resolvedToken = isAdminEndpoint
    ? localStorage.getItem(ADMIN_TOKEN_KEY)
    : isUserOnlyEndpoint
    ? localStorage.getItem(USER_TOKEN_KEY)
    : token;

  if (resolvedToken) {
    config.headers.Authorization = `Bearer ${resolvedToken}`;
  }
  return config;
});

export const resolveImageUrl = (path) => {
  if (!path) return '/uploads/seed/hero-maldives.jpg';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const backendOrigin = import.meta.env.VITE_BACKEND_ORIGIN || '';
  return `${backendOrigin}${path.startsWith('/') ? path : `/${path}`}`;
};

export default api;
