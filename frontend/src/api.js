import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || ''

export const api = axios.create({ baseURL: API_BASE })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('eir_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Unwraps either a raw payload or the standardized { code, message, data, timestamp } envelope.
export function unwrap(res) {
  const body = res.data
  if (body && typeof body === 'object' && 'data' in body && ('code' in body || 'message' in body)) {
    return body.data
  }
  return body
}

export function apiErrorMessage(err) {
  const body = err?.response?.data
  if (body) {
    if (typeof body === 'string') return body
    if (body.message) return body.message
    if (body.error) return body.error
    if (body.errors && typeof body.errors === 'object') {
      return Object.values(body.errors).join(', ')
    }
  }
  if (err?.response?.status === 401) return 'Session expired or invalid. Please sign in again.'
  if (err?.response?.status === 403) return 'You do not have permission to perform this action.'
  return err?.message || 'Something went wrong. Please try again.'
}

export const AuthAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  register: (payload) => api.post('/auth/register', payload)
}

export const UsersAPI = {
  list: () => api.get('/auth/users'),
  setRole: (id, role) => api.put(`/auth/users/${id}/role`, null, { params: { role } }),
  remove: (id) => api.delete(`/auth/users/${id}`)
}

export const IncidentAPI = {
  list: () => api.get('/incidents'),
  get: (id) => api.get(`/incidents/${id}`),
  create: (payload) => api.post('/incidents', payload),
  updateStatus: (id, status) => api.put(`/incidents/${id}/status`, null, { params: { status } }),
  byZone: (zone) => api.get(`/incidents/zone/${encodeURIComponent(zone)}`),
  remove: (id) => api.delete(`/incidents/${id}`)
}

export const ResourceAPI = {
  list: () => api.get('/resources'),
  available: (params) => api.get('/resources/available', { params }),
  create: (payload) => api.post('/resources', payload),
  allocate: (id, incidentId) => api.put(`/resources/${id}/allocate`, null, { params: { incidentId } }),
  release: (id) => api.put(`/resources/${id}/release`),
  remove: (id) => api.delete(`/resources/${id}`)
}

export const DispatchAPI = {
  list: () => api.get('/dispatch/missions'),
  get: (id) => api.get(`/dispatch/missions/${id}`),
  create: (payload) => api.post('/dispatch/create', payload),
  complete: (id) => api.put(`/dispatch/missions/${id}/complete`),
  remove: (id) => api.delete(`/dispatch/missions/${id}`)
}
