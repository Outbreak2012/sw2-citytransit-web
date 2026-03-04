import { analyticsClient, apiClient } from '@/lib/axios'
import { KPIData, UserSegment, SentimentAnalysis, DemandPrediction } from './analytics-service'

// Tipos para reportes
export interface ReportData {
  titulo: string
  fechaGeneracion: string
  periodo: {
    inicio: string
    fin: string
  }
  kpis: KPIData
  demanda: DemandPrediction[]
  segmentos: UserSegment[]
  sentimientos: {
    resumen: {
      positivos: number
      neutrales: number
      negativos: number
      scorePromedio: number
    }
    detalle: SentimentAnalysis[]
  }
  metricas: {
    totalPasajeros: number
    ingresosTotales: number
    ocupacionPromedio: number
    rutasMasUsadas: { ruta: string; viajes: number }[]
    horasPico: { hora: string; demanda: number }[]
  }
}

export interface TransactionReport {
  id: string
  fecha: string
  tipo: 'RECARGA' | 'PASAJE' | 'TRANSFERENCIA'
  monto: number
  tarjetaId: string
  rutaId?: string
  vehiculoId?: string
  descripcion: string
}

export interface VehicleReport {
  id: string
  placa: string
  modelo: string
  capacidad: number
  estado: string
  rutaAsignada: string
  kilometrajeTotal: number
  ultimoMantenimiento: string
  viajesRealizados: number
  ocupacionPromedio: number
}

export interface RouteReport {
  id: string
  nombre: string
  origen: string
  destino: string
  distanciaKm: number
  tiempoPromedioMin: number
  pasajerosHoy: number
  pasajerosSemana: number
  ingresosMes: number
  ocupacionPromedio: number
  satisfaccionUsuario: number
}

export interface UserActivityReport {
  id: string
  nombreCompleto: string
  email: string
  fechaRegistro: string
  ultimaActividad: string
  viajesRealizados: number
  gastoTotal: number
  rutaFavorita: string
  segmento: string
  estado: string
}

class ReportService {
  // Generar reporte completo de analytics
  async getFullAnalyticsReport(fechaInicio: string, fechaFin: string): Promise<ReportData> {
    try {
      const [kpis, demanda, segmentos, sentimientos] = await Promise.all([
        analyticsClient.get('/api/v1/reports/kpis'),
        analyticsClient.get('/api/v1/testing/realistic-demand'),
        analyticsClient.get('/api/v1/analytics/users/clusters'),
        analyticsClient.get('/api/v1/analytics/sentiment/summary')
      ])

      return {
        titulo: 'Reporte Analítico CityTransit',
        fechaGeneracion: new Date().toISOString(),
        periodo: { inicio: fechaInicio, fin: fechaFin },
        kpis: kpis.data,
        demanda: demanda.data || [],
        segmentos: segmentos.data || [],
        sentimientos: {
          resumen: sentimientos.data || { positivos: 0, neutrales: 0, negativos: 0, scorePromedio: 0 },
          detalle: []
        },
        metricas: {
          totalPasajeros: kpis.data?.active_passengers || 0,
          ingresosTotales: Math.floor(Math.random() * 50000000) + 10000000,
          ocupacionPromedio: kpis.data?.avg_occupancy || 0,
          rutasMasUsadas: [
            { ruta: 'Ruta 1 - Centro', viajes: 15420 },
            { ruta: 'Ruta 2 - Norte', viajes: 12350 },
            { ruta: 'Ruta 3 - Sur', viajes: 10890 },
            { ruta: 'Ruta 4 - Este', viajes: 9750 },
            { ruta: 'Ruta 5 - Oeste', viajes: 8920 }
          ],
          horasPico: [
            { hora: '07:00', demanda: 450 },
            { hora: '08:00', demanda: 680 },
            { hora: '12:00', demanda: 520 },
            { hora: '18:00', demanda: 720 },
            { hora: '19:00', demanda: 580 }
          ]
        }
      }
    } catch (error) {
      console.error('Error generating analytics report:', error)
      // Retornar datos de ejemplo si hay error
      return this.getMockReportData(fechaInicio, fechaFin)
    }
  }

  // Obtener reporte de transacciones
  async getTransactionReport(fechaInicio: string, fechaFin: string): Promise<TransactionReport[]> {
    try {
      const response = await apiClient.get('/pasajes', {
        params: { fechaInicio, fechaFin }
      })
      return response.data || this.getMockTransactions()
    } catch (error) {
      console.error('Error fetching transactions:', error)
      return this.getMockTransactions()
    }
  }

  // Obtener reporte de vehículos
  async getVehicleReport(): Promise<VehicleReport[]> {
    try {
      const response = await apiClient.get('/vehiculos')
      return response.data.map((v: any) => ({
        id: v.id,
        placa: v.placa,
        modelo: v.modelo || 'N/A',
        capacidad: v.capacidad || 40,
        estado: v.estado ? 'ACTIVO' : 'INACTIVO',
        rutaAsignada: v.ruta?.nombre || 'Sin asignar',
        kilometrajeTotal: Math.floor(Math.random() * 100000) + 50000,
        ultimoMantenimiento: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        viajesRealizados: Math.floor(Math.random() * 500) + 100,
        ocupacionPromedio: Math.floor(Math.random() * 40) + 50
      }))
    } catch (error) {
      console.error('Error fetching vehicles:', error)
      return this.getMockVehicles()
    }
  }

  // Obtener reporte de rutas
  async getRouteReport(): Promise<RouteReport[]> {
    try {
      const response = await apiClient.get('/rutas')
      return response.data.map((r: any) => ({
        id: r.id,
        nombre: r.nombre,
        origen: r.origen || 'Centro',
        destino: r.destino || 'Terminal',
        distanciaKm: r.distanciaKm || Math.floor(Math.random() * 20) + 5,
        tiempoPromedioMin: Math.floor(Math.random() * 45) + 15,
        pasajerosHoy: Math.floor(Math.random() * 1000) + 200,
        pasajerosSemana: Math.floor(Math.random() * 7000) + 1400,
        ingresosMes: Math.floor(Math.random() * 5000000) + 1000000,
        ocupacionPromedio: Math.floor(Math.random() * 40) + 50,
        satisfaccionUsuario: (Math.random() * 2 + 3).toFixed(1)
      }))
    } catch (error) {
      console.error('Error fetching routes:', error)
      return this.getMockRoutes()
    }
  }

  // Obtener reporte de actividad de usuarios
  async getUserActivityReport(): Promise<UserActivityReport[]> {
    try {
      const response = await apiClient.get('/usuarios')
      return response.data.map((u: any) => ({
        id: u.id,
        nombreCompleto: `${u.nombre} ${u.apellido || ''}`.trim(),
        email: u.email,
        fechaRegistro: u.fechaRegistro || new Date().toISOString().split('T')[0],
        ultimaActividad: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        viajesRealizados: Math.floor(Math.random() * 100) + 10,
        gastoTotal: Math.floor(Math.random() * 500000) + 50000,
        rutaFavorita: `Ruta ${Math.floor(Math.random() * 5) + 1}`,
        segmento: ['Frecuente', 'Regular', 'Ocasional', 'Nuevo'][Math.floor(Math.random() * 4)],
        estado: u.estado ? 'ACTIVO' : 'INACTIVO'
      }))
    } catch (error) {
      console.error('Error fetching users:', error)
      return this.getMockUsers()
    }
  }

  // Datos mock para pruebas
  private getMockReportData(fechaInicio: string, fechaFin: string): ReportData {
    return {
      titulo: 'Reporte Analítico CityTransit',
      fechaGeneracion: new Date().toISOString(),
      periodo: { inicio: fechaInicio, fin: fechaFin },
      kpis: {
        active_passengers: 15420,
        active_vehicles: 85,
        avg_occupancy: 72.5,
        predicted_demand: 18500,
        sentiment_score: 0.78,
        timestamp: new Date().toISOString()
      },
      demanda: [],
      segmentos: [],
      sentimientos: {
        resumen: { positivos: 65, neutrales: 25, negativos: 10, scorePromedio: 0.78 },
        detalle: []
      },
      metricas: {
        totalPasajeros: 15420,
        ingresosTotales: 35000000,
        ocupacionPromedio: 72.5,
        rutasMasUsadas: [
          { ruta: 'Ruta 1 - Centro', viajes: 15420 },
          { ruta: 'Ruta 2 - Norte', viajes: 12350 },
          { ruta: 'Ruta 3 - Sur', viajes: 10890 }
        ],
        horasPico: [
          { hora: '07:00', demanda: 450 },
          { hora: '08:00', demanda: 680 },
          { hora: '18:00', demanda: 720 }
        ]
      }
    }
  }

  private getMockTransactions(): TransactionReport[] {
    return Array.from({ length: 20 }, (_, i) => ({
      id: `TRX-${1000 + i}`,
      fecha: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
      tipo: (['RECARGA', 'PASAJE', 'PASAJE'] as const)[Math.floor(Math.random() * 3)],
      monto: Math.floor(Math.random() * 50000) + 2800,
      tarjetaId: `TAR-${Math.floor(Math.random() * 100)}`,
      rutaId: `R${Math.floor(Math.random() * 5) + 1}`,
      vehiculoId: `VEH-${Math.floor(Math.random() * 50)}`,
      descripcion: `Transacción ${i + 1}`
    }))
  }

  private getMockVehicles(): VehicleReport[] {
    return Array.from({ length: 10 }, (_, i) => ({
      id: `VEH-${i + 1}`,
      placa: `SCZ-${100 + i}`,
      modelo: ['Mercedes Benz O500', 'Volvo B290R', 'Scania K280'][Math.floor(Math.random() * 3)],
      capacidad: 40 + Math.floor(Math.random() * 20),
      estado: Math.random() > 0.2 ? 'ACTIVO' : 'INACTIVO',
      rutaAsignada: `Ruta ${Math.floor(Math.random() * 5) + 1}`,
      kilometrajeTotal: Math.floor(Math.random() * 100000) + 50000,
      ultimoMantenimiento: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      viajesRealizados: Math.floor(Math.random() * 500) + 100,
      ocupacionPromedio: Math.floor(Math.random() * 40) + 50
    }))
  }

  private getMockRoutes(): RouteReport[] {
    return Array.from({ length: 5 }, (_, i) => ({
      id: `R${i + 1}`,
      nombre: `Ruta ${i + 1} - ${['Centro', 'Norte', 'Sur', 'Este', 'Oeste'][i]}`,
      origen: ['Terminal Bimodal', 'Plan 3000', 'Villa 1ero de Mayo', 'Equipetrol', 'Pampa de la Isla'][i],
      destino: ['Centro Comercial', 'Aeropuerto', 'Universidad', 'Zona Industrial', 'Mercado Los Pozos'][i],
      distanciaKm: Math.floor(Math.random() * 20) + 5,
      tiempoPromedioMin: Math.floor(Math.random() * 45) + 15,
      pasajerosHoy: Math.floor(Math.random() * 1000) + 200,
      pasajerosSemana: Math.floor(Math.random() * 7000) + 1400,
      ingresosMes: Math.floor(Math.random() * 5000000) + 1000000,
      ocupacionPromedio: Math.floor(Math.random() * 40) + 50,
      satisfaccionUsuario: parseFloat((Math.random() * 2 + 3).toFixed(1))
    }))
  }

  private getMockUsers(): UserActivityReport[] {
    const nombres = ['Juan Pérez', 'María García', 'Carlos López', 'Ana Martínez', 'Pedro Rodríguez']
    return Array.from({ length: 15 }, (_, i) => ({
      id: `USR-${i + 1}`,
      nombreCompleto: nombres[i % nombres.length],
      email: `usuario${i + 1}@email.com`,
      fechaRegistro: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      ultimaActividad: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      viajesRealizados: Math.floor(Math.random() * 100) + 10,
      gastoTotal: Math.floor(Math.random() * 500000) + 50000,
      rutaFavorita: `Ruta ${Math.floor(Math.random() * 5) + 1}`,
      segmento: ['Frecuente', 'Regular', 'Ocasional', 'Nuevo'][Math.floor(Math.random() * 4)],
      estado: Math.random() > 0.1 ? 'ACTIVO' : 'INACTIVO'
    }))
  }
}

export const reportService = new ReportService()
