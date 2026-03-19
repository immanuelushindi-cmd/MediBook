/**
 * MediBook API Service
 * Connects the React frontend to the Django REST backend.
 * Replace the mock data in main.tsx with these calls.
 *
 * Usage:
 *   import api from './api'
 *   const doctors = await api.doctors.list()
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const WS_URL   = import.meta.env.VITE_WS_URL  || 'ws://localhost:8000'

// ── Token helpers ─────────────────────────────────────────────────────────────
const getToken  = () => localStorage.getItem('access_token')
const getRefresh = () => localStorage.getItem('refresh_token')

const saveTokens = (access: string, refresh: string) => {
  localStorage.setItem('access_token', access)
  localStorage.setItem('refresh_token', refresh)
}

const clearTokens = () => {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}

// ── Base fetch with JWT + auto-refresh ───────────────────────────────────────
async function apiFetch(endpoint: string, options: RequestInit = {}): Promise<any> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  }

  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  let response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers })

  // Auto-refresh if 401
  if (response.status === 401) {
    const refresh = getRefresh()
    if (refresh) {
      const refreshRes = await fetch(`${BASE_URL}/api/auth/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      })
      if (refreshRes.ok) {
        const data = await refreshRes.json()
        saveTokens(data.access, refresh)
        headers['Authorization'] = `Bearer ${data.access}`
        response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers })
      } else {
        clearTokens()
        window.location.href = '/login'
      }
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(JSON.stringify(error))
  }

  // Handle 204 No Content
  if (response.status === 204) return null
  return response.json()
}

// ── Auth API ──────────────────────────────────────────────────────────────────
const auth = {
  async login(email: string, password: string, role: string) {
    const data = await apiFetch('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    saveTokens(data.access, data.refresh)
    return data.user
  },

  async register(name: string, email: string, password: string) {
    const [first_name, ...rest] = name.split(' ')
    const last_name = rest.join(' ') || '.'
    const data = await apiFetch('/api/auth/register/', {
      method: 'POST',
      body: JSON.stringify({ email, password, password2: password, first_name, last_name, role: 'patient' }),
    })
    saveTokens(data.access, data.refresh)
    return data.user
  },

  async logout() {
    const refresh = getRefresh()
    if (refresh) {
      await apiFetch('/api/auth/logout/', {
        method: 'POST',
        body: JSON.stringify({ refresh }),
      }).catch(() => {})
    }
    clearTokens()
  },

  async getProfile() {
    return apiFetch('/api/auth/profile/')
  },
}

// ── Doctors API ───────────────────────────────────────────────────────────────
const doctors = {
  async list(params: { search?: string; specialty?: string; department?: string } = {}) {
    const qs = new URLSearchParams(params as Record<string, string>).toString()
    return apiFetch(`/api/doctors/?${qs}`)
  },

  async get(id: number) {
    return apiFetch(`/api/doctors/${id}/`)
  },

  async getSlots(id: number, date: string) {
    return apiFetch(`/api/doctors/${id}/slots/?date=${date}`)
  },

  async getDepartments() {
    return apiFetch('/api/doctors/departments/')
  },

  async getReviews(id: number) {
    return apiFetch(`/api/doctors/${id}/reviews/`)
  },
}

// ── Appointments API ──────────────────────────────────────────────────────────
const appointments = {
  async list() {
    return apiFetch('/api/appointments/')
  },

  async create(data: { doctor: number; appointment_date: string; appointment_time: string; symptoms?: string }) {
    return apiFetch('/api/appointments/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async cancel(id: number) {
    return apiFetch(`/api/appointments/${id}/cancel/`, { method: 'POST' })
  },

  async stats() {
    return apiFetch('/api/appointments/stats/')
  },
}

// ── Records API ───────────────────────────────────────────────────────────────
const records = {
  async list() {
    return apiFetch('/api/records/')
  },

  async get(id: number) {
    return apiFetch(`/api/records/${id}/`)
  },

  downloadUrl(id: number): string {
    return `${BASE_URL}/api/records/${id}/download/?token=${getToken()}`
  },
}

// ── Analytics API ─────────────────────────────────────────────────────────────
const analytics = {
  async dashboardStats() {
    return apiFetch('/api/analytics/dashboard/')
  },
}

// ── Payments API ──────────────────────────────────────────────────────────────
const payments = {
  async createCheckoutSession(appointmentId: number) {
    return apiFetch('/api/payments/create-session/', {
      method: 'POST',
      body: JSON.stringify({ appointment_id: appointmentId }),
    })
  },

  async getStatus(appointmentId: number) {
    return apiFetch(`/api/payments/status/${appointmentId}/`)
  },
}

// ── WebSocket helpers ─────────────────────────────────────────────────────────
const websockets = {
  /**
   * Connect to live analytics stream.
   * Usage: const ws = websockets.analytics(data => console.log(data))
   */
  analytics(onMessage: (data: any) => void): WebSocket {
    const token = getToken()
    const ws = new WebSocket(`${WS_URL}/ws/analytics/?token=${token}`)
    ws.onmessage = (e) => onMessage(JSON.parse(e.data))
    ws.onerror   = (e) => console.error('Analytics WS error:', e)
    return ws
  },

  /**
   * Connect to real-time appointment updates.
   * Usage: const ws = websockets.appointments(data => console.log(data))
   */
  appointments(onMessage: (data: any) => void): WebSocket {
    const token = getToken()
    const ws = new WebSocket(`${WS_URL}/ws/appointments/?token=${token}`)
    ws.onmessage = (e) => onMessage(JSON.parse(e.data))
    ws.onerror   = (e) => console.error('Appointments WS error:', e)
    return ws
  },
}

const api = { auth, doctors, appointments, records, analytics, payments, websockets }
export default api
