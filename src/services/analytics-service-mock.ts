// Mock Service para Analytics - Datos de demostración
// Usar cuando el backend no esté disponible

export interface HourlyDemand {
  hora: number
  demanda_predicha: number
  confianza: number
  demanda_real?: number
}

export interface DemandPrediction {
  fecha: string
  demanda_predicha: number
  limite_inferior: number
  limite_superior: number
  demanda_real?: number
}

export interface SentimentData {
  sentimiento: 'POSITIVO' | 'NEGATIVO' | 'NEUTRO'
  score: number
  texto: string
  fecha: string
  fuente: string
  es_urgente: boolean
}

export interface SentimentSummary {
  total_comentarios: number
  sentimiento_promedio: number
  distribucion: {
    POSITIVO: number
    NEGATIVO: number
    NEUTRO: number
  }
  keywords_frecuentes: Array<{ palabra: string; frecuencia: number }>
  comentarios_urgentes: number
}

// Generar datos mock realistas
const generateHourlyDemand = (): HourlyDemand[] => {
  const data: HourlyDemand[] = []
  const baseHours = [6, 7, 8, 9, 12, 13, 17, 18, 19, 20] // Horas pico
  
  for (let hora = 0; hora < 24; hora++) {
    const isPeak = baseHours.includes(hora)
    const base = isPeak ? 120 : 40
    const variance = Math.random() * 20 - 10
    const demanda = Math.max(10, base + variance)
    
    data.push({
      hora,
      demanda_predicha: Math.round(demanda),
      confianza: 0.75 + Math.random() * 0.2,
      demanda_real: Math.round(demanda + (Math.random() * 10 - 5))
    })
  }
  
  return data
}

const generateDemandPrediction = (routeId: number): DemandPrediction[] => {
  const data: DemandPrediction[] = []
<<<<<<< HEAD
  const now = new Date()
  
  // Generar predicciones por hora para las próximas 24 horas
  for (let i = 0; i < 24; i++) {
    const date = new Date(now)
    date.setHours(now.getHours() + i)
    date.setMinutes(0)
    date.setSeconds(0)
    
    const hour = date.getHours()
    
    // Patrón realista de demanda por hora
    let base = 400
    if (hour >= 6 && hour <= 8) base = 1200 // Pico mañana
    else if (hour >= 12 && hour <= 14) base = 900 // Hora almuerzo
    else if (hour >= 17 && hour <= 20) base = 1400 // Pico tarde
    else if (hour >= 22 || hour <= 5) base = 200 // Noche
    else base = 600 // Resto del día
    
    // Variación por ruta
    const routeMultiplier = 0.8 + (routeId * 0.1)
    const noise = Math.random() * 150 - 75
    
    const demanda = Math.round((base * routeMultiplier) + noise)
    const confidence = 150 + Math.random() * 100
    
    data.push({
      fecha: date.toISOString(),
      demanda_predicha: demanda,
      limite_inferior: Math.round(demanda - confidence),
      limite_superior: Math.round(demanda + confidence),
      demanda_real: i < 3 ? Math.round(demanda + (Math.random() * 50 - 25)) : undefined
=======
  const today = new Date()
  
  for (let i = 0; i < 30; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() + i)
    
    // Patrón semanal: más demanda entre semana, menos en fin de semana
    const dayOfWeek = date.getDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
    const base = isWeekend ? 800 : 1200
    
    const trend = i * 5 // Tendencia creciente
    const seasonal = Math.sin(i / 7 * Math.PI) * 100 // Variación semanal
    const noise = Math.random() * 100 - 50
    
    const demanda = base + trend + seasonal + noise
    const confidence = 200 + Math.random() * 100
    
    data.push({
      fecha: date.toISOString().split('T')[0],
      demanda_predicha: Math.round(demanda),
      limite_inferior: Math.round(demanda - confidence),
      limite_superior: Math.round(demanda + confidence),
      demanda_real: i < 15 ? Math.round(demanda + (Math.random() * 50 - 25)) : undefined
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
    })
  }
  
  return data
}

const generateSentimentData = (): SentimentData[] => {
  const textos = [
    { texto: "Excelente servicio, siempre puntual", sentimiento: 'POSITIVO' as const, score: 0.92 },
    { texto: "El bus llegó tarde nuevamente", sentimiento: 'NEGATIVO' as const, score: 0.78 },
    { texto: "Precio justo y buen servicio", sentimiento: 'POSITIVO' as const, score: 0.85 },
    { texto: "Muy cómodos los asientos", sentimiento: 'POSITIVO' as const, score: 0.88 },
    { texto: "El conductor fue muy amable", sentimiento: 'POSITIVO' as const, score: 0.90 },
    { texto: "Esperé 40 minutos, inaceptable", sentimiento: 'NEGATIVO' as const, score: 0.95 },
    { texto: "La ruta es eficiente", sentimiento: 'POSITIVO' as const, score: 0.82 },
    { texto: "Servicio normal, nada especial", sentimiento: 'NEUTRO' as const, score: 0.65 },
    { texto: "El sistema de pago es confuso", sentimiento: 'NEGATIVO' as const, score: 0.72 },
    { texto: "Gran mejora en los últimos meses", sentimiento: 'POSITIVO' as const, score: 0.87 },
    { texto: "Buses muy llenos en hora pico", sentimiento: 'NEGATIVO' as const, score: 0.80 },
    { texto: "Buena frecuencia de buses", sentimiento: 'POSITIVO' as const, score: 0.84 },
    { texto: "Aire acondicionado no funciona", sentimiento: 'NEGATIVO' as const, score: 0.88 },
    { texto: "Aplicación móvil muy útil", sentimiento: 'POSITIVO' as const, score: 0.91 },
    { texto: "Cumple con lo esperado", sentimiento: 'NEUTRO' as const, score: 0.60 },
  ]
  
  const fuentes = ['App Móvil', 'Redes Sociales', 'Encuesta', 'Portal Web']
  const data: SentimentData[] = []
  
  textos.forEach((item, index) => {
    const date = new Date()
    date.setDate(date.getDate() - index)
    
    data.push({
      ...item,
      fecha: date.toISOString(),
      fuente: fuentes[Math.floor(Math.random() * fuentes.length)],
      es_urgente: item.sentimiento === 'NEGATIVO' && item.score > 0.85
    })
  })
  
  return data
}

const generateSentimentSummary = (): SentimentSummary => {
  return {
    total_comentarios: 156,
    sentimiento_promedio: 0.72,
    distribucion: {
      POSITIVO: 89,
      NEGATIVO: 42,
      NEUTRO: 25
    },
    keywords_frecuentes: [
      { palabra: 'puntual', frecuencia: 45 },
      { palabra: 'servicio', frecuencia: 38 },
      { palabra: 'cómodo', frecuencia: 32 },
      { palabra: 'tarde', frecuencia: 28 },
      { palabra: 'limpio', frecuencia: 24 },
      { palabra: 'amable', frecuencia: 22 },
      { palabra: 'rápido', frecuencia: 20 },
      { palabra: 'espera', frecuencia: 18 }
    ],
    comentarios_urgentes: 8
  }
}

// Mock Analytics Service
export const analyticsServiceMock = {
  // Simular delay de red para realismo
  delay: () => new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 200)),
  
  async getHourlyDemandPrediction(): Promise<HourlyDemand[]> {
    await this.delay()
    return generateHourlyDemand()
  },
  
  async getDemandPrediction(routeId: number): Promise<DemandPrediction[]> {
    await this.delay()
    return generateDemandPrediction(routeId)
  },
  
  async getSentimentAnalysis(): Promise<SentimentData[]> {
    await this.delay()
    return generateSentimentData()
  },
  
  async getSentimentSummary(): Promise<SentimentSummary> {
    await this.delay()
    return generateSentimentSummary()
  },
  
  async checkHealth(): Promise<{ status: string; mode: string }> {
    await this.delay()
    return {
      status: 'healthy',
      mode: 'mock'
    }
  }
}
