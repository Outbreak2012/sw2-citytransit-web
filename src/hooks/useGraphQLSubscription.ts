import { useEffect, useState, useCallback, useRef } from 'react'
import { createClient, Client, SubscribePayload } from 'graphql-ws'

const WS_URL = process.env.NEXT_PUBLIC_GRAPHQL_WS_URL || 'ws://localhost:8080/graphql-ws'

/**
 * Hook para manejar subscriptions de GraphQL via WebSocket
 * Usa graphql-ws para comunicación bidireccional en tiempo real
 */
export function useGraphQLSubscription<TData = any>(
  subscription: string,
  variables?: Record<string, any>,
  options?: {
    enabled?: boolean
    onData?: (data: TData) => void
    onError?: (error: Error) => void
    onComplete?: () => void
  }
) {
  const [data, setData] = useState<TData | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const clientRef = useRef<Client | null>(null)
  const unsubscribeRef = useRef<(() => void) | null>(null)

  const { enabled = true, onData, onError, onComplete } = options || {}

  // Crear cliente WebSocket
  const getClient = useCallback(() => {
    if (!clientRef.current) {
      const token = typeof window !== 'undefined' 
        ? localStorage.getItem('accessToken') 
        : null

      clientRef.current = createClient({
        url: WS_URL,
        connectionParams: () => ({
          authorization: token ? `Bearer ${token}` : '',
        }),
        on: {
          connected: () => {
            console.log('[GraphQL WS] Conectado')
            setIsConnected(true)
          },
          closed: () => {
            console.log('[GraphQL WS] Desconectado')
            setIsConnected(false)
          },
          error: (err) => {
            console.error('[GraphQL WS] Error:', err)
            setError(err instanceof Error ? err : new Error(String(err)))
          },
        },
        retryAttempts: 5,
        shouldRetry: () => true,
      })
    }
    return clientRef.current
  }, [])

  // Suscribirse
  const subscribe = useCallback(() => {
    if (!enabled) return

    const client = getClient()

    const payload: SubscribePayload = {
      query: subscription,
      variables,
    }

    unsubscribeRef.current = client.subscribe(payload, {
      next: (result) => {
        if (result.data) {
          const subscriptionName = Object.keys(result.data)[0]
          const subscriptionData = result.data[subscriptionName] as TData
          setData(subscriptionData)
          onData?.(subscriptionData)
        }
        if (result.errors) {
          const err = new Error(result.errors.map(e => e.message).join(', '))
          setError(err)
          onError?.(err)
        }
      },
      error: (err) => {
        const error = err instanceof Error ? err : new Error(String(err))
        setError(error)
        onError?.(error)
      },
      complete: () => {
        console.log('[GraphQL WS] Subscription completada')
        onComplete?.()
      },
    })
  }, [subscription, variables, enabled, getClient, onData, onError, onComplete])

  // Desuscribirse
  const unsubscribe = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current()
      unsubscribeRef.current = null
    }
  }, [])

  // Efecto para manejar el ciclo de vida
  useEffect(() => {
    subscribe()
    return () => {
      unsubscribe()
    }
  }, [subscribe, unsubscribe])

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      if (clientRef.current) {
        clientRef.current.dispose()
        clientRef.current = null
      }
    }
  }, [])

  return {
    data,
    error,
    isConnected,
    unsubscribe,
    resubscribe: subscribe,
  }
}

// ==================== HOOKS ESPECÍFICOS ====================

/**
 * Hook para recibir notificaciones en tiempo real
 */
export function useNotificacionesRealtime(
  usuarioId: string | number,
  options?: { onNotificacion?: (notif: any) => void }
) {
  return useGraphQLSubscription(
    `subscription NuevaNotificacion($usuarioId: ID!) {
      nuevaNotificacion(usuarioId: $usuarioId) {
        notificacionId
        usuarioId
        titulo
        mensaje
        fechaHoraEnvio
        estado
      }
    }`,
    { usuarioId: String(usuarioId) },
    { onData: options?.onNotificacion }
  )
}

/**
 * Hook para recibir actualizaciones de saldo en tiempo real
 */
export function useSaldoRealtime(
  tarjetaId: string | number,
  options?: { onSaldoUpdate?: (saldo: any) => void }
) {
  return useGraphQLSubscription(
    `subscription SaldoActualizado($tarjetaId: ID!) {
      saldoActualizado(tarjetaId: $tarjetaId) {
        tarjetaId
        saldoAnterior
        saldoNuevo
        montoOperacion
        tipoOperacion
        timestamp
      }
    }`,
    { tarjetaId: String(tarjetaId) },
    { onData: options?.onSaldoUpdate }
  )
}

/**
 * Hook para recibir telemetría GPS en tiempo real
 */
export function useTelemetriaRealtime(
  vehiculoId: string | number,
  options?: { onTelemetria?: (telemetria: any) => void }
) {
  return useGraphQLSubscription(
    `subscription TelemetriaActualizada($vehiculoId: ID!) {
      telemetriaActualizada(vehiculoId: $vehiculoId) {
        telemetriaId
        vehiculoId
        latitud
        longitud
        velocidad
        timestamp
      }
    }`,
    { vehiculoId: String(vehiculoId) },
    { onData: options?.onTelemetria }
  )
}

/**
 * Hook para recibir actualizaciones de vehículo en tiempo real
 */
export function useVehiculoRealtime(
  vehiculoId: string | number,
  options?: { onVehiculoUpdate?: (vehiculo: any) => void }
) {
  return useGraphQLSubscription(
    `subscription VehiculoActualizado($vehiculoId: ID!) {
      vehiculoActualizado(vehiculoId: $vehiculoId) {
        vehiculoId
        placa
        estado
        latitud
        longitud
        velocidad
        timestamp
        eventoTipo
      }
    }`,
    { vehiculoId: String(vehiculoId) },
    { onData: options?.onVehiculoUpdate }
  )
}
