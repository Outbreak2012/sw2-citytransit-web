import { apiClient } from '@/lib/axios'

export interface Usuario {
  usuarioId: number
  nombreCompleto: string
  email: string
  telefono?: string
  rol: string
  estado: string
  fechaCreacion: string
}

export interface CrearUsuarioRequest {
  nombreCompleto: string
  email: string
  telefono?: string
  password: string
  rol: string
}

export const usuarioService = {
  async listarUsuarios(): Promise<Usuario[]> {
    const response = await apiClient.get<Usuario[]>('/usuarios')
    return response.data
  },

  async obtenerUsuario(id: number): Promise<Usuario> {
    const response = await apiClient.get<Usuario>(`/usuarios/${id}`)
    return response.data
  },

  async crearUsuario(data: CrearUsuarioRequest): Promise<any> {
    const response = await apiClient.post('/auth/register', data)
    return response.data
  },

  async actualizarUsuario(id: number, data: Partial<Usuario>): Promise<Usuario> {
    const response = await apiClient.put<Usuario>(`/usuarios/${id}`, data)
    return response.data
  },

  async eliminarUsuario(id: number): Promise<void> {
    await apiClient.delete(`/usuarios/${id}`)
  },

  async cambiarEstado(id: number, estado: string): Promise<Usuario> {
    const response = await apiClient.patch<Usuario>(`/usuarios/${id}/estado`, { estado })
    return response.data
  }
}
