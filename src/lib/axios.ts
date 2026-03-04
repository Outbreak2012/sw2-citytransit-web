import axios from 'axios'
import { useAuthStore } from '@/store/authStore'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'
const ANALYTICS_API_URL = process.env.NEXT_PUBLIC_ANALYTICS_API_URL || 'http://localhost:8000'

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor para agregar el token
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor para manejar errores
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Cliente específico para el servicio de Analytics
export const analyticsClient = axios.create({
  baseURL: ANALYTICS_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor para agregar el token JWT al Analytics Service
analyticsClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor para manejar errores del Analytics Service
analyticsClient.interceptors.response.use(
  (response) => response,
  async (error) => {
<<<<<<< HEAD
    // No hacer logout automático por errores del Analytics Service
    // El servicio de ML es opcional y puede tener configuración JWT diferente
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.warn('Analytics Service: Error de autenticación - el servicio puede requerir configuración adicional')
      // NO hacer logout, solo loguear el error
=======
    // Si hay error de autenticación, redirigir al login
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.error('Analytics Service: Token JWT inválido o expirado')
      useAuthStore.getState().logout()
      window.location.href = '/login'
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
    }
    return Promise.reject(error)
  }
)
