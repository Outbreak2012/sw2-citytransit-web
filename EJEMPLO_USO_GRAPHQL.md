# 🚀 Ejemplos Prácticos de GraphQL en CityTransit

## 📁 Nuevas Páginas Creadas

He creado 3 páginas de ejemplo que muestran cómo usar GraphQL en tu proyecto:

1. **`/dashboard/rutas-graphql`** - Gestión de rutas con queries
2. **`/dashboard/vehiculos-graphql`** - Vehículos con filtros dinámicos
3. **`/dashboard/tarjetas-graphql`** - Tarjetas con mutations (recarga de saldo)

---

## 🎯 Ejemplo 1: Queries Simples

### Uso del hook `useGraphQLQuery`

```typescript
import { useGraphQLQuery } from '@/hooks/useGraphQL'
import { RUTAS_QUERY } from '@/lib/graphql/queries'

function MiComponente() {
  const { data, isLoading, error, refetch } = useGraphQLQuery(
    ['rutas'],           // Query key para cache
    RUTAS_QUERY,         // Query GraphQL
    undefined,           // Variables (opcional)
    { refetchOnMount: true }  // Opciones (opcional)
  )

  if (isLoading) return <div>Cargando...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      {data?.rutas.map(ruta => (
        <div key={ruta.rutaId}>{ruta.nombre}</div>
      ))}
    </div>
  )
}
```

---

## 🎯 Ejemplo 2: Queries con Variables

### Filtrar vehículos por estado

```typescript
import { useGraphQLQuery } from '@/hooks/useGraphQL'
import { VEHICULOS_POR_ESTADO_QUERY } from '@/lib/graphql/queries'

function VehiculosPorEstado() {
  const [estado, setEstado] = useState('OPERATIVO')

  const { data, isLoading } = useGraphQLQuery(
    ['vehiculos-por-estado', estado],  // Key incluye la variable para cache
    VEHICULOS_POR_ESTADO_QUERY,
    { estado },                        // Variables pasadas al query
    { enabled: estado !== '' }         // Solo ejecuta si hay estado
  )

  return (
    <div>
      <select onChange={(e) => setEstado(e.target.value)}>
        <option value="OPERATIVO">Operativo</option>
        <option value="MANTENIMIENTO">Mantenimiento</option>
      </select>

      {data?.vehiculosPorEstado.map(v => (
        <div key={v.vehiculoId}>{v.placa}</div>
      ))}
    </div>
  )
}
```

---

## 🎯 Ejemplo 3: Mutations (Crear/Actualizar)

### Recargar saldo de tarjeta

```typescript
import { useRecargarSaldo } from '@/hooks/useGraphQL'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'

function RecargaForm({ tarjetaId }: { tarjetaId: string }) {
  const [monto, setMonto] = useState('')
  const queryClient = useQueryClient()
  
  // Hook de mutation
  const recargaMutation = useRecargarSaldo()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      // Ejecutar la mutation
      const result = await recargaMutation.mutateAsync({
        input: {
          tarjetaId,
          monto: parseFloat(monto),
          metodoPago: 'TARJETA_CREDITO',
        },
      })

      // Invalidar cache para refrescar datos
      queryClient.invalidateQueries({ queryKey: ['misTarjetas'] })
      queryClient.invalidateQueries({ queryKey: ['balance', tarjetaId] })

      toast.success('¡Recarga exitosa!')
      console.log('Nuevo saldo:', result.recargarSaldo.saldo)
    } catch (error) {
      toast.error('Error al recargar')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="number"
        value={monto}
        onChange={(e) => setMonto(e.target.value)}
        placeholder="10000"
      />
      <button 
        type="submit" 
        disabled={recargaMutation.isPending}
      >
        {recargaMutation.isPending ? 'Procesando...' : 'Recargar'}
      </button>
    </form>
  )
}
```

---

## 🎯 Ejemplo 4: Hooks Personalizados

Ya tienes hooks listos para usar directamente:

```typescript
import {
  useMe,              // Usuario actual
  useMisTarjetas,     // Tarjetas del usuario
  useBalance,         // Balance de una tarjeta
  useRutas,           // Todas las rutas
  useVehiculos,       // Todos los vehículos
  useLogin,           // Login
  useRecargarSaldo,   // Recargar saldo
} from '@/hooks/useGraphQL'

// Uso simple:
function Dashboard() {
  const { data: user } = useMe()
  const { data: tarjetas } = useMisTarjetas()
  const { data: rutas } = useRutas()

  return (
    <div>
      <h1>Bienvenido, {user?.me.nombreCompleto}</h1>
      <p>Tienes {tarjetas?.misTarjetas.length} tarjetas</p>
      <p>Hay {rutas?.rutas.length} rutas disponibles</p>
    </div>
  )
}
```

---

## 🎯 Ejemplo 5: Login con GraphQL

```typescript
import { useLogin } from '@/hooks/useGraphQL'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'next/navigation'

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const loginMutation = useLogin()
  const { login } = useAuthStore()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const result = await loginMutation.mutateAsync({
        input: { email, password }
      })

      // Guardar en el store
      login(
        result.login.accessToken,
        result.login.refreshToken,
        result.login.user
      )

      router.push('/dashboard')
    } catch (error) {
      alert('Error al iniciar sesión')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input 
        value={email} 
        onChange={(e) => setEmail(e.target.value)} 
        placeholder="Email"
      />
      <input 
        type="password"
        value={password} 
        onChange={(e) => setPassword(e.target.value)} 
        placeholder="Contraseña"
      />
      <button disabled={loginMutation.isPending}>
        {loginMutation.isPending ? 'Iniciando...' : 'Iniciar Sesión'}
      </button>
    </form>
  )
}
```

---

## 🎯 Ejemplo 6: Invalidar Cache

Cuando haces una mutation (crear, actualizar, eliminar), necesitas invalidar el cache para que React Query vuelva a cargar los datos:

```typescript
import { useQueryClient } from '@tanstack/react-query'

function MiComponente() {
  const queryClient = useQueryClient()

  const handleAfterMutation = () => {
    // Invalidar un query específico
    queryClient.invalidateQueries({ queryKey: ['rutas'] })

    // Invalidar múltiples queries
    queryClient.invalidateQueries({ queryKey: ['vehiculos'] })
    queryClient.invalidateQueries({ queryKey: ['misTarjetas'] })

    // Invalidar todos los queries que empiecen con 'balance'
    queryClient.invalidateQueries({ queryKey: ['balance'] })
  }

  return <button onClick={handleAfterMutation}>Refrescar</button>
}
```

---

## 🎯 Ejemplo 7: Refetch Manual

```typescript
function MiComponente() {
  const { data, refetch, isFetching } = useGraphQLQuery(
    ['rutas'],
    RUTAS_QUERY
  )

  return (
    <div>
      <button onClick={() => refetch()} disabled={isFetching}>
        {isFetching ? 'Actualizando...' : 'Actualizar'}
      </button>

      {data?.rutas.map(ruta => (
        <div key={ruta.rutaId}>{ruta.nombre}</div>
      ))}
    </div>
  )
}
```

---

## 🎯 Ejemplo 8: Query Personalizado

Si necesitas un query que no está en los hooks predefinidos:

```typescript
import { useGraphQLQuery } from '@/hooks/useGraphQL'
import { gql } from '@/lib/graphql'

function UsuariosPorRol() {
  const [rol, setRol] = useState('PASAJERO')

  const USUARIOS_POR_ROL = gql`
    query UsuariosPorRol($rol: String!) {
      usuariosPorRol(rol: $rol) {
        usuarioId
        email
        nombreCompleto
        rol
      }
    }
  `

  const { data, isLoading } = useGraphQLQuery(
    ['usuarios-por-rol', rol],
    USUARIOS_POR_ROL,
    { rol }
  )

  return (
    <div>
      <select onChange={(e) => setRol(e.target.value)}>
        <option value="PASAJERO">Pasajeros</option>
        <option value="CONDUCTOR">Conductores</option>
        <option value="ADMIN">Administradores</option>
      </select>

      {isLoading && <p>Cargando...</p>}

      {data?.usuariosPorRol.map(usuario => (
        <div key={usuario.usuarioId}>
          {usuario.nombreCompleto} - {usuario.email}
        </div>
      ))}
    </div>
  )
}
```

---

## 🎯 Ejemplo 9: Mutation Personalizada

```typescript
import { useGraphQLMutation } from '@/hooks/useGraphQL'
import { gql } from '@/lib/graphql'

function CambiarEstadoUsuario({ usuarioId }: { usuarioId: string }) {
  const CAMBIAR_ESTADO = gql`
    mutation CambiarEstado($usuarioId: ID!, $estado: String!) {
      cambiarEstadoUsuario(usuarioId: $usuarioId, estado: $estado)
    }
  `

  const mutation = useGraphQLMutation(CAMBIAR_ESTADO)

  const handleBloquear = async () => {
    try {
      await mutation.mutateAsync({
        usuarioId,
        estado: 'BLOQUEADO'
      })
      alert('Usuario bloqueado')
    } catch (error) {
      alert('Error al bloquear')
    }
  }

  return (
    <button onClick={handleBloquear}>
      Bloquear Usuario
    </button>
  )
}
```

---

## 📊 Estados de Loading, Error y Success

Todos los hooks devuelven estados útiles:

```typescript
function MiComponente() {
  const { 
    data,           // Datos de la respuesta
    isLoading,      // true mientras carga por primera vez
    isFetching,     // true mientras hace cualquier fetch
    isError,        // true si hubo error
    error,          // Objeto de error
    isSuccess,      // true si fue exitoso
    refetch,        // Función para volver a cargar
  } = useGraphQLQuery(['key'], QUERY)

  if (isLoading) return <Spinner />
  if (isError) return <Error message={error.message} />
  if (isSuccess) return <Data data={data} />
}
```

---

## 🔥 Testing con GraphiQL

Antes de usar un query/mutation en el código, pruébalo en:

**http://localhost:8080/graphiql**

```graphql
# Ejemplo: Probar login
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

# Ejemplo: Obtener rutas
query {
  rutas {
    rutaId
    nombre
    activa
  }
}
```

---

## 🚀 Acceder a las Páginas de Ejemplo

1. Inicia el backend: `cd citytransit-backend && mvnw spring-boot:run`
2. Inicia el frontend: `cd citytransit-web && npm run dev`
3. Visita:
   - http://localhost:3000/dashboard/rutas-graphql
   - http://localhost:3000/dashboard/vehiculos-graphql
   - http://localhost:3000/dashboard/tarjetas-graphql

---

## 📖 Archivos Importantes

- **Queries**: `src/lib/graphql/queries.ts`
- **Subscriptions**: `src/lib/graphql/subscriptions.ts`
- **Hooks**: `src/hooks/useGraphQL.ts`
- **Types**: `src/lib/graphql/types.ts`
- **Cliente**: `src/lib/graphql.ts`

---

¡Ahora tienes todo listo para usar GraphQL en tu proyecto! 🎉
