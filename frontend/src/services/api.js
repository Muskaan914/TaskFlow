import axios from 'axios';
import { toDateKey, toTimeKey } from '../utils/date';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true, // send the HttpOnly auth cookie
  headers: { 'Content-Type': 'application/json' },
});

// Normalise errors to { message, errors } so UI code has one shape to handle.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const data = err.response?.data;
    const normalised = new Error(data?.message || (err.response ? 'Request failed.' : 'Cannot reach the server. Is the backend running?'));
    normalised.status = err.response?.status;
    normalised.fieldErrors = data?.errors || {};
    if (err.response?.status === 401 && !err.config?.url?.startsWith('/auth/')) {
      window.dispatchEvent(new Event('taskflow:unauthorized'));
    }
    return Promise.reject(normalised);
  }
);

const now = () => ({ today: toDateKey(), time: toTimeKey() });

export const authApi = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const userApi = {
  updateProfile: (data) => api.put('/users/profile', data).then((r) => r.data),
  changePassword: (data) => api.patch('/users/change-password', data).then((r) => r.data),
};

export const taskApi = {
  list: (params = {}) => api.get('/tasks', { params: { ...now(), ...params } }).then((r) => r.data.tasks),
  stats: () =>
    api
      .get('/tasks/stats', { params: { ...now(), tzOffset: -new Date().getTimezoneOffset() } })
      .then((r) => r.data.stats),
  create: (data) => api.post('/tasks', data).then((r) => r.data.task),
  update: (id, data) => api.put(`/tasks/${id}`, data).then((r) => r.data.task),
  setComplete: (id, completed) => api.patch(`/tasks/${id}/complete`, { completed }).then((r) => r.data.task),
  remove: (id) => api.delete(`/tasks/${id}`).then((r) => r.data),
};

export default api;
