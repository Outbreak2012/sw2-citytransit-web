import { useQuery, useMutation, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query'
import { graphqlClient } from '@/lib/graphql'

/**
 * Hook genérico para queries de GraphQL
 */
export function useGraphQLQuery<TData = any, TVariables = any>(
  queryKey: string[],
  query: string,
  variables?: TVariables,
  options?: Omit<UseQueryOptions<TData>, 'queryKey' | 'queryFn'>
) {
  return useQuery<TData>({
    queryKey,
    queryFn: async () => {
      const data = await graphqlClient.request<TData>(query, variables as any)
      return data
    },
    ...options,
  })
}

/**
 * Hook genérico para mutations de GraphQL
 */
export function useGraphQLMutation<TData = any, TVariables = any>(
  mutation: string,
  options?: UseMutationOptions<TData, Error, TVariables>
) {
  return useMutation<TData, Error, TVariables>({
    mutationFn: async (variables: TVariables) => {
      const data = await graphqlClient.request<TData>(mutation, variables as any)
      return data
    },
    ...options,
  })
}

// ==================== HOOKS ESPECÍFICOS ====================

/**
 * Hook para obtener información del usuario actual
 */
export function useMe(options?: Omit<UseQueryOptions<any>, 'queryKey' | 'queryFn'>) {
  return useGraphQLQuery(['me'], `
    query Me {
      me {
        usuarioId
        email
        nombreCompleto
        telefono
        rol
        estado
        fotoPerfilUrl
      }
    }
  `, undefined, options)
}

/**
 * Hook para obtener todas las tarjetas del usuario
 */
export function useMisTarjetas(options?: Omit<UseQueryOptions<any>, 'queryKey' | 'queryFn'>) {
  return useGraphQLQuery(['misTarjetas'], `
    query MisTarjetas {
      misTarjetas {
        tarjetaId
        numeroTarjeta
        tipoTarjeta
        saldo
        estado
        suscripcionActiva
      }
    }
  `, undefined, options)
}

/**
 * Hook para obtener el balance de una tarjeta
 */
export function useBalance(tarjetaId: string | number, options?: Omit<UseQueryOptions<any>, 'queryKey' | 'queryFn'>) {
  return useGraphQLQuery(['balance', String(tarjetaId)], `
    query Balance($tarjetaId: ID!) {
      balance(tarjetaId: $tarjetaId) {
        saldo
        ultimoMovimiento
        tarjetaId
      }
    }
  `, { tarjetaId }, options)
}

/**
 * Hook para obtener todas las rutas
 */
export function useRutas(options?: Omit<UseQueryOptions<any>, 'queryKey' | 'queryFn'>) {
  return useGraphQLQuery(['rutas'], `
    query Rutas {
      rutas {
        rutaId
        codigoRuta
        nombre
        descripcion
        activa
      }
    }
  `, undefined, options)
}

/**
 * Hook para obtener todos los vehículos
 */
export function useVehiculos(options?: Omit<UseQueryOptions<any>, 'queryKey' | 'queryFn'>) {
  return useGraphQLQuery(['vehiculos'], `
    query Vehiculos {
      vehiculos {
        vehiculoId
        placa
        tipoVehiculo
        modelo
        capacidad
        estadoOperativo
      }
    }
  `, undefined, options)
}

/**
 * Hook para mutation de login
 */
export function useLogin() {
  return useGraphQLMutation(`
    mutation Login($input: LoginInput!) {
      login(input: $input) {
        accessToken
        refreshToken
        tokenType
        expiresIn
        user {
          usuarioId
          email
          nombreCompleto
          rol
        }
      }
    }
  `)
}

/**
 * Hook para mutation de recargar saldo
 */
export function useRecargarSaldo() {
  return useGraphQLMutation(`
    mutation RecargarSaldo($input: RecargaInput!) {
      recargarSaldo(input: $input) {
        tarjetaId
        saldo
        numeroTarjeta
        estado
      }
    }
  `)
}
