import { apiClient } from '@/lib/axios'

export interface Tarjeta {
  tarjetaId: number
  numeroTarjeta: string
  saldo: number
  estado: string
  tipoTarjeta: string
  usuario?: {
    usuarioId: number
    nombre: string
    email: string
  }
}

export interface RecargarRequest {
  monto: number
}

export const tarjetaService = {
  async listarTarjetas(): Promise<Tarjeta[]> {
    const response = await apiClient.get<Tarjeta[]>('/tarjetas')
    return response.data
  },

  async obtenerTarjetasPorUsuario(usuarioId: number): Promise<Tarjeta[]> {
    const response = await apiClient.get<Tarjeta[]>(`/tarjetas/usuario/${usuarioId}`)
    return response.data
  },

  async obtenerTarjetaPorId(id: number): Promise<Tarjeta> {
    const response = await apiClient.get<Tarjeta>(`/tarjetas/${id}`)
    return response.data
  },

  async consultarSaldo(id: number): Promise<{ tarjetaId: number; saldo: number; estado: string }> {
    const response = await apiClient.get(`/tarjetas/${id}/saldo`)
    return response.data
  },

  async recargarSaldo(id: number, monto: number): Promise<any> {
    const response = await apiClient.post(`/tarjetas/${id}/recargar`, null, {
      params: { monto }
    })
    return response.data
  },

  async crearTarjeta(tarjeta: Partial<Tarjeta>): Promise<Tarjeta> {
    const response = await apiClient.post<Tarjeta>('/tarjetas', tarjeta)
    return response.data
  },

  async actualizarTarjeta(id: number, tarjeta: Partial<Tarjeta>): Promise<Tarjeta> {
    const response = await apiClient.put<Tarjeta>(`/tarjetas/${id}`, tarjeta)
    return response.data
  },

  async eliminarTarjeta(id: number): Promise<void> {
    await apiClient.delete(`/tarjetas/${id}`)
  }
}
