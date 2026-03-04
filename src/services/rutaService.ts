import { apiClient } from '@/lib/axios'

export interface Ruta {
  rutaId: number
  codigoRuta: string
  nombre: string
  descripcion?: string
  paradasJson?: any
  horarios?: string
  frecuencia?: string
  precioBase: number
  activa: boolean
  fechaCreacion: string
}

export interface CrearRutaRequest {
  codigoRuta: string
  nombre: string
  descripcion?: string
  paradasJson?: any
  horarios?: string
  frecuencia?: string
  precioBase: number
  activa: boolean
}

export const rutaService = {
  async listarRutas(): Promise<Ruta[]> {
    const response = await apiClient.get<Ruta[]>('/rutas')
    return response.data
  },

  async obtenerRuta(id: number): Promise<Ruta> {
    const response = await apiClient.get<Ruta>(`/rutas/${id}`)
    return response.data
  },

  async buscarPorCodigo(codigo: string): Promise<Ruta> {
    const response = await apiClient.get<Ruta>(`/rutas/codigo/${codigo}`)
    return response.data
  },

  async crearRuta(data: CrearRutaRequest): Promise<Ruta> {
    const response = await apiClient.post<Ruta>('/rutas', data)
    return response.data
  },

  async actualizarRuta(id: number, data: Partial<Ruta>): Promise<Ruta> {
    const response = await apiClient.put<Ruta>(`/rutas/${id}`, data)
    return response.data
  },

  async eliminarRuta(id: number): Promise<void> {
    await apiClient.delete(`/rutas/${id}`)
  },

  async listarActivas(): Promise<Ruta[]> {
    const response = await apiClient.get<Ruta[]>('/rutas/activas')
    return response.data
  },

  async activarDesactivar(id: number, activa: boolean): Promise<Ruta> {
    const response = await apiClient.patch<Ruta>(`/rutas/${id}/activa`, { activa })
    return response.data
  }
}
