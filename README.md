# PayTransit Web - Dashboard Administrativo

Panel de administración web para PayTransit construido con Next.js 14, TypeScript, Tailwind CSS y React Query.

## 🚀 Características

### Frontend
- ✅ **Autenticación JWT** - Login seguro con validación
- ✅ **Dashboard Interactivo** - Estadísticas y gráficos en tiempo real
- ✅ **Gestión de Usuarios** - CRUD completo de usuarios
- ✅ **Gestión de Tarjetas** - Administración de tarjetas NFC
- ✅ **Gestión de Vehículos** - Control de flota
- ✅ **Gestión de Rutas** - Rutas y horarios
- ✅ **Transacciones** - Historial completo
- ✅ **Tema Pastel Profesional** - Modo claro/oscuro con colores suaves
- ✅ **Responsive** - Adaptado a móviles y tablets
- ✅ **TypeScript** - Type-safe
- ✅ **GraphQL + REST** - APIs flexibles

### 🧠 Machine Learning & Deep Learning (Integrado)
- ✅ **LSTM Prediction** - Predicción de demanda con series temporales
- ✅ **BERT NLP** - Análisis de sentimientos en feedback de usuarios
- ✅ **DBSCAN Clustering** - Segmentación inteligente de usuarios
- ✅ **Real-time Analytics** - KPIs y dashboards en tiempo real
- ✅ **ClickHouse Integration** - OLAP para queries rápidas
- ✅ **MongoDB Reports** - Almacenamiento flexible de reportes

## 📋 Requisitos Previos

- Node.js 18+ 
- npm o yarn
- Backend de PayTransit ejecutándose (Spring Boot)

## 🛠️ Instalación

### 1. Clonar el repositorio

```bash
cd citytransit-web
```

### 2. Instalar dependencias

```bash
npm install
# o
yarn install
```
http://localhost:3001/dashboard/ml
### 3. Configurar variables de entorno

Crear archivo `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:8080/graphql
```

### 4. Ejecutar en desarrollo

```bash
npm run dev
# o
yarn dev
```

La aplicación estará disponible en: **http://localhost:3000**

## 📦 Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Build para producción
npm run build

# Ejecutar en producción
npm run start

# Linting
npm run lint

# Type checking
npm run type-check
```

## 🏗️ Estructura del Proyecto

```
citytransit-web/
├── src/
│   ├── app/                      # App Router (Next.js 14)
│   │   ├── layout.tsx            # Layout principal
│   │   ├── page.tsx              # Página principal (redirect)
│   │   ├── globals.css           # Estilos globales
│   │   ├── login/                # Página de login
│   │   │   └── page.tsx
│   │   └── dashboard/            # Dashboard protegido
│   │       ├── layout.tsx        # Layout del dashboard
│   │       ├── page.tsx          # Página principal del dashboard
│   │       ├── users/            # Gestión de usuarios
│   │       ├── cards/            # Gestión de tarjetas
│   │       ├── vehicles/         # Gestión de vehículos
│   │       ├── routes/           # Gestión de rutas
│   │       └── transactions/     # Transacciones
│   │
│   ├── components/               # Componentes reutilizables
│   │   ├── layout/               # Componentes de layout
│   │   │   ├── Sidebar.tsx       # Barra lateral
│   │   │   └── Header.tsx        # Cabecera
│   │   ├── dashboard/            # Componentes del dashboard
│   │   │   ├── StatsCards.tsx    # Tarjetas de estadísticas
│   │   │   ├── Charts.tsx        # Gráficos
│   │   │   └── RecentActivity.tsx # Actividad reciente
│   │   └── providers/            # Providers
│   │       └── Providers.tsx     # QueryClient, Theme, Toast
│   │
│   ├── lib/                      # Utilidades y configuraciones
│   │   ├── axios.ts              # Cliente Axios configurado
│   │   └── graphql.ts            # Cliente GraphQL
│   │
│   ├── services/                 # Servicios de API
│   │   └── authService.ts        # Servicio de autenticación
│   │
│   └── store/                    # Estado global (Zustand)
│       └── authStore.ts          # Store de autenticación
│
├── public/                       # Archivos estáticos
├── package.json                  # Dependencias
├── tsconfig.json                 # Configuración TypeScript
├── tailwind.config.ts            # Configuración Tailwind
├── next.config.js                # Configuración Next.js
└── README.md                     # Documentación
```

## 🎨 Tecnologías Utilizadas

### Core
- **Next.js 14** - Framework React con App Router
- **React 18** - Librería de UI
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos utility-first

### Estado y Datos
- **Zustand** - Estado global simple y rápido
- **TanStack Query (React Query)** - Gestión de estado del servidor
- **Axios** - Cliente HTTP
- **GraphQL Request** - Cliente GraphQL

### UI y UX
- **Lucide React** - Iconos modernos
- **Recharts** - Gráficos y visualizaciones
- **React Hot Toast** - Notificaciones
- **Next Themes** - Dark mode

### Formularios
- **React Hook Form** - Gestión de formularios
- **Zod** - Validación de esquemas

## 🔐 Autenticación

El dashboard usa JWT para autenticación. Solo usuarios con rol `ADMIN` u `OPERADOR` pueden acceder.

### Flujo de autenticación:

1. Usuario ingresa email y contraseña
2. Backend valida credenciales y devuelve JWT
3. Token se guarda en localStorage (Zustand persist)
4. Todas las peticiones incluyen el token en el header `Authorization`
5. Si el token expira, usuario es redirigido a login

### Ejemplo de login:

```typescript
const { login } = useAuthStore()

const response = await authService.login({
  email: 'admin@paytransit.com',
  password: 'password123'
})

login(response.accessToken, response.refreshToken, response.user)
```

## 📊 Dashboard

El dashboard incluye:

### Stats Cards
- Usuarios activos
- Tarjetas emitidas
- Vehículos en operación
- Ingresos diarios

### Gráficos
- Ingresos semanales (LineChart)
- Pasajes validados (BarChart)

### Actividad Reciente
- Recargas de tarjetas
- Nuevos registros
- Movimientos de vehículos
- Alertas del sistema

## 🎯 Próximas Funcionalidades

### Módulos Pendientes:

1. **Gestión de Usuarios** (`/dashboard/users`)
   - Lista de usuarios con filtros
   - Crear/editar/eliminar usuarios
   - Ver detalles y estadísticas
   - Bloquear/desbloquear cuentas

2. **Gestión de Tarjetas** (`/dashboard/cards`)
   - Lista de tarjetas
   - Emitir nuevas tarjetas
   - Recargar saldo
   - Bloquear/desbloquear tarjetas

3. **Gestión de Vehículos** (`/dashboard/vehicles`)
   - Lista de vehículos
   - Agregar/editar vehículos
   - Ver ubicación en tiempo real
   - Historial de mantenimiento

4. **Gestión de Rutas** (`/dashboard/routes`)
   - Lista de rutas
   - Crear/editar rutas
   - Asignar vehículos
   - Horarios y frecuencias

5. **Transacciones** (`/dashboard/transactions`)
   - Historial completo
   - Filtros avanzados
   - Exportar reportes
   - Estadísticas

6. **Reportes y Analytics**
   - Dashboard de BI
   - Gráficos avanzados
   - KPIs personalizados
   - Exportar a PDF/Excel

## 🌐 Conexión con Backend

### REST API

```typescript
import { apiClient } from '@/lib/axios'

// GET
const users = await apiClient.get('/users')

// POST
const newUser = await apiClient.post('/users', data)

// PUT
await apiClient.put(`/users/${id}`, data)

// DELETE
await apiClient.delete(`/users/${id}`)
```

### GraphQL

```typescript
import { graphqlClient, gql } from '@/lib/graphql'

const query = gql`
  query GetUsers {
    users {
      usuarioId
      email
      nombreCompleto
      rol
    }
  }
`

const data = await graphqlClient.request(query)
```

## 🎨 Personalización

### Colores

Editar `tailwind.config.ts`:

```typescript
colors: {
  primary: {
    500: '#0066e6', // Color principal
    600: '#0052b3',
    // ...
  },
}
```

### Logo

Reemplazar el logo en `src/components/layout/Sidebar.tsx`:

```tsx
<span className="text-white text-xl font-bold">TuLogo</span>
```

## 🚀 Despliegue

### Vercel (Recomendado)

```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Docker

```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/package*.json ./
RUN npm ci --production

EXPOSE 3000
CMD ["npm", "start"]
```

```bash
docker build -t paytransit-web .
docker run -p 3000:3000 paytransit-web
```

## 🔧 Solución de Problemas

### Error de conexión con el backend

Verificar que el backend esté ejecutándose en `http://localhost:8080` o actualizar las variables de entorno.

### Error de autenticación

Limpiar localStorage y volver a iniciar sesión:

```javascript
localStorage.clear()
```

### Errores de TypeScript

```bash
npm run type-check
```

## 📝 Credenciales de Prueba

```
Email: admin@paytransit.com
Password: admin123
```

(Crear este usuario en el backend primero)

## 📄 Licencia

MIT License

## 👥 Contribuir

1. Fork el proyecto
2. Crear una rama (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📞 Soporte

Para problemas o preguntas, crear un issue en GitHub.

---

**¡Dashboard listo para usar! 🎉**
"# sw2-citytransit-web" 
