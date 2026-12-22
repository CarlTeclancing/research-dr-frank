import axios from 'axios';
import { normalizeBrand } from './brand';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const UPLOADS_BASE = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
  : '';
const LOCAL_HOST_PATTERN = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)$/;

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('corece_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => {
    res.data = normalizeBrand(res.data);
    return res;
  },
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('corece_token');
      localStorage.removeItem('corece_user');
      if (window.location.pathname.startsWith('/dashboard')) {
        window.location.href = '/dashboard/login';
      }
    }
    return Promise.reject(err);
  }
);

export const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('data:') || path.startsWith('blob:')) return path;
  if (!path.startsWith('http')) return `${UPLOADS_BASE}${path}`;

  try {
    const url = new URL(path);
    if (url.protocol === 'https:') return path;

    const isLocalHost = LOCAL_HOST_PATTERN.test(url.hostname);
    if (url.protocol === 'http:' && isLocalHost && url.pathname.startsWith('/uploads')) {
      return `${UPLOADS_BASE}${url.pathname}${url.search}${url.hash}`;
    }

    return path;
  } catch {
    return path;
  }
};

export default api;
