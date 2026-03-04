# ✅ Correcciones Aplicadas - Conexión con Analytics Service

## 🔧 Cambios Realizados

### 1. **URL del Analytics Service Corregida**

**Antes:**
```bash
NEXT_PUBLIC_ANALYTICS_API_URL=http://localhost:8001/api/analytics
```

**Ahora:**
```bash
NEXT_PUBLIC_ANALYTICS_API_URL=http://localhost:8000
```

✅ Ahora apunta al puerto correcto del backend FastAPI

---

### 2. **Cliente HTTP Específico para Analytics**

**Archivo:** `src/lib/axios.ts`

**Agregado:**
```typescript
// Cliente específico para el servicio de Analytics
export const analyticsClient = axios.create({
  baseURL: ANALYTICS_API_URL,  // http://localhost:8000
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor para agregar el token JWT
analyticsClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken  // ✅ Token del login
    if (token) {
      config.headers.Authorization = `Bearer ${token}`  // ✅ Header JWT
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)
```

**¿Qué hace esto?**
- Crea un cliente HTTP separado para el servicio de Analytics
- **Automáticamente incluye el token JWT** en el header `Authorization: Bearer <token>`
- El token se obtiene del store de autenticación después del login

---

### 3. **Servicio de Analytics Actualizado**

**Archivo:** `src/services/analytics-service.ts`

**Cambios:**
- ✅ Cambió de `apiClient` a `analyticsClient`
- ✅ URLs actualizadas para coincidir con los endpoints del backend FastAPI
- ✅ Todos los métodos ahora incluyen el token JWT automáticamente

**Endpoints configurados:**

| Método Frontend | Endpoint Backend | Descripción |
|----------------|------------------|-------------|
| `getRealtimeKPIs()` | `GET /api/v1/reports/kpis` | KPIs en tiempo real |
| `getDemandPrediction()` | `GET /api/v1/analytics/demand/predict` | Predicción LSTM |
| `getHourlyDemandPrediction()` | `GET /api/v1/testing/realistic-demand` | Demanda por hora |
| `getSentimentAnalysis()` | `GET /api/v1/analytics/sentiment/summary` | Análisis NLP |
| `getSentimentSummary()` | `GET /api/v1/analytics/sentiment/summary` | Resumen sentimientos |
| `getUserSegmentation()` | `GET /api/v1/analytics/users/clusters` | Clustering K-means |
| `getOutliers()` | `GET /api/v1/analytics/users/outliers` | Detección anomalías |
| `getModelMetrics()` | `GET /api/v1/metrics/summary` | Métricas de modelos |

---

### 4. **Modo Mock Desactivado**

**Archivo:** `.env.local`

```bash
NEXT_PUBLIC_USE_MOCK_ANALYTICS=false  # ✅ Ahora usa backend real
NEXT_PUBLIC_USE_MOCK_AUTH=false       # ✅ Ahora usa backend real
```

---

## 🔐 Flujo de Autenticación

### Cómo funciona:

```
1. Usuario hace login en /login
   └─> Frontend envía POST http://localhost:8080/api/auth/login
       └─> Recibe: { accessToken: "eyJhbGc..." }
           └─> Se guarda en Zustand store (useAuthStore)

2. Usuario navega a /dashboard/ml
   └─> Componente llama analyticsService.getRealtimeKPIs()
       └─> analyticsClient intercepta la petición
           └─> Agrega header: Authorization: Bearer eyJhbGc...
               └─> Envía GET http://localhost:8000/api/v1/reports/kpis
                   └─> Backend valida el token JWT
                       └─> Si válido: retorna datos
                       └─> Si inválido: retorna 401
```

---

## ✅ Verificación de Funcionamiento

### Paso 1: Verificar que el backend esté corriendo

```bash
# Backend Spring Boot (puerto 8080)
curl http://localhost:8080/api/health

# Backend Analytics FastAPI (puerto 8000)
curl http://localhost:8000/api/v1/health
```

### Paso 2: Hacer login y obtener token

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@citytransit.com",
    "password": "admin123"
  }'
```

**Respuesta esperada:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "usuarioId": 1,
    "nombreCompleto": "Admin Principal",
    "email": "admin@citytransit.com",
    "rol": "ADMIN"
  }
}
```

### Paso 3: Probar endpoint de Analytics con token

```bash
# Reemplaza YOUR_JWT_TOKEN con el token obtenido arriba
curl http://localhost:8000/api/v1/reports/kpis \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Respuesta esperada:**
```json
{
  "active_passengers": 1847,
  "active_vehicles": 23,
  "avg_occupancy": 0.68,
  "predicted_demand": 342.5,
  "timestamp": "2025-11-11T10:30:00"
}
```

---

## 🎯 Verificación en el Frontend

### 1. Reinicia el servidor de Next.js

```bash
# Detén el servidor actual (Ctrl+C en la terminal)
# Luego reinicia:
npm run dev
```

### 2. Abre el navegador con DevTools

```
URL: http://localhost:3000/login
```

### 3. Abre la consola del navegador (F12 → Console)

### 4. Inicia sesión con credenciales

```
Email: admin@citytransit.com
Password: admin123
```

### 5. Navega a /dashboard/ml

```
URL: http://localhost:3000/dashboard/ml
```

### 6. Observa las peticiones en Network Tab

**Deberías ver:**
- ✅ POST `http://localhost:8080/api/auth/login` → Status 200
- ✅ GET `http://localhost:8000/api/v1/reports/kpis` → Status 200
  - **Headers:** `Authorization: Bearer eyJhbGc...`
- ✅ GET `http://localhost:8000/api/v1/metrics/summary` → Status 200
  - **Headers:** `Authorization: Bearer eyJhbGc...`

---

## 🚨 Solución de Problemas

### Error: "Servicio desconectado"

**Causa:** El backend de Analytics no está corriendo o no responde

**Solución:**
```bash
# Verifica que FastAPI esté activo
curl http://localhost:8000/api/v1/health

# Si no responde, inicia el servidor:
cd analytics-service
uvicorn app.main:app --reload --port 8000
```

---

### Error: 401 Unauthorized

**Causa:** El token JWT no es válido o ha expirado

**Solución:**
1. Cierra sesión y vuelve a iniciar sesión
2. Verifica que el backend Java esté validando el token correctamente
3. Verifica que el secret JWT sea el mismo en ambos backends

**Verificar en FastAPI:**
```python
# analytics-service/app/core/security.py
JWT_SECRET_KEY = "tu-secret-key-debe-coincidir-con-spring-boot"
```

---

### Error: CORS

**Causa:** El backend de Analytics no permite peticiones desde localhost:3000

**Solución en FastAPI:**
```python
# analytics-service/app/main.py
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

### Error: "Cannot find module analyticsClient"

**Causa:** El archivo axios.ts no exporta analyticsClient

**Solución:**
```typescript
// src/lib/axios.ts
export const analyticsClient = axios.create({ ... })  // ✅ Debe tener 'export'
```

---

## 📋 Checklist de Verificación

- [x] ✅ URL del Analytics Service corregida a `http://localhost:8000`
- [x] ✅ Cliente HTTP `analyticsClient` creado con interceptor JWT
- [x] ✅ Todos los métodos de `analytics-service.ts` actualizados
- [x] ✅ Modo mock desactivado (`USE_MOCK_ANALYTICS=false`)
- [x] ✅ Autenticación real activada (`USE_MOCK_AUTH=false`)
- [ ] ⏳ Backend Spring Boot corriendo en puerto 8080
- [ ] ⏳ Backend Analytics FastAPI corriendo en puerto 8000
- [ ] ⏳ Frontend Next.js reiniciado para aplicar cambios

---

## 🎨 Estado del Indicador Visual

En el dashboard `/dashboard/ml`, verás un indicador en el header:

### Antes (Mock Mode):
```
🟢 Analytics Service: Activo (usando datos simulados)
```

### Ahora (Real Mode):
```
🟢 Analytics Service  ← Verde = conectado con backend real
🔴 Servicio desconectado  ← Rojo = backend no responde
⚪ Conectando...  ← Gris pulsante = cargando
```

---

## 🔄 Próximos Pasos

1. **Reinicia el servidor de Next.js** para aplicar los cambios en `.env.local`
2. **Verifica que ambos backends estén corriendo**:
   - Spring Boot en 8080
   - FastAPI en 8000
3. **Inicia sesión** en http://localhost:3000/login
4. **Navega a** http://localhost:3000/dashboard/ml
5. **Observa el indicador de estado** en el header
6. **Verifica las peticiones** en DevTools → Network

---

## 📚 Documentación Relacionada

- **ARQUITECTURA_ANALYTICS.md** - Documentación completa de la arquitectura
- **CREDENCIALES.md** - Credenciales de acceso
- **DASHBOARD_ML_READY.md** - Guía del dashboard ML/DL

---

**Fecha:** 2025-11-11  
**Estado:** ✅ Configuración completada  
**Requiere:** Reinicio del servidor Next.js para aplicar cambios
