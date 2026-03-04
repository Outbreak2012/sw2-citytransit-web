# 🔗 Integración del Microservicio de Analytics

## ✅ Cambios Realizados

### 1. Dashboard ML actualizado (`src/app/dashboard/ml/page.tsx`)

**Antes:** Datos mock estáticos  
**Ahora:** Integración completa con el microservicio de Analytics

#### Características implementadas:

- **Indicador de estado en tiempo real** 
  - Muestra conexión con el servicio de Analytics
  - Estados: Conectado (verde) / Desconectado (rojo) / Conectando (pulsante)

- **KPIs en tiempo real**
  - Pasajeros activos
  - Vehículos operando
  - Ocupación promedio
  - Predicción de demanda
  - Actualización automática cada 30 segundos

- **Métricas de modelos ML/DL**
  - Precisión del modelo LSTM (MAE)
  - Estado de entrenamiento
  - Actualización cada 60 segundos

- **Manejo de errores**
  - Loading states con skeletons animados
  - Mensajes de error claros si el servicio no está disponible
  - Retry automático

### 2. Servicio de Analytics actualizado (`src/services/analytics-service.ts`)

**Interfaces actualizadas para coincidir con el backend real:**

```typescript
// KPIs en tiempo real
interface KPIData {
  active_passengers: number
  active_vehicles: number
  avg_occupancy: number
  predicted_demand: number
  sentiment_score?: number
  timestamp: string
}

// Predicciones LSTM
interface LSTMPrediction {
  timestamp: string
  predicted_passengers: number
  actual_passengers?: number
  confidence_interval: {
    lower: number
    upper: number
  }
  route_id?: string
}

// Análisis de sentimientos
interface SentimentAnalysis {
  id: string
  text: string
  sentiment: 'positive' | 'neutral' | 'negative'
  score: number
  timestamp: string
  source: string
  keywords: string[]
  route_id?: string
  user_id?: string
}

// Segmentación de usuarios (DBSCAN)
interface UserSegment {
  cluster_id: number
  cluster_name: string
  user_count: number
  avg_frequency: number
  avg_spending: number
  preferred_routes: string[]
  characteristics: {
    peak_hours: string[]
    preferred_days: string[]
    user_type: string
    avg_trip_distance: number
  }
}

// Predicción de demanda por hora
interface DemandPrediction {
  hour: string
  predicted_demand: number
  actual_demand?: number
  day_of_week: string
  route_id?: string
  confidence: number
}

// Métricas de modelos
interface ModelMetrics {
  lstm: { 
    mae: number
    rmse: number
    last_trained: string
    status: string 
  }
  bert: { 
    accuracy: number
    f1_score: number
    last_trained: string
    status: string 
  }
  dbscan: { 
    n_clusters: number
    n_outliers: number
    last_run: string 
  }
}
```

### 3. Variables de entorno (`.env.local`)

```bash
NEXT_PUBLIC_API_URL=http://localhost:8080/api
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:8080/graphql
NEXT_PUBLIC_ANALYTICS_API_URL=http://localhost:8001/api/analytics
NEXT_PUBLIC_WS_URL=ws://localhost:8080/ws
NEXT_PUBLIC_ENV=development
```

## 🚀 Endpoints del Microservicio Utilizados

### 1. KPIs en Tiempo Real
```
GET /api/analytics/kpis/realtime
Refetch: cada 30 segundos
```

### 2. Métricas de Modelos
```
GET /api/analytics/models/metrics
Refetch: cada 60 segundos
```

### 3. Predicción LSTM
```
GET /api/analytics/predictions/demand
Params: ruta?, fecha?, diasAdelante?
```

### 4. Predicción por Hora
```
GET /api/analytics/predictions/hourly
Params: fecha?, ruta?
```

### 5. Segmentación de Usuarios (DBSCAN)
```
GET /api/analytics/segmentation/users
```

### 6. Análisis de Sentimientos (BERT)
```
GET /api/analytics/sentiment/analysis
Params: fuente?, fechaInicio?, fechaFin?, sentimiento?
```

### 7. Resumen de Sentimientos
```
GET /api/analytics/sentiment/summary
Params: fechaInicio?, fechaFin?
```

### 8. Outliers
```
GET /api/analytics/segmentation/outliers
```

### 9. Entrenar Modelo LSTM
```
POST /api/analytics/models/lstm/train
Body: { fechaInicio, fechaFin, epochs? }
```

### 10. Reporte Analítico
```
GET /api/analytics/reports/analytics
Params: fechaInicio, fechaFin
```

## 🔄 Flujo de Datos

```
┌─────────────────┐
│   Dashboard ML  │
│   (Frontend)    │
└────────┬────────┘
         │
         │ React Query
         │ (TanStack Query)
         ▼
┌─────────────────┐
│ Analytics       │
│ Service Layer   │
└────────┬────────┘
         │
         │ Axios + JWT Auth
         │
         ▼
┌─────────────────┐
│  FastAPI        │
│  Analytics      │
│  Backend        │
│  :8001          │
└────────┬────────┘
         │
         ▼
┌─────────────────┬─────────────────┐
│   ClickHouse    │    MongoDB      │
│   (OLAP)        │    (Reports)    │
└─────────────────┴─────────────────┘
```

## 📊 Componentes Actualizados

### Vista General (Overview)
- ✅ Estado del servicio en tiempo real
- ✅ Pasajeros activos (live)
- ✅ Vehículos operando (live)
- ✅ Ocupación promedio (live)
- ✅ Predicción de demanda (live)
- ✅ Precisión del modelo LSTM

### Próximos componentes a integrar:
- 🔲 `DemandPredictionChart.tsx` - Usar `getDemandPrediction()`
- 🔲 `LSTMPredictionChart.tsx` - Usar `getHourlyDemandPrediction()`
- 🔲 `SentimentAnalysisDashboard.tsx` - Usar `getSentimentAnalysis()` y `getSentimentSummary()`
- 🔲 `OccupancyMonitor.tsx` - Integrar con WebSocket para datos en tiempo real
- 🔲 `UserSegmentationDashboard.tsx` - Usar `getUserSegmentation()` y `getOutliers()`

## 🧪 Cómo Probar

1. **Asegúrate de que el backend de Analytics esté corriendo:**
   ```bash
   cd analytics-service
   uvicorn main:app --reload --port 8001
   ```

2. **Reinicia el servidor de Next.js** (para cargar las variables de entorno):
   ```bash
   npm run dev
   ```

3. **Abre el dashboard:**
   ```
   http://localhost:3000/dashboard/ml
   ```

4. **Verifica el indicador de estado:**
   - 🟢 Verde = Conectado correctamente
   - 🔴 Rojo = Servicio no disponible
   - 🔵 Pulsante = Conectando...

5. **Revisa los datos en tiempo real:**
   - Los KPIs deben actualizarse cada 30 segundos
   - Las métricas del modelo cada 60 segundos

## 🐛 Debugging

### Si el indicador está en rojo:
1. Verifica que el servicio de Analytics esté corriendo en el puerto 8001
2. Revisa la consola del navegador para ver el error exacto
3. Verifica que `.env.local` tenga la URL correcta
4. Asegúrate de que CORS esté configurado en el backend

### Si los datos no se actualizan:
1. Abre las DevTools → Network → XHR
2. Busca las peticiones a `/api/analytics/`
3. Revisa la respuesta del servidor
4. Verifica que el token JWT esté siendo enviado en los headers

## 📝 Notas Importantes

- Los componentes individuales (Charts) aún usan datos mock
- Necesitarás actualizar cada uno para usar el servicio real
- El servicio usa TanStack Query para cache y refetch automático
- Todos los endpoints requieren autenticación JWT
- Las métricas de modelos pueden estar vacías si los modelos no han sido entrenados

## 🎯 Próximos Pasos

1. ✅ Integrar KPIs en tiempo real - **COMPLETADO**
2. ✅ Agregar indicador de estado del servicio - **COMPLETADO**
3. 🔲 Actualizar `DemandPredictionChart` con datos reales
4. 🔲 Actualizar `LSTMPredictionChart` con datos reales
5. 🔲 Actualizar `SentimentAnalysisDashboard` con datos reales
6. 🔲 Implementar WebSocket para ocupación en tiempo real
7. 🔲 Agregar panel de administración para entrenar modelos
8. 🔲 Implementar descarga de reportes PDF
9. 🔲 Agregar notificaciones de alertas

---

**Última actualización:** 10 de noviembre de 2025  
**Estado:** ✅ Integración inicial completada - Vista General funcionando con datos reales
