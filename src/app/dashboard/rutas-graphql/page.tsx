'use client'

import { useState } from 'react'
import { useGraphQLQuery, useGraphQLMutation } from '@/hooks/useGraphQL'
import { RUTAS_QUERY, RUTA_QUERY } from '@/lib/graphql/queries'
import { Map, Plus, RefreshCw, Search, Edit, Trash2, X, CheckCircle, XCircle } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'

export default function RutasGraphQLPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [selectedRuta, setSelectedRuta] = useState<any>(null)
  const queryClient = useQueryClient()

  // Query para obtener todas las rutas con GraphQL
  const { data, isLoading, error, refetch } = useGraphQLQuery(
    ['rutas'],
    RUTAS_QUERY
  )

  const rutas = data?.rutas || []

  // Filtrar rutas por búsqueda
  const filteredRutas = rutas.filter((ruta: any) =>
    ruta.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ruta.codigoRuta?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleOpenModal = (ruta?: any) => {
    setSelectedRuta(ruta || null)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedRuta(null)
  }

  const handleRefresh = () => {
    refetch()
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-50 flex items-center gap-3">
            <div className="bg-gradient-to-br from-accent-400 to-accent-500 p-3 rounded-2xl shadow-soft">
              <Map className="h-8 w-8 text-white" />
            </div>
            Rutas (GraphQL)
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Gestión de rutas usando GraphQL • {filteredRutas.length} rutas encontradas
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-xl shadow-soft text-sm font-medium text-neutral-700 dark:text-neutral-300 bg-white dark:bg-slate-800 hover:bg-neutral-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all duration-200 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          <button
            onClick={() => handleOpenModal()}
            className="inline-flex items-center px-6 py-2 border border-transparent rounded-xl shadow-soft text-sm font-medium text-white bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-600 hover:to-accent-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-500 transition-all duration-200 transform hover:scale-105"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nueva Ruta
          </button>
        </div>
      </div>

      {/* Barra de búsqueda */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-soft border border-neutral-200 dark:border-slate-700">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-neutral-300 dark:border-slate-600 rounded-xl bg-neutral-50 dark:bg-slate-700/50 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:border-transparent"
          />
        </div>
      </div>

      {/* Estado de carga y error */}
      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-500"></div>
        </div>
      )}

      {error && (
        <div className="bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 rounded-xl p-4">
          <p className="text-danger-800 dark:text-danger-200">
            Error al cargar rutas: {error.message}
          </p>
        </div>
      )}

      {/* Tabla de rutas */}
      {!isLoading && !error && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-soft border border-neutral-200 dark:border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200 dark:divide-slate-700">
              <thead className="bg-neutral-50 dark:bg-slate-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
                    Código
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
                    Nombre
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
                    Descripción
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
                    Horario
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
                    Frecuencia
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-slate-800 divide-y divide-neutral-200 dark:divide-slate-700">
                {filteredRutas.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center text-neutral-500 dark:text-neutral-400">
                        <Map className="h-12 w-12 mb-3 opacity-50" />
                        <p className="font-medium">No se encontraron rutas</p>
                        <p className="text-sm mt-1">
                          {searchTerm ? 'Intenta con otro término de búsqueda' : 'Crea tu primera ruta'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredRutas.map((ruta: any) => (
                    <tr
                      key={ruta.rutaId}
                      className="hover:bg-neutral-50 dark:hover:bg-slate-700/50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-accent-100 dark:bg-accent-900/30 text-accent-800 dark:text-accent-300">
                          {ruta.codigoRuta}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                          {ruta.nombre}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-neutral-600 dark:text-neutral-400 max-w-xs truncate">
                          {ruta.descripcion || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-600 dark:text-neutral-400">
                        {ruta.horarioInicio && ruta.horarioFin
                          ? `${ruta.horarioInicio} - ${ruta.horarioFin}`
                          : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-600 dark:text-neutral-400">
                        {ruta.frecuenciaMinutos ? `${ruta.frecuenciaMinutos} min` : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {ruta.activa ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success-100 dark:bg-success-900/30 text-success-800 dark:text-success-300">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Activa
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-neutral-100 dark:bg-slate-700 text-neutral-800 dark:text-neutral-300">
                            <XCircle className="h-3 w-3 mr-1" />
                            Inactiva
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleOpenModal(ruta)}
                          className="text-primary-600 dark:text-primary-400 hover:text-primary-900 dark:hover:text-primary-300 mr-4"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal de ejemplo (sin formulario completo) */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">
                {selectedRuta ? 'Editar Ruta' : 'Nueva Ruta'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="text-neutral-600 dark:text-neutral-400">
              <p>Formulario de ruta con GraphQL mutations</p>
              <p className="text-sm mt-2">
                {selectedRuta ? `Editando: ${selectedRuta.nombre}` : 'Creando nueva ruta'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
