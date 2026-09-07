/**
 * src/services/api.js
 * =====================
 * Centralised Axios API client.
 * All requests go through /api/ (proxied to Django by Vite).
 * Consistent error handling — every rejection has { message, status }.
 */

import axios from 'axios'

const rawBaseURL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? 'https://finova-backend-cvj3.onrender.com/api' : '/api')
const baseURL = rawBaseURL.endsWith('/') ? rawBaseURL.slice(0, -1) : rawBaseURL

const api = axios.create({
  baseURL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach token if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('finova_token')
    if (token) {
      config.headers.Authorization = `Token ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — normalise errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    let message = 'An unexpected error occurred.';
    if (error.response?.data) {
      const data = error.response.data;
      if (typeof data === 'string') {
        message = data;
      } else if (data.error) {
        message = data.error;
      } else if (data.detail) {
        message = data.detail;
      } else if (typeof data === 'object') {
        const values = Object.values(data).flat();
        if (values.length > 0) {
          message = values.join(' ');
        }
      }
    } else if (error.message) {
      message = error.message;
    }
    return Promise.reject({ message, status: error.response?.status ?? 0 });
  }
)

// ── Stock Endpoints ──────────────────────────────────────────

export const fetchQuote = (symbol) =>
  api.get(`/stock/${symbol}/`)

export const fetchHistory = (symbol, period = '30d') =>
  api.get(`/history/${symbol}/`, { params: { period } })

export const fetchNews = (symbol, company = '') =>
  api.get(`/news/${symbol}/`, { params: { company } })

export const runBacktest = (payload) =>
  api.post('/backtest/', payload)

export const analysePortfolio = (holdings) =>
  api.post('/portfolio/analyse/', { holdings })

export const fetchHistoryAnalysis = (symbol) =>
  api.get(`/analysis/history/${symbol}/`)

// ── User Data Endpoints ─────────────────────────────────────

export const fetchHoldings = () => api.get('/portfolio/holdings/')
export const addHolding = (symbol, quantity, avg_buy_price, purchase_date) => 
  api.post('/portfolio/holdings/', { symbol, quantity, avg_buy_price, purchase_date })
export const removeHolding = (symbol) => 
  api.delete('/portfolio/holdings/', { data: { symbol } })

export const fetchWatchlist = () => api.get('/watchlist/')
export const addWatchlistItem = (symbol) => api.post('/watchlist/', { symbol })
export const removeWatchlistItem = (symbol) => api.delete('/watchlist/', { data: { symbol } })

export const fetchProfile = () => api.get('/auth/profile/')
export const updateProfile = (data) => api.put('/auth/profile/', data)

export default api
