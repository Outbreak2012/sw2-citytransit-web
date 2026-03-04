import { apiClient } from '@/lib/axios'

export interface Vehiculo {
  vehiculoId: number
  placa: string
  tipoVehiculo: string
  modelo: string
  capacidad: number
  dispositivoGpsId?: string
  estadoOperativo: string
  fechaCreacion: string
}

export interface CrearVehiculoRequest {
  placa: string
  tipoVehiculo: string
  modelo: string
  capacidad: number
  dispositivoGpsId?: string
  estadoOperativo: string
}

export const vehiculoService = {
  async listarVehiculos(): Promise<Vehiculo[]> {
    const response = await apiClient.get<Vehiculo[]>('/vehiculos')
    return response.data
  },

  async obtenerVehiculo(id: number): Promise<Vehiculo> {
    const response = await apiClient.get<Vehiculo>(`/vehiculos/${id}`)
    return response.data
  },

  async buscarPorPlaca(placa: string): Promise<Vehiculo> {
    const response = await apiClient.get<Vehiculo>(`/vehiculos/placa/${placa}`)
    return response.data
  },

  async crearVehiculo(data: CrearVehiculoRequest): Promise<Vehiculo> {
    const response = await apiClient.post<Vehiculo>('/vehiculos', data)
    return response.data
  },

  async actualizarVehiculo(id: number, data: Partial<Vehiculo>): Promise<Vehiculo> {
    const response = await apiClient.put<Vehiculo>(`/vehiculos/${id}`, data)
    return response.data
  },

  async eliminarVehiculo(id: number): Promise<void> {
    await apiClient.delete(`/vehiculos/${id}`)
  },

  async listarPorTipo(tipo: string): Promise<Vehiculo[]> {
    const response = await apiClient.get<Vehiculo[]>(`/vehiculos/tipo/${tipo}`)
    return response.data
  }
}
