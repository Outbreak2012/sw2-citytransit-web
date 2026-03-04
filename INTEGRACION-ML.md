# 🚀 Integración de Analytics & ML Service

## Descripción

Este frontend está integrado con el servicio de Analytics & Reporting construido en Python/FastAPI que proporciona:

### 🧠 Machine Learning & Deep Learning
- **LSTM**: Predicción de demanda de pasajeros con series temporales
- **BERT**: Análisis de sentimientos NLP en feedback de usuarios
- **DBSCAN**: Segmentación y clustering de usuarios

### 📊 Bases de Datos
- **ClickHouse**: OLAP para queries analíticas rápidas
- **MongoDB**: Almacenamiento flexible de reportes

## 🎯 Componentes Creados

### 1. Servicio de Analytics (`/services/analytics-service.ts`)
```typescript
// KPIs en tiempo real
await analyticsService.getRealtimeKPIs()

// Predicciones LSTM
await analyticsService.getDemandPrediction({ diasAdelante: 7 })

// Análisis de sentimientos BERT
await analyticsService.getSentimentAnalysis()

// Segmentación DBSCAN
await analyticsService.getUserSegmentation()
```

### 2. Componentes Visuales

#### 📈 LSTMPredictionChart
- Gráfico de área con predicciones vs datos reales
- Métricas de precisión y tendencias
- Selector de rango de días

#### 💬 SentimentAnalysisDashboard
- Distribución de sentimientos (Positivo/Neutral/Negativo)
- Gráfico circular y barras de progreso
- Lista de comentarios recientes analizados
- Palabras clave extraídas

#### 👥 UserSegmentationDashboard
- Visualización de clusters DBSCAN
- Gráficos de barras y radar
- Detalles de cada segmento (frecuencia, gasto, rutas preferidas)
- Detección de outliers (usuarios anómalos)

### 3. Dashboard ML (`/dashboard/ml`)
- Tabs con todos los modelos de ML/DL
- Métricas de estado de los modelos
- Información del stack tecnológico

## 📋 Configuración

### 1. Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
NEXT_PUBLIC_ANALYTICS_API_URL=http://localhost:8001/api/analytics
NEXT_PUBLIC_WS_URL=ws://localhost:8080/ws
```

### 2. Endpoints del Backend (Python/FastAPI)

El servicio espera los siguientes endpoints en `http://localhost:8001/api/analytics`:

#### KPIs
```
GET /kpis/realtime
```

#### Predicciones LSTM
```
GET /predictions/demand?diasAdelante=7
GET /predictions/hourly?fecha=2025-11-10
```

#### Sentimientos BERT
```
GET /sentiment/analysis?fechaInicio=...&fechaFin=...
GET /sentiment/summary?fechaInicio=...&fechaFin=...
```

#### Segmentación DBSCAN
```
GET /segmentation/users
GET /segmentation/outliers
```

#### Métricas de Modelos
```
GET /models/metrics
POST /models/lstm/train
```

#### Reportes
```
GET /reports/analytics?fechaInicio=...&fechaFin=...
```

## 🔌 Estructura de Datos Esperada

### LSTM Prediction
```typescript
interface LSTMPrediction {
  fecha: string
  prediccion: number
  real?: number
  confianza: number
}
```

### Sentiment Analysis
```typescript
interface SentimentAnalysis {
  id: string
  texto: string
  sentimiento: 'positivo' | 'neutral' | 'negativo'
  score: number
  fecha: string
  fuente: string
  palabrasClave: string[]
}
```

### User Segment
```typescript
interface UserSegment {
  segmento: string
  cantidad: number
  frecuenciaPromedio: number
  gastoPromedio: number
  rutasPreferidas: string[]
  caracteristicas: {
    horarioPico: string
    diasPreferidos: string[]
    tipoUsuario: string
  }
}
```

## 🎨 Características del UI

### Tema Pastel Profesional
- ✅ Modo claro/oscuro
- ✅ Colores pasteles suaves
- ✅ Animaciones fluidas
- ✅ Responsive design
- ✅ Glassmorphism effects

### Visualizaciones
- 📊 Recharts para gráficos interactivos
- 🎯 Gráficos de área, barras, radar y circular
- 🌈 Gradientes y colores personalizados
- ⚡ Actualizaciones en tiempo real

## 🚀 Uso

### 1. Instalar Dependencias
```bash
npm install
```

### 2. Configurar Variables de Entorno
```bash
cp .env.local.example .env.local
# Edita .env.local con tus URLs
```

### 3. Levantar el Proyecto
```bash
npm run dev
```

### 4. Acceder al Dashboard ML
Navega a: `http://localhost:3000/dashboard/ml`

## 📊 Navegación

1. **Dashboard Principal** (`/dashboard`)
   - Vista general con KPIs
   - Acceso rápido a secciones

2. **ML & Deep Learning** (`/dashboard/ml`)
   - LSTM Prediction: Predicción de series temporales
   - Demand Forecast: Demanda por hora/día
   - Sentiment Analysis: Análisis NLP de comentarios
   - User Segmentation: Clustering DBSCAN
   - Real-time Occupancy: Monitoreo en vivo

## 🔧 Personalización

### Agregar Nuevas Métricas
1. Agrega el método en `/services/analytics-service.ts`
2. Crea el componente visual en `/components/dashboard/`
3. Importa y usa en `/app/dashboard/ml/page.tsx`

### Cambiar Colores
Edita `/tailwind.config.ts` para modificar la paleta de colores.

## 📝 Notas Importantes

### Backend Requirements
- Python 3.9+
- FastAPI
- TensorFlow/Keras para LSTM
- HuggingFace Transformers para BERT
- Scikit-learn para DBSCAN
- ClickHouse para analytics
- MongoDB para reportes

### CORS
Asegúrate de que el backend de FastAPI tenga CORS configurado:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Autenticación
Los requests incluyen automáticamente el token JWT en el header `Authorization`.

## 🎯 Próximos Pasos

1. **Implementar el backend de Analytics en Python/FastAPI**
2. **Configurar ClickHouse y MongoDB**
3. **Entrenar modelos LSTM y BERT**
4. **Configurar DBSCAN para segmentación**
5. **Poblar con datos reales**
6. **Implementar WebSockets para actualizaciones en tiempo real**

## 🐛 Troubleshooting

### Error: "Cannot connect to analytics service"
- Verifica que el backend esté corriendo en `http://localhost:8001`
- Revisa las variables de entorno en `.env.local`
- Verifica CORS en el backend

### Gráficos no se muestran
- Verifica que los datos del backend tengan el formato correcto
- Revisa la consola del navegador para errores
- Asegúrate de que `recharts` esté instalado

### Tema oscuro no funciona
- Limpia el localStorage: `localStorage.clear()`
- Recarga la página
- Verifica que `next-themes` esté configurado

---

✨ **¡Frontend listo para integrarse con el servicio de Analytics & ML de Python!**

📧 **Contacto**: Para soporte o preguntas sobre la integración.
