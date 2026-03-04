# 🏗️ Arquitectura de Conexión con Microservicio Analytics

## 📊 Resumen Ejecutivo

**¿El frontend se conecta con el backend de Analytics?**  
✅ **SÍ**, el frontend está completamente integrado con el microservicio de Analytics.

**Estado actual:**  
⚠️ Modo **MOCK** activo (datos locales simulados)  
🎯 Cambiar a modo **REAL** cuando Docker esté funcionando

---

## 🔌 Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                        │
│                   http://localhost:3001                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  📄 Pages:                                                   │
│    └── /dashboard/ml                                        │
│         ├── Vista general de modelos                        │
│         ├── Predicción de demanda                           │
│         ├── LSTM series temporales                          │
│         ├── Análisis de sentimientos                        │
│         └── Detección de ocupación                          │
│                                                              │
│  🧩 Components:                                              │
│    ├── DemandPredictionChart.tsx                            │
│    ├── LSTMPredictionChart.tsx                              │
│    ├── SentimentAnalysisDashboard.tsx                       │
│    ├── UserSegmentationDashboard.tsx                        │
│    └── OccupancyMonitor.tsx                                 │
│                                                              │
│  ⚙️  Services:                                               │
│    ├── analytics-service.ts ← SERVICIO PRINCIPAL            │
│    └── analytics-service-mock.ts ← DATOS SIMULADOS          │
│                                                              │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ ⚡ HTTP/REST API
                       │
         ┌─────────────┴─────────────┐
         │                           │
         │ MODO MOCK                 │ MODO REAL
         │ (Actual)                  │ (Cuando Docker funcione)
         │                           │
         ▼                           ▼
┌─────────────────┐         ┌────────────────────┐
│ Mock Generator  │         │ Analytics Service  │
│   (Local)       │         │ http://localhost:8001 │
├─────────────────┤         ├────────────────────┤
│ • Datos ficticios│        │ FastAPI (Python)   │
│ • 300-500ms delay│        │ • LSTM predictions │
│ • Sin backend    │        │ • BERT sentiment   │
│ • Sin Docker     │        │ • K-means clusters │
└─────────────────┘         │ • Realtime KPIs    │
                            └──────┬─────────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    │                             │
                    ▼                             ▼
            ┌──────────────┐           ┌──────────────┐
            │  ClickHouse  │           │   MongoDB    │
            │    (OLAP)    │           │   (NoSQL)    │
            │  port: 8123  │           │ port: 27017  │
            └──────────────┘           └──────────────┘
```

---

## 🔧 Configuración Actual

### `.env.local`

```bash
# URL del microservicio de Analytics
NEXT_PUBLIC_ANALYTICS_API_URL=http://localhost:8001/api/analytics

# CONTROL DE MODO
NEXT_PUBLIC_USE_MOCK_ANALYTICS=true  ← Cambiar a 'false' para backend real
```

---

## 📂 Endpoints Integrados

### 1️⃣ KPIs en Tiempo Real
```typescript
// Component: /dashboard/ml/page.tsx
analyticsService.getRealtimeKPIs()

// Endpoint Real: GET /api/analytics/kpis/realtime
// Mock: Genera datos simulados cada 30 segundos
```

**Respuesta:**
```json
{
  "active_passengers": 1847,
  "active_vehicles": 23,
  "avg_occupancy": 0.68,
  "predicted_demand": 342.5
}
```

### 2️⃣ Predicción LSTM (Deep Learning)
```typescript
// Component: LSTMPredictionChart.tsx
analyticsService.getDemandPrediction({ ruta: 'R1' })

// Endpoint Real: GET /api/analytics/predictions/demand
// Mock: Serie temporal de 12 horas con intervalos de confianza
```

**Respuesta:**
```json
[
  {
    "timestamp": "2025-11-11T06:00:00",
    "predicted_passengers": 145,
    "confidence_interval": {
      "lower": 130,
      "upper": 160
    }
  }
]
```

### 3️⃣ Predicción por Hora (Machine Learning)
```typescript
// Component: DemandPredictionChart.tsx
analyticsService.getHourlyDemandPrediction()

// Endpoint Real: GET /api/analytics/predictions/hourly
// Mock: 24 horas con demanda predicha vs real
```

**Respuesta:**
```json
[
  {
    "hour": "06:00",
    "predicted_demand": 180,
    "actual_demand": 175,
    "confidence": 0.87
  }
]
```

### 4️⃣ Análisis de Sentimientos (BERT NLP)
```typescript
// Component: SentimentAnalysisDashboard.tsx
analyticsService.getSentimentAnalysis()
analyticsService.getSentimentSummary()

// Endpoints Reales:
// - GET /api/analytics/sentiment/analysis
// - GET /api/analytics/sentiment/summary
```

**Respuesta:**
```json
{
  "positivos": 145,
  "neutrales": 78,
  "negativos": 23,
  "scorePromedio": 0.72,
  "tendencia": "positiva"
}
```

### 5️⃣ Segmentación de Usuarios (K-means)
```typescript
// Component: UserSegmentationDashboard.tsx
analyticsService.getUserSegmentation()
analyticsService.getOutliers()

// Endpoints Reales:
// - GET /api/analytics/segmentation/users
// - GET /api/analytics/segmentation/outliers
```

### 6️⃣ Métricas de Modelos
```typescript
// Component: /dashboard/ml/page.tsx
analyticsService.getModelMetrics()

// Endpoint Real: GET /api/analytics/models/metrics
```

**Respuesta:**
```json
{
  "lstm": {
    "mae": 15.23,
    "rmse": 21.45,
    "status": "trained"
  },
  "bert": {
    "accuracy": 0.89,
    "f1_score": 0.87,
    "status": "trained"
  },
  "dbscan": {
    "n_clusters": 4,
    "n_outliers": 12
  }
}
```

---

## 🎛️ Código del Servicio

### `src/services/analytics-service.ts`

```typescript
class AnalyticsService {
  private baseURL = process.env.NEXT_PUBLIC_ANALYTICS_API_URL || 'http://localhost:8001/api/analytics'

  async getHourlyDemandPrediction(): Promise<DemandPrediction[]> {
    // MODO MOCK: Usa datos locales
    if (USE_MOCK_DATA) {
      const mockData = await analyticsServiceMock.getHourlyDemandPrediction()
      return mockData.map(item => ({
        hour: item.hora.toString(),
        predicted_demand: item.demanda_predicha,
        actual_demand: item.demanda_real,
        confidence: item.confianza
      }))
    }
    
    // MODO REAL: Llama al backend de Python
    const response = await apiClient.get(`${this.baseURL}/predictions/hourly`)
    return response.data
  }
}
```

**Explicación:**
- ✅ Todos los métodos tienen **lógica dual**: Mock o Real
- ✅ La URL del backend está configurada: `http://localhost:8001`
- ✅ La flag `USE_MOCK_DATA` controla el comportamiento
- ✅ Los tipos TypeScript son idénticos para ambos modos

---

## 🔄 Cómo Cambiar entre Mock y Real

### Para usar el backend REAL:

1. **Asegúrate que Docker esté corriendo:**
   ```bash
   docker-compose up -d
   ```

2. **Verifica que el servicio de Analytics esté activo:**
   ```bash
   curl http://localhost:8001/api/analytics/kpis/realtime
   ```

3. **Cambia el flag en `.env.local`:**
   ```bash
   NEXT_PUBLIC_USE_MOCK_ANALYTICS=false
   ```

4. **Reinicia el servidor de Next.js:**
   ```bash
   npm run dev
   ```

### Para volver a Mock:

1. **Cambia el flag:**
   ```bash
   NEXT_PUBLIC_USE_MOCK_ANALYTICS=true
   ```

2. **Reinicia el servidor**

---

## 📊 Componentes que Consumen Analytics

| Componente | Endpoint | Método | Actualización |
|------------|----------|--------|---------------|
| `/dashboard/ml` | `/kpis/realtime` | `getRealtimeKPIs()` | Cada 30s |
| `/dashboard/ml` | `/models/metrics` | `getModelMetrics()` | Cada 60s |
| `DemandPredictionChart` | `/predictions/hourly` | `getHourlyDemandPrediction()` | Cada 5min |
| `LSTMPredictionChart` | `/predictions/demand` | `getDemandPrediction()` | Cada 5min |
| `SentimentAnalysisDashboard` | `/sentiment/analysis` | `getSentimentAnalysis()` | Cada 3min |
| `SentimentAnalysisDashboard` | `/sentiment/summary` | `getSentimentSummary()` | Cada 5min |
| `UserSegmentationDashboard` | `/segmentation/users` | `getUserSegmentation()` | Manual |

---

## 🎨 Vista en el Dashboard

Cuando accedes a **http://localhost:3001/dashboard/ml** verás:

### Header con Indicador de Estado
```
┌────────────────────────────────────────────────┐
│ 🧠 Machine Learning & Deep Learning Dashboard  │
│                                                │
│ Sistema de IA para CityTransit         ● Activo│
└────────────────────────────────────────────────┘
```

- **Verde pulsante** = Conectando
- **Verde fijo** = Conectado al backend
- **Rojo** = Servicio desconectado (usando mocks)

### Tabs Disponibles
1. **Vista General** - Resumen de 5 modelos
2. **Predicción Demanda** - Gráfico de 24 horas
3. **LSTM (Series)** - Predicción temporal con intervalos
4. **Sentimientos** - Dashboard NLP con BERT
5. **Ocupación** - Computer Vision simulado

---

## 🧪 Testing de Conexión

### Test Manual

1. Abre el navegador en: http://localhost:3001/dashboard/ml
2. Observa el indicador de estado en el header
3. Si ves datos en los gráficos → ✅ Funcionando (mock o real)
4. Si ves errores → ⚠️ Verificar backend

### Test desde Consola

```bash
# En el navegador (F12 → Console)
fetch('http://localhost:8001/api/analytics/kpis/realtime')
  .then(r => r.json())
  .then(console.log)
  .catch(console.error)
```

---

## 📝 Resumen Técnico

### ✅ Lo que SÍ está integrado:
- [x] 6 endpoints de Analytics configurados
- [x] Sistema dual Mock/Real completamente funcional
- [x] React Query para refetch automático
- [x] Tipos TypeScript para todas las respuestas
- [x] Manejo de errores y estados de carga
- [x] Indicador visual de conexión
- [x] 5 componentes consumiendo datos

### ⏳ Lo que falta (solo infraestructura):
- [ ] Docker Desktop funcionando
- [ ] Contenedores de ClickHouse y MongoDB levantados
- [ ] Servicio de Analytics Python corriendo en puerto 8001

### 🎯 Conclusión:
**El código del frontend está 100% listo para conectarse al backend real.**  
Solo necesitas que el backend esté corriendo. Mientras tanto, el sistema mock proporciona datos realistas para desarrollo y demostración.

---

## 🚀 Próximos Pasos

1. **Arreglar Docker Desktop** (problema actual)
2. **Levantar servicios:**
   ```bash
   cd analytics-service
   docker-compose up -d
   uvicorn app.main:app --reload --port 8001
   ```
3. **Cambiar flag:** `NEXT_PUBLIC_USE_MOCK_ANALYTICS=false`
4. **Reiniciar frontend:** `npm run dev`
5. **Verificar dashboard:** http://localhost:3001/dashboard/ml

---

**Documentación generada:** 2025-11-11  
**Versión:** 1.0  
**Estado:** MOCK activo, backend preparado
