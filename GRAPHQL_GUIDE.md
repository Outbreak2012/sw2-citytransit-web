# 🚀 Guía de Uso de GraphQL en CityTransit

## 📚 Tabla de Contenidos

1. [Introducción](#introducción)
2. [Configuración](#configuración)
3. [Queries](#queries)
4. [Mutations](#mutations)
5. [Subscriptions](#subscriptions)
6. [Hooks Personalizados](#hooks-personalizados)
7. [Ejemplos de Uso](#ejemplos-de-uso)

---

## Introducción

CityTransit utiliza **GraphQL** como principal mecanismo de comunicación entre el frontend (Next.js) y el backend (Spring Boot). GraphQL permite:

- ✅ Consultar exactamente los datos que necesitas
- ✅ Reducir el número de peticiones HTTP
- ✅ Type-safety con TypeScript
- ✅ Subscriptions en tiempo real vía WebSocket

---

## Configuración

### Backend (Spring Boot)

GraphQL está configurado en:
- **Endpoint**: `http://localhost:8080/graphql`
- **GraphiQL**: `http://localhost:8080/graphiql` (interfaz web interactiva)
- **Schema**: `src/main/resources/graphql/schema.graphqls`

### Frontend (Next.js)

Cliente configurado en `src/lib/graphql.ts`:

```typescript
import { GraphQLClient } from 'graphql-request'
import { useAuthStore } from '@/store/authStore'

const GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:8080/graphql'

export const graphqlClient = new GraphQLClient(GRAPHQL_URL, {
  headers: () => {
    const token = useAuthStore.getState().accessToken
    return {
      Authorization: token ? `Bearer ${token}` : '',
    }
  },
})
```

---

## Queries

### Ejemplo: Obtener Todas las Rutas

```typescript
import { useGraphQLQuery } from '@/hooks/useGraphQL'
import { RUTAS_QUERY } from '@/lib/graphql/queries'

function RutasPage() {
  const { data, isLoading, error } = useGraphQLQuery(
    ['rutas'],
    RUTAS_QUERY
  )

  if (isLoading) return <div>Cargando...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      {data.rutas.map(ruta => (
        <div key={ruta.rutaId}>
          {ruta.nombre} - {ruta.codigoRuta}
        </div>
      ))}
    </div>
  )
}
```

### Queries Disponibles

#### Autenticación
- `me`: Usuario actual autenticado

#### Usuarios
- `usuarios`: Todos los usuarios (Admin)
- `usuario(usuarioId)`: Usuario específico
- `usuariosPorRol(rol)`: Usuarios filtrados por rol

#### Tarjetas
- `misTarjetas`: Tarjetas del usuario actual
- `tarjeta(tarjetaId)`: Tarjeta específica
- `balance(tarjetaId)`: Balance de una tarjeta

#### Rutas
- `rutas`: Todas las rutas
- `ruta(rutaId)`: Ruta específica
- `rutasActivas`: Solo rutas activas

#### Vehículos
- `vehiculos`: Todos los vehículos
- `vehiculo(vehiculoId)`: Vehículo específico
- `vehiculosPorRuta(rutaId)`: Vehículos de una ruta
- `vehiculosPorEstado(estado)`: Vehículos por estado

---

## Mutations

### Ejemplo: Login

```typescript
import { useGraphQLMutation } from '@/hooks/useGraphQL'
import { LOGIN_MUTATION } from '@/lib/graphql/queries'

function LoginForm() {
  const loginMutation = useGraphQLMutation(LOGIN_MUTATION)

  const handleSubmit = async (email: string, password: string) => {
    try {
      const result = await loginMutation.mutateAsync({
        input: { email, password }
      })
      
      console.log('Token:', result.login.accessToken)
      console.log('User:', result.login.user)
    } catch (error) {
      console.error('Error al iniciar sesión:', error)
    }
  }

  return (
    <form onSubmit={(e) => {
      e.preventDefault()
      handleSubmit('user@example.com', 'password123')
    }}>
      {/* Form fields */}
    </form>
  )
}
```

### Mutations Disponibles

#### Autenticación
- `login(input: LoginInput!)`: Iniciar sesión
- `register(input: RegisterInput!)`: Registrar usuario

#### Usuarios
- `cambiarEstadoUsuario(usuarioId, estado)`: Cambiar estado de usuario

#### Tarjetas
- `recargarSaldo(input: RecargaInput!)`: Recargar saldo

#### Notificaciones
- `marcarNotificacionLeida(notificacionId)`: Marcar como leída

---

## Subscriptions

### Ejemplo: Saldo en Tiempo Real

```typescript
import { useEffect, useState } from 'react'
import { createClient } from 'graphql-ws'

function BalanceRealTime({ tarjetaId }: { tarjetaId: string }) {
  const [balance, setBalance] = useState<number>(0)

  useEffect(() => {
    const client = createClient({
      url: 'ws://localhost:8080/graphql-ws',
    })

    const subscription = client.subscribe(
      {
        query: `
          subscription SaldoActualizado($tarjetaId: ID!) {
            saldoActualizado(tarjetaId: $tarjetaId) {
              saldo
              tarjetaId
            }
          }
        `,
        variables: { tarjetaId },
      },
      {
        next: (data) => {
          setBalance(data.data.saldoActualizado.saldo)
        },
        error: (error) => console.error(error),
        complete: () => console.log('Subscription completed'),
      }
    )

    return () => subscription()
  }, [tarjetaId])

  return <div>Saldo actual: ${balance}</div>
}
```

### Subscriptions Disponibles

- `saldoActualizado(tarjetaId)`: Balance actualizado
- `vehiculoActualizado(rutaId)`: Ubicación de vehículos
- `nuevaNotificacion(usuarioId)`: Notificaciones nuevas
- `telemetriaActualizada(vehiculoId)`: Telemetría GPS

---

## Hooks Personalizados

### Hooks Genéricos

```typescript
import { useGraphQLQuery, useGraphQLMutation } from '@/hooks/useGraphQL'

// Query
const { data, isLoading } = useGraphQLQuery(
  ['key'],
  'query { ... }',
  { variables }
)

// Mutation
const mutation = useGraphQLMutation('mutation { ... }')
await mutation.mutateAsync({ variables })
```

### Hooks Específicos

```typescript
import {
  useMe,
  useMisTarjetas,
  useBalance,
  useRutas,
  useVehiculos,
  useLogin,
  useRecargarSaldo,
} from '@/hooks/useGraphQL'

// Usuario actual
const { data: user } = useMe()

// Tarjetas
const { data: tarjetas } = useMisTarjetas()

// Balance
const { data: balance } = useBalance(tarjetaId)

// Login
const loginMutation = useLogin()
```

---

## Ejemplos de Uso

### 1. Dashboard con KPIs

```typescript
'use client'

import { useGraphQLQuery } from '@/hooks/useGraphQL'
import { CONTAR_PASAJES_QUERY, TOTAL_TRANSACCIONES_QUERY } from '@/lib/graphql/queries'

export default function DashboardKPIs() {
  const { data: pasajes } = useGraphQLQuery(
    ['pasajes-total'],
    CONTAR_PASAJES_QUERY
  )

  const { data: transacciones } = useGraphQLQuery(
    ['transacciones-total'],
    TOTAL_TRANSACCIONES_QUERY
  )

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="p-4 bg-white rounded-lg shadow">
        <h3>Total Pasajes</h3>
        <p className="text-3xl font-bold">{pasajes?.contarPasajes || 0}</p>
      </div>
      <div className="p-4 bg-white rounded-lg shadow">
        <h3>Total Ingresos</h3>
        <p className="text-3xl font-bold">
          ${transacciones?.totalTransacciones || 0}
        </p>
      </div>
    </div>
  )
}
```

### 2. Formulario de Recarga

```typescript
'use client'

import { useState } from 'react'
import { useRecargarSaldo } from '@/hooks/useGraphQL'
import { useQueryClient } from '@tanstack/react-query'

export default function RecargaForm({ tarjetaId }: { tarjetaId: string }) {
  const [monto, setMonto] = useState('')
  const queryClient = useQueryClient()
  const recargaMutation = useRecargarSaldo()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      await recargaMutation.mutateAsync({
        input: {
          tarjetaId,
          monto: parseFloat(monto),
          metodoPago: 'TARJETA_CREDITO',
        },
      })

      // Invalidar cache para refrescar datos
      queryClient.invalidateQueries({ queryKey: ['balance', tarjetaId] })
      
      alert('Recarga exitosa!')
    } catch (error) {
      alert('Error al recargar')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="number"
        value={monto}
        onChange={(e) => setMonto(e.target.value)}
        placeholder="Monto"
      />
      <button type="submit" disabled={recargaMutation.isPending}>
        {recargaMutation.isPending ? 'Procesando...' : 'Recargar'}
      </button>
    </form>
  )
}
```

### 3. Lista de Vehículos por Ruta

```typescript
'use client'

import { useGraphQLQuery } from '@/hooks/useGraphQL'
import { VEHICULOS_POR_RUTA_QUERY } from '@/lib/graphql/queries'

export default function VehiculosRuta({ rutaId }: { rutaId: string }) {
  const { data, isLoading } = useGraphQLQuery(
    ['vehiculos-ruta', rutaId],
    VEHICULOS_POR_RUTA_QUERY,
    { rutaId }
  )

  if (isLoading) return <div>Cargando vehículos...</div>

  return (
    <div>
      <h2>Vehículos en Ruta</h2>
      <ul>
        {data?.vehiculosPorRuta?.map((vehiculo: any) => (
          <li key={vehiculo.vehiculoId}>
            {vehiculo.placa} - {vehiculo.tipoVehiculo}
            <span className={
              vehiculo.estadoOperativo === 'OPERANDO' 
                ? 'text-green-500' 
                : 'text-red-500'
            }>
              {vehiculo.estadoOperativo}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
```

---

## 🔧 Testing con GraphiQL

Accede a `http://localhost:8080/graphiql` para probar queries interactivamente:

```graphql
query {
  rutas {
    rutaId
    codigoRuta
    nombre
    activa
  }
}

mutation {
  login(input: {
    email: "admin@citytransit.com"
    password: "admin123"
  }) {
    accessToken
    user {
      nombreCompleto
      rol
    }
  }
}
```

---

## 📖 Recursos Adicionales

- [GraphQL Official Docs](https://graphql.org/)
- [Spring for GraphQL](https://spring.io/projects/spring-graphql)
- [GraphQL Request](https://github.com/jasonkuhrt/graphql-request)
- [React Query](https://tanstack.com/query/latest)

---

✅ **GraphQL implementado y listo para usar en CityTransit!**
