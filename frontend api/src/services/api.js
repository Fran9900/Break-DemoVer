import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${BASE_URL}${url}`;
};

const api = axios.create({
  baseURL: BASE_URL,
});

// Interceptor: inyectar JWT en todas las requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('break_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor: manejar errores globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('break_token');
      localStorage.removeItem('break_user');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// ---- AUTH ----
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// ---- USERS ----
export const usersAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  follow: (id, targetUserId) => api.post(`/users/${id}/follow`, { targetUserId }),
  unfollow: (id, targetUserId) => api.delete(`/users/${id}/unfollow`, { data: { targetUserId } }),
  uploadAvatar: (id, formData) => api.post(`/users/${id}/avatar`, formData),
  requestEmailChange: (newEmail) => api.post('/users/request-email-change', { newEmail }),
  verifyEmailChange: (code, newEmail) => api.post('/users/verify-email-change', { code, newEmail }),
};

// ---- POSTS ----
export const postsAPI = {
  getAll: () => api.get('/posts'),
  getById: (id) => api.get(`/posts/${id}`),
  create: (data) => api.post('/posts', data),
  update: (id, data) => api.put(`/posts/${id}`, data),
  delete: (id) => api.delete(`/posts/${id}`),
  like: (id) => api.post(`/posts/${id}/like`),
  unlike: (id) => api.delete(`/posts/${id}/like`),
  addTag: (id, tagId) => api.post(`/posts/${id}/tags`, { tagId }),
  removeTag: (id, tagId) => api.delete(`/posts/${id}/tags/${tagId}`),
};

// ---- POST IMAGES ----
export const postImagesAPI = {
  upload: (formData) => api.post('/postimages', formData),
  delete: (id) => api.delete(`/postimages/${id}`),
};

// ---- COMMENTS ----
export const commentsAPI = {
  create: (data) => api.post('/comments', data),
  update: (id, content) => api.put(`/comments/${id}`, { content }),
  delete: (id) => api.delete(`/comments/${id}`),
};

// ---- TAGS ----
export const tagsAPI = {
  getAll: () => api.get('/tags'),
  create: (name) => api.post('/tags', { name }),
};

export default api;
