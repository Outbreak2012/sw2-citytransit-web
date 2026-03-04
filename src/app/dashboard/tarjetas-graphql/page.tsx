'use client'

import { useState } from 'react'
import { useMisTarjetas, useBalance, useRecargarSaldo } from '@/hooks/useGraphQL'
import { CreditCard, Plus, DollarSign, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'

export default function TarjetasGraphQLPage() {
  const [selectedTarjeta, setSelectedTarjeta] = useState<string | null>(null)
  const [montoRecarga, setMontoRecarga] = useState('')
  const [showRecargaModal, setShowRecargaModal] = useState(false)
  const queryClient = useQueryClient()

  // Hook para obtener tarjetas del usuario
  const { data: dataTarjetas, isLoading, error, refetch } = useMisTarjetas()
  
  // Hook para recargar saldo (mutation)
  const recargaMutation = useRecargarSaldo()

  const tarjetas = dataTarjetas?.misTarjetas || []

  const handleOpenRecarga = (tarjetaId: string) => {
    setSelectedTarjeta(tarjetaId)
    setMontoRecarga('')
    setShowRecargaModal(true)
  }

  const handleRecargar = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedTarjeta || !montoRecarga) {
      toast.error('Completa todos los campos')
      return
    }

    try {
      await recargaMutation.mutateAsync({
        input: {
          tarjetaId: selectedTarjeta,
          monto: parseFloat(montoRecarga),
          metodoPago: 'TARJETA_CREDITO',
        },
      })

      // Invalidar cache para refrescar las tarjetas
      queryClient.invalidateQueries({ queryKey: ['misTarjetas'] })
      queryClient.invalidateQueries({ queryKey: ['balance', selectedTarjeta] })

      toast.success('¡Recarga exitosa!')
      setShowRecargaModal(false)
      setMontoRecarga('')
    } catch (error: any) {
      toast.error(error.message || 'Error al recargar')
    }
  }

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case 'ACTIVA':
        return 'bg-success-100 dark:bg-success-900/30 text-success-800 dark:text-success-300'
      case 'BLOQUEADA':
        return 'bg-danger-100 dark:bg-danger-900/30 text-danger-800 dark:text-danger-300'
      case 'VENCIDA':
        return 'bg-warning-100 dark:bg-warning-900/30 text-warning-800 dark:text-warning-300'
      default:
        return 'bg-neutral-100 dark:bg-slate-700 text-neutral-800 dark:text-neutral-300'
    }
  }

  const getTipoTarjetaBadge = (tipo: string) => {
    switch (tipo) {
      case 'ESTUDIANTE':
        return 'bg-primary-100 dark:bg-primary-900/30 text-primary-800 dark:text-primary-300'
      case 'TERCERA_EDAD':
        return 'bg-secondary-100 dark:bg-secondary-900/30 text-secondary-800 dark:text-secondary-300'
      case 'CORPORATIVA':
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
            <div className="bg-gradient-to-br from-secondary-400 to-secondary-500 p-3 rounded-2xl shadow-soft">
              <CreditCard className="h-8 w-8 text-white" />
            </div>
            Mis Tarjetas (GraphQL)
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Gestión de tarjetas usando GraphQL • {tarjetas.length} tarjetas
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isLoading}
          className="inline-flex items-center px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-xl shadow-soft text-sm font-medium text-neutral-700 dark:text-neutral-300 bg-white dark:bg-slate-800 hover:bg-neutral-50 dark:hover:bg-slate-700 transition-all duration-200"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary-500 mx-auto mb-4"></div>
            <p className="text-neutral-600 dark:text-neutral-400">Cargando tarjetas...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 rounded-xl p-4">
          <p className="text-danger-800 dark:text-danger-200">
            Error al cargar tarjetas: {error.message}
          </p>
        </div>
      )}

      {/* Grid de Tarjetas */}
      {!isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tarjetas.length === 0 ? (
            <div className="col-span-full">
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-soft border border-neutral-200 dark:border-slate-700 p-12 text-center">
                <CreditCard className="h-16 w-16 text-neutral-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-neutral-900 dark:text-neutral-100 mb-2">
                  No tienes tarjetas
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400 mb-4">
                  Solicita tu primera tarjeta para comenzar
                </p>
              </div>
            </div>
          ) : (
            tarjetas.map((tarjeta: any) => (
              <TarjetaCard
                key={tarjeta.tarjetaId}
                tarjeta={tarjeta}
                onRecargar={() => handleOpenRecarga(tarjeta.tarjetaId)}
                getEstadoBadge={getEstadoBadge}
                getTipoTarjetaBadge={getTipoTarjetaBadge}
              />
            ))
          )}
        </div>
      )}

      {/* Modal de Recarga */}
      {showRecargaModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-50 mb-4">
              Recargar Saldo
            </h3>
            <form onSubmit={handleRecargar} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Monto a recargar
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
                  <input
                    type="number"
                    value={montoRecarga}
                    onChange={(e) => setMontoRecarga(e.target.value)}
                    min="1000"
                    step="1000"
                    placeholder="10000"
                    className="w-full pl-10 pr-4 py-3 border border-neutral-300 dark:border-slate-600 rounded-xl bg-neutral-50 dark:bg-slate-700/50 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-secondary-400"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowRecargaModal(false)}
                  className="flex-1 px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-xl text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={recargaMutation.isPending}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-secondary-500 to-secondary-600 text-white rounded-xl hover:from-secondary-600 hover:to-secondary-700 transition-all disabled:opacity-50"
                >
                  {recargaMutation.isPending ? 'Procesando...' : 'Recargar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

// Componente de Tarjeta Individual
function TarjetaCard({ tarjeta, onRecargar, getEstadoBadge, getTipoTarjetaBadge }: any) {
  const { data: balanceData } = useBalance(tarjeta.tarjetaId)
  const saldo = balanceData?.balance?.saldo ?? tarjeta.saldo

  return (
    <div className="bg-gradient-to-br from-secondary-400 to-secondary-600 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
      {/* Decorative circles */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-6">
          <CreditCard className="h-8 w-8" />
          <div className="text-right">
            <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium ${getTipoTarjetaBadge(tarjeta.tipoTarjeta)} bg-white/20 backdrop-blur-sm`}>
              {tarjeta.tipoTarjeta}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-sm opacity-80 mb-1">Número de Tarjeta</p>
            <p className="text-xl font-mono tracking-wider">
              {tarjeta.numeroTarjeta}
            </p>
          </div>

          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm opacity-80 mb-1">Saldo Disponible</p>
              <p className="text-2xl font-bold">
                ${saldo?.toLocaleString('es-CO')}
              </p>
            </div>
            <button
              onClick={onRecargar}
              disabled={tarjeta.estado !== 'ACTIVA'}
              className="px-4 py-2 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-xl text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="h-4 w-4 inline mr-1" />
              Recargar
            </button>
          </div>

          <div className="pt-4 border-t border-white/20">
            <div className="flex items-center justify-between text-xs">
              <span className={`px-2 py-1 rounded-lg ${getEstadoBadge(tarjeta.estado)} bg-white/20 backdrop-blur-sm`}>
                {tarjeta.estado}
              </span>
              {tarjeta.suscripcionActiva && (
                <span className="px-2 py-1 bg-white/20 backdrop-blur-sm rounded-lg">
                  Suscripción Activa
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
