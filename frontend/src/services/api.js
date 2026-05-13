import axios from 'axios'
import { API_URL } from '../utils/constants'
import { useAuthStore } from '../store/authStore'

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ── Auth ───────────────────────────────────────
export const authAPI = {
  login: (username, password) =>
    api.post('/api/v1/auth/login', { username, password }),
  getMe: () => api.get('/api/v1/auth/me'),
  register: (data) => api.post('/api/v1/auth/register', data),
}

// ── System ─────────────────────────────────────
export const systemAPI = {
  getStats: () => api.get('/api/v1/system/stats'),
  getProcesses: (limit = 20) => api.get(`/api/v1/system/processes?limit=${limit}`),
  killProcess: (pid) => api.delete(`/api/v1/system/processes/${pid}`),
  screenshot: () => api.get('/api/v1/system/screenshot'),
  power: (action) => api.post(`/api/v1/system/power/${action}`),
  weather: (city) => api.get(`/api/v1/system/weather${city ? `?city=${city}` : ''}`),
}

// ── AI ─────────────────────────────────────────
export const aiAPI = {
  greet: (voiceId) => api.get('/api/v1/ai/greet', { params: voiceId ? { voice_id: voiceId } : {} }),
  chat: (message, sessionId, provider, model) =>
    api.post('/api/v1/ai/chat', { message, session_id: sessionId, provider, model }),
  getSessions: () => api.get('/api/v1/ai/sessions'),
  getHistory: (sessionId) => api.get(`/api/v1/ai/sessions/${sessionId}/history`),
  clearSession: (sessionId) => api.delete(`/api/v1/ai/sessions/${sessionId}`),
  getModels: () => api.get('/api/v1/ai/models'),
  transcribe: (formData) =>
    api.post('/api/v1/ai/voice/transcribe', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  synthesize: (text, voiceId) =>
    api.post('/api/v1/ai/voice/synthesize', { text, voice_id: voiceId }, {
      responseType: 'arraybuffer',
    }),
}

// ── Commands ───────────────────────────────────
export const commandAPI = {
  execute: (commandType, command, args = {}) =>
    api.post('/api/v1/commands/execute', { command_type: commandType, command, args }),
  getHistory: (limit = 50) => api.get(`/api/v1/commands/history?limit=${limit}`),
  getApps: () => api.get('/api/v1/commands/apps'),
  media: (action) => api.post(`/api/v1/commands/media/${action}`),
  setVolume: (level) => api.post('/api/v1/commands/volume', { level }),
  open: (type, target, path) => api.post('/api/v1/commands/open', { type, target, path }),
  shell: (command) => api.post('/api/v1/commands/shell', { command }),
}

// ── Files ──────────────────────────────────────
export const filesAPI = {
  browse: (path) => api.get(`/api/v1/files/browse${path ? `?path=${encodeURIComponent(path)}` : ''}`),
  upload: (file, destination) => {
    const formData = new FormData()
    formData.append('file', file)
    if (destination) formData.append('destination', destination)
    return api.post('/api/v1/files/upload', formData)
  },
  download: (path) => api.get(`/api/v1/files/download?path=${encodeURIComponent(path)}`, { responseType: 'blob' }),
  delete: (path) => api.delete(`/api/v1/files/?path=${encodeURIComponent(path)}`),
  copy: (source, destination) => api.post('/api/v1/files/copy', { source, destination }),
  move: (source, destination) => api.post('/api/v1/files/move', { source, destination }),
}

// ── Automation ─────────────────────────────────
export const automationAPI = {
  list: () => api.get('/api/v1/automations/'),
  create: (data) => api.post('/api/v1/automations/', data),
  run: (id) => api.post(`/api/v1/automations/${id}/run`),
  toggle: (id, isActive) => api.patch(`/api/v1/automations/${id}/toggle`, { is_active: isActive }),
  delete: (id) => api.delete(`/api/v1/automations/${id}`),
}

export default api
