import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000'

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
}, (error) => {
  return Promise.reject(error)
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('user_role')
      localStorage.removeItem('user_id')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export const api = {
  auth: {
    login: (data) => client.post('/auth/login', data),
    register: (data) => client.post('/auth/register', data),
    getCurrentUser: () => client.get('/users/me')
  },

  customers: {
    create: (data) => client.post('/customers', data),
    getOrders: (customerId) => client.get(`/customers/${customerId}/orders`)
  },

  zones: {
    create: (data) => client.post('/zones', data),
    list: () => client.get('/zones')
  },

  agents: {
    create: (data) => client.post('/agents/register', data),
    list: () => client.get('/agents'),
    getOrders: (agentId) => client.get(`/agents/${agentId}/orders`),
    updateAvailability: (agentId, data) => client.patch(`/agents/${agentId}/availability`, data)
  },

  orders: {
    create: (data) => client.post('/orders', data),
    list: () => client.get('/orders'),
    getById: (orderId) => client.get(`/orders/${orderId}`),
    getByZoneStatus: (zoneId, status) => client.get(`/orders/status/${zoneId}`, { params: { status } }),
    suggestAgent: (orderId) => client.get(`/orders/${orderId}/suggest-agent`),
    assign: (orderId, data) => client.post(`/orders/${orderId}/assign`, data),
    updateStatus: (orderId, data) => client.patch(`/orders/${orderId}/status`, data)
  },

  feedback: {
    submit: (orderId, data) => client.post('/feedback', data, { params: { order_id: orderId } }),
    getByOrder: (orderId) => client.get(`/orders/${orderId}/feedback`)
  },

  analytics: {
    summary: () => client.get('/analytics/summary'),
    zoneHeatmap: () => client.get('/analytics/zone-heatmap'),
    agentLeaderboard: () => client.get('/analytics/agent-leaderboard'),
    peakHours: () => client.get('/analytics/peak-hours')
  }
}

export const websocketURL = (orderId) => `ws://localhost:8000/ws/orders/${orderId}`

export default client
