import { apiClient } from '@/lib/axios' 

const USE_MOCK_AUTH = process.env.NEXT_PUBLIC_USE_MOCK_AUTH === 'true'

// Usuarios de prueba para desarrollo
const MOCK_USERS = [
  {
    email: 'admin@citytransit.com',
    password: 'admin123',
    user: {
      usuarioId: 1,
      nombreCompleto: 'Admin Principal',
      email: 'admin@citytransit.com',
      rol: 'ADMIN'
    }
  },
  {
    email: 'operador@citytransit.com',
    password: 'operador123',
    user: {
      usuarioId: 2,
      nombreCompleto: 'Operador de Sistema',
      email: 'operador@citytransit.com',
      rol: 'OPERADOR'
    }
  },
  {
    email: 'demo@citytransit.com',
    password: 'demo123',
    user: {
      usuarioId: 3,
      nombreCompleto: 'Usuario Demo',
      email: 'demo@citytransit.com',
      rol: 'ADMIN'
    }
  }
]
 
interface LoginRequest { 
  email: string 
  password: string 
} 
 
interface RegisterRequest { 
  email: string 
  password: string 
  nombreCompleto: string 
  telefono?: string 
  rol?: string 
  idiomaPreferido?: string 
} 
 
interface AuthResponse { 
  accessToken: string 
  refreshToken: string 
  user: { 
    usuarioId: number 
    nombreCompleto: string 
    email: string 
    rol: string 
  } 
} 
 
export const authService = { 
  async login(data: LoginRequest): Promise<AuthResponse> {
    // Modo Mock para desarrollo sin backend
    if (USE_MOCK_AUTH) {
      // Simular delay de red
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const mockUser = MOCK_USERS.find(
        u => u.email === data.email && u.password === data.password
      )
      
      if (!mockUser) {
        throw new Error('Credenciales inválidas')
      }
      
      return {
        accessToken: 'mock-jwt-token-' + Date.now(),
        refreshToken: 'mock-refresh-token-' + Date.now(),
        user: mockUser.user
      }
    }
    
    // Modo real con backend
    const response = await apiClient.post<AuthResponse>('/auth/login', data) 
    return response.data 
  }, 
 
  async register(data: RegisterRequest): Promise<void> {
    if (USE_MOCK_AUTH) {
      // Simular delay de red
      await new Promise(resolve => setTimeout(resolve, 500))
      console.log('Mock register:', data)
      return
    }
    
    await apiClient.post('/auth/register', data) 
  } 
}
