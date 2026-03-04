import { apiClient } from '@/lib/axios'

export interface Pasaje {
  pasajeId: number
  monto: number
  fechaHoraValidacion: string
  estado: string
  tarjeta?: {
    tarjetaId: number
    numeroTarjeta: string
  }
  ruta?: {
    rutaId: number
    nombre: string
    codigoRuta: string
  }
  vehiculo?: {
    vehiculoId: number
    placa: string
  }
}

export interface RegistrarPasajeRequest {
  tarjetaId: number
  rutaId: number
  vehiculoId: number
  ubicacionOrigen?: string
}

export const pasajeService = {
  async listarPasajesPorUsuario(usuarioId: number): Promise<Pasaje[]> {
    const response = await apiClient.get<Pasaje[]>(`/pasajes/usuario/${usuarioId}`)
    return response.data
  },

  async listarPasajesPorTarjeta(tarjetaId: number): Promise<Pasaje[]> {
    const response = await apiClient.get<Pasaje[]>(`/pasajes/tarjeta/${tarjetaId}`)
    return response.data
  },

  async registrarPasaje(data: RegistrarPasajeRequest): Promise<Pasaje> {
    const response = await apiClient.post<Pasaje>('/pasajes/registrar', data)
    return response.data
  },

  async calcularTotalGastado(tarjetaId: number): Promise<number> {
    const response = await apiClient.get<number>(`/pasajes/tarjeta/${tarjetaId}/total`)
    return response.data
  }
}
