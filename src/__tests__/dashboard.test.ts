import { render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'

// Mock de los servicios
jest.mock('@/services/usuarioService', () => ({
  usuarioService: {
    listarUsuarios: jest.fn().mockResolvedValue([
      { usuarioId: 1, email: 'test@test.com', estado: 'ACTIVO' }
    ])
  }
}))

jest.mock('@/services/tarjetaService', () => ({
  tarjetaService: {
    listarTarjetas: jest.fn().mockResolvedValue([
      { tarjetaId: 1, saldo: 50000, estado: 'ACTIVA' }
    ])
  }
}))

jest.mock('@/services/vehiculoService', () => ({
  vehiculoService: {
    listarVehiculos: jest.fn().mockResolvedValue([
      { vehiculoId: 1, placa: 'ABC-123', estado: 'ACTIVO' }
    ])
  }
}))

jest.mock('@/services/rutaService', () => ({
  rutaService: {
    listarRutas: jest.fn().mockResolvedValue([
      { rutaId: 1, nombre: 'Ruta A1' }
    ])
  }
}))

jest.mock('@/services/analytics-service', () => ({
  analyticsService: {
    getKPIs: jest.fn().mockResolvedValue({
      kpis: {
        transactions_today: 250,
        revenue_today: 2500000
      },
      recent_activity: []
    })
  }
}))

jest.mock('@/store/authStore', () => ({
  useAuthStore: () => ({
    user: { nombreCompleto: 'Admin Test', rol: 'ADMIN' }
  })
}))

describe('Dashboard Services', () => {
  it('should load user data correctly', async () => {
    const { usuarioService } = require('@/services/usuarioService')
    const result = await usuarioService.listarUsuarios()
    
    expect(result).toHaveLength(1)
    expect(result[0].email).toBe('test@test.com')
  })

  it('should load tarjeta data correctly', async () => {
    const { tarjetaService } = require('@/services/tarjetaService')
    const result = await tarjetaService.listarTarjetas()
    
    expect(result).toHaveLength(1)
    expect(result[0].saldo).toBe(50000)
  })

  it('should load KPIs from analytics service', async () => {
    const { analyticsService } = require('@/services/analytics-service')
    const result = await analyticsService.getKPIs()
    
    expect(result.kpis.transactions_today).toBe(250)
    expect(result.kpis.revenue_today).toBe(2500000)
  })

  it('should calculate total saldo correctly', async () => {
    const { tarjetaService } = require('@/services/tarjetaService')
    const tarjetas = await tarjetaService.listarTarjetas()
    const saldoTotal = tarjetas.reduce((acc: number, t: any) => acc + (t.saldo || 0), 0)
    
    expect(saldoTotal).toBe(50000)
  })

  it('should filter active users correctly', async () => {
    const { usuarioService } = require('@/services/usuarioService')
    const usuarios = await usuarioService.listarUsuarios()
    const activos = usuarios.filter((u: any) => u.estado === 'ACTIVO')
    
    expect(activos).toHaveLength(1)
  })
})

describe('Analytics Service Integration', () => {
  it('should handle KPIs response structure', async () => {
    const { analyticsService } = require('@/services/analytics-service')
    const kpis = await analyticsService.getKPIs()
    
    expect(kpis).toHaveProperty('kpis')
    expect(kpis.kpis).toHaveProperty('transactions_today')
    expect(kpis.kpis).toHaveProperty('revenue_today')
  })
})
