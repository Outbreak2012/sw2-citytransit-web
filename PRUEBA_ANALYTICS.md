# 🧪 Guía de Prueba - Analytics Service desde Frontend

## 🎯 Página de Prueba Creada

**URL:** http://localhost:3001/test-analytics

## ✅ Servicios Necesarios

Asegúrate de tener corriendo:

1. ✅ **Backend Java** (puerto 8080)
2. ✅ **Analytics Service** (puerto 8001) 
3. ✅ **Frontend Next.js** (puerto 3001)

## 📋 Instrucciones de Prueba

### 1. Obtener Token JWT
1. Haz clic en el botón **"🔑 Obtener Token"**
2. Se creará un usuario de prueba y obtendrás un JWT
3. El token se mostrará (truncado) en la interfaz

### 2. Probar Predicción de Demanda
1. Haz clic en el botón **"📊 Predicción Demanda"**
2. Envía una petición POST a `/api/v1/analytics/demand/predict`
3. Verás:
   - Route ID
   - Número de predicciones (24 horas)
   - Nivel de confianza
   - Modelo utilizado
   - Primeras 3 predicciones con valores

### 3. Probar Análisis de Sentimientos
1. Haz clic en el botón **"💬 Análisis Sentimiento"**
2. Analiza el texto: "El servicio es excelente..."
3. Verás:
   - Sentimiento: POSITIVO/NEUTRAL/NEGATIVO
   - Emoji correspondiente
   - Confianza del análisis
   - Scores detallados (positivo, neutral, negativo)

### 4. Probar KPIs Dashboard
1. Haz clic en el botón **"📈 KPIs Dashboard"**
2. Obtiene métricas del sistema
3. Verás:
   - Total de pasajeros
   - Ingresos totales
   - Ocupación promedio
   - Rutas activas
   - Hora pico
   - Satisfacción promedio

## 🎨 Características de la Interfaz

### Visual
- ✅ Diseño moderno con Tailwind CSS
- ✅ Gradientes y sombras
- ✅ Botones interactivos con estados
- ✅ Cards con resultados en tiempo real
- ✅ Indicadores visuales de éxito/error
- ✅ Responsive design

### Funcional
- ✅ Manejo automático de JWT
- ✅ Estados de loading
- ✅ Mensajes de error claros
- ✅ Validación de token antes de llamar APIs
- ✅ Visualización de resultados en tiempo real

## 🔍 Qué Estás Probando

### Endpoint 1: Demand Prediction
```typescript
POST /api/v1/analytics/demand/predict
Body: {
  route_id: 1,
  hours_ahead: 24,
  include_weather: true,
  include_events: true
}
```

**Respuesta esperada:**
- Lista de 24 predicciones (una por hora)
- Nivel de confianza del modelo
- Versión del modelo utilizado
- Timestamp de generación

### Endpoint 2: Sentiment Analysis
```typescript
POST /api/v1/analytics/sentiment/analyze
Body: {
  text: "El servicio es excelente...",
  source: "web",
  user_id: 1
}
```

**Respuesta esperada:**
- Sentimiento clasificado (POSITIVE/NEUTRAL/NEGATIVE)
- Score de confianza
- Scores detallados por categoría

### Endpoint 3: KPIs Dashboard
```typescript
GET /api/v1/reports/kpis
```

**Respuesta esperada:**
- Métricas agregadas del sistema
- Valores actuales de KPIs
- Datos generados en tiempo real

## 🛠️ Troubleshooting

### Error: "Primero obtén un token"
- Solución: Haz clic en "🔑 Obtener Token" primero

### Error: "Network Error" o "CORS"
- Verifica que Analytics esté en puerto 8001
- Verifica que Backend Java esté en puerto 8080
- CORS ya está configurado en Analytics

### Error: "401 Unauthorized"
- El token ha expirado
- Obtén un nuevo token
- Verifica que JWT_SECRET sea el mismo en backend y analytics

### No se muestran resultados
- Abre la consola del navegador (F12)
- Verifica los errores en la pestaña Console
- Revisa las respuestas en la pestaña Network

## 🎯 Siguientes Pasos

### Integrar en Dashboard Real
Ahora que confirmaste que funciona, puedes integrar estos servicios en:

1. **Dashboard de Admin** (`/admin/dashboard`)
   - KPIs en tiempo real
   - Gráficos de predicción
   - Análisis de sentimientos

2. **Página de Rutas** (`/rutas`)
   - Predicción de demanda por ruta
   - Ocupación esperada
   - Recomendaciones

3. **Feedback de Usuarios** (`/feedback`)
   - Análisis automático de comentarios
   - Clasificación de sentimientos
   - Tendencias de satisfacción

### Visualizaciones Adicionales
El Analytics Service también provee:

- `GET /api/v1/analytics/demand/trends` - Tendencias históricas
- `GET /api/v1/analytics/sentiment/summary` - Resumen de sentimientos
- `GET /api/v1/analytics/users/clusters` - Segmentación de usuarios
- `GET /api/v1/reports/dashboard` - Dashboard completo

## 📊 Datos de Prueba

El servicio Analytics funciona en **modo híbrido**:

1. **Si ClickHouse tiene datos:** Los usa automáticamente
2. **Si ClickHouse está vacío:** Genera datos sintéticos realistas

Los datos sintéticos incluyen:
- Patrones horarios (horas pico: 7-8, 17-18)
- Variación días laborables vs fin de semana
- Eventos y festivos simulados
- Temperatura y clima simulado

## 🎉 ¡Listo para Probar!

Abre http://localhost:3001/test-analytics y empieza a probar los servicios de ML/Analytics.

Todos los endpoints están documentados en: http://localhost:8001/docs
