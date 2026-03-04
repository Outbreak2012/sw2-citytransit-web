'use client'

import { useState } from 'react'
import { useGraphQLQuery } from '@/hooks/useGraphQL'
import { VEHICULOS_QUERY, VEHICULOS_POR_ESTADO_QUERY } from '@/lib/graphql/queries'
import { Bus, Plus, RefreshCw, Search, Filter } from 'lucide-react'

export default function VehiculosGraphQLPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [estadoFiltro, setEstadoFiltro] = useState<string>('TODOS')

  // Query principal para todos los vehículos
  const { data: dataVehiculos, isLoading, error, refetch } = useGraphQLQuery(
    ['vehiculos'],
    VEHICULOS_QUERY,
    undefined,
    { enabled: estadoFiltro === 'TODOS' }
  )

  // Query condicional por estado
  const { data: dataFiltrados } = useGraphQLQuery(
    ['vehiculos-por-estado', estadoFiltro],
    VEHICULOS_POR_ESTADO_QUERY,
    { estado: estadoFiltro },
    { enabled: estadoFiltro !== 'TODOS' }
  )

  const vehiculos = estadoFiltro === 'TODOS' 
    ? (dataVehiculos?.vehiculos || [])
    : (dataFiltrados?.vehiculosPorEstado || [])

  // Filtrar por búsqueda
  const filteredVehiculos = vehiculos.filter((v: any) =>
    v.placa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.modelo?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getEstadoBadgeColor = (estado: string) => {
    switch (estado) {
      case 'OPERATIVO':
      case 'OPERANDO':
        return 'bg-success-100 dark:bg-success-900/30 text-success-800 dark:text-success-300'
      case 'MANTENIMIENTO':
        return 'bg-warning-100 dark:bg-warning-900/30 text-warning-800 dark:text-warning-300'
      case 'FUERA_SERVICIO':
        return 'bg-danger-100 dark:bg-danger-900/30 text-danger-800 dark:text-danger-300'
      default:
        return 'bg-neutral-100 dark:bg-slate-700 text-neutral-800 dark:text-neutral-300'
    }
  }

  const getTipoVehiculoBadgeColor = (tipo: string) => {
    switch (tipo) {
      case 'BUS':
        return 'bg-primary-100 dark:bg-primary-900/30 text-primary-800 dark:text-primary-300'
      case 'METRO':
        return 'bg-secondary-100 dark:bg-secondary-900/30 text-secondary-800 dark:text-secondary-300'
      case 'TREN_LIGERO':
        return 'bg-accent-100 dark:bg-accent-900/30 text-accent-800 dark:text-accent-300'
      default:
        return 'bg-neutral-100 dark:bg-slate-700 text-neutral-800 dark:text-neutral-300'
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-50 flex items-center gap-3">
            <div className="bg-gradient-to-br from-primary-400 to-primary-500 p-3 rounded-2xl shadow-soft">
              <Bus className="h-8 w-8 text-white" />
            </div>
            Vehículos (GraphQL)
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Gestión de flota usando GraphQL • {filteredVehiculos.length} vehículos
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isLoading}
          className="inline-flex items-center px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-xl shadow-soft text-sm font-medium text-neutral-700 dark:text-neutral-300 bg-white dark:bg-slate-800 hover:bg-neutral-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all duration-200"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      {/* Filtros y búsqueda */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-soft border border-neutral-200 dark:border-slate-700">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
            <input
              type="text"
              placeholder="Buscar por placa o modelo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-neutral-300 dark:border-slate-600 rounded-xl bg-neutral-50 dark:bg-slate-700/50 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-soft border border-neutral-200 dark:border-slate-700">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
            <select
              value={estadoFiltro}
              onChange={(e) => setEstadoFiltro(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-neutral-300 dark:border-slate-600 rounded-xl bg-neutral-50 dark:bg-slate-700/50 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent"
            >
              <option value="TODOS">Todos los estados</option>
              <option value="OPERATIVO">Operativo</option>
              <option value="OPERANDO">Operando</option>
              <option value="MANTENIMIENTO">Mantenimiento</option>
              <option value="FUERA_SERVICIO">Fuera de Servicio</option>
            </select>
          </div>
        </div>
      </div>

      {/* Estado de carga */}
      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
            <p className="text-neutral-600 dark:text-neutral-400">Cargando vehículos...</p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 rounded-xl p-4">
          <p className="text-danger-800 dark:text-danger-200">
            Error al cargar vehículos: {error.message}
          </p>
        </div>
      )}

      {/* Grid de vehículos */}
      {!isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVehiculos.length === 0 ? (
            <div className="col-span-full">
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-soft border border-neutral-200 dark:border-slate-700 p-12 text-center">
                <Bus className="h-16 w-16 text-neutral-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-neutral-900 dark:text-neutral-100 mb-2">
                  No se encontraron vehículos
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400">
                  {searchTerm || estadoFiltro !== 'TODOS'
                    ? 'Intenta con otros filtros'
                    : 'No hay vehículos registrados'}
                </p>
              </div>
            </div>
          ) : (
            filteredVehiculos.map((vehiculo: any) => (
              <div
                key={vehiculo.vehiculoId}
                className="bg-white dark:bg-slate-800 rounded-2xl shadow-soft border border-neutral-200 dark:border-slate-700 p-6 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-br from-primary-400 to-primary-500 p-3 rounded-xl">
                      <Bus className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                        {vehiculo.placa}
                      </h3>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        ID: {vehiculo.vehiculoId}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Tipo</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTipoVehiculoBadgeColor(vehiculo.tipoVehiculo)}`}>
                      {vehiculo.tipoVehiculo}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Modelo</p>
                    <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                      {vehiculo.modelo || 'N/A'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Capacidad</p>
                    <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                      {vehiculo.capacidad} pasajeros
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Estado</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getEstadoBadgeColor(vehiculo.estadoOperativo)}`}>
                      {vehiculo.estadoOperativo}
                    </span>
                  </div>

                  {vehiculo.ultimaMantenimiento && (
                    <div>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">
                        Último Mantenimiento
                      </p>
                      <p className="text-sm text-neutral-900 dark:text-neutral-100">
                        {new Date(vehiculo.ultimaMantenimiento).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
