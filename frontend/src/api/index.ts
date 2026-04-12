import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// ─── Request Interceptor: Attach JWT ──────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// ─── Response Interceptor: Handle Errors ──────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

// ─── API Service Functions ────────────────────────────────────────────────────

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updatePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/auth/password', data),
}

export const emotionApi = {
  detect: (data: { image: string; sessionId?: string }) =>
    api.post('/emotion/detect', data),
  history: (params?: { limit?: number; sessionId?: string }) =>
    api.get('/emotion/history', { params }),
  stats: (params?: { days?: number }) =>
    api.get('/emotion/stats', { params }),
}

export const learningApi = {
  startSession: (data: { subject: string; topic?: string; difficultyLevel?: string }) =>
    api.post('/learning/sessions', data),
  getActiveSession: () => api.get('/learning/sessions/active'),
  endSession: (id: string, data?: { completionPercentage?: number }) =>
    api.put(`/learning/sessions/${id}/end`, data),
  getSessions: (params?: { limit?: number; page?: number }) =>
    api.get('/learning/sessions', { params }),
  getSession: (id: string) => api.get(`/learning/sessions/${id}`),
  getStats: () => api.get('/learning/stats'),
}

export const adminApi = {
  getUsers: (params?: { page?: number; limit?: number; role?: string; search?: string }) =>
    api.get('/admin/users', { params }),
  toggleUserActive: (id: string) => api.patch(`/admin/users/${id}/toggle-active`),
  getAnalytics: (params?: { days?: number }) => api.get('/admin/analytics', { params }),
  getLiveEmotions: () => api.get('/admin/live-emotions'),
}
