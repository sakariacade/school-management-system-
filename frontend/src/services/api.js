import axios from 'axios';
import { handleLocalApi } from './localBrowserStore';

const isStaticHosting =
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

if (isStaticHosting) {
  api.defaults.adapter = async (config) => {
    const res = await handleLocalApi(config);
    if (res.status >= 400) {
      const err = new Error(res.data?.message || 'Request failed');
      err.response = { status: res.status, data: res.data, config };
      err.config = config;
      throw err;
    }
    return {
      data: res.data,
      status: res.status,
      statusText: 'OK',
      headers: {},
      config,
    };
  };
}

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.hash.includes('/login')) {
        window.location.hash = '#/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
