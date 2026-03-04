/**
 * On-Device ML Service
 * Ejecuta modelos de ML localmente en el dispositivo móvil
 * Conecta con el analytics-service para obtener predicciones offline
 */

import { Capacitor } from '@capacitor/core';

export interface DemandPrediction {
  route_id: number;
  predicted_demand: number;
  confidence: number;
  timestamp: string;
}

export interface SentimentAnalysis {
  text: string;
  sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  confidence_score: number;
  method: 'transformers' | 'rules' | 'empty';
}

export interface UserSegment {
  user_id: number;
  cluster: number;
  cluster_name: string;
  features: number[];
}

/**
 * Servicio de ML on-device
 * En producción, usaría TensorFlow Lite para ejecutar modelos optimizados localmente
 * Por ahora, cachea resultados del analytics-service para uso offline
 */
class OnDeviceMLService {
  private isNativePlatform = Capacitor.isNativePlatform();
  private apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
  
  // Cache local
  private demandCache: Map<string, DemandPrediction> = new Map();
  private sentimentCache: Map<string, SentimentAnalysis> = new Map();
  private segmentCache: Map<number, UserSegment> = new Map();
  
  // Flags de disponibilidad offline
  private modelsLoaded = false;

  // ==================== INICIALIZACIÓN ====================

  /**
   * Inicializa el servicio y precarga datos importantes
   */
  async initialize(): Promise<void> {
    console.log('Initializing On-Device ML Service...');
    
    // En producción, cargaría modelos TFLite aquí
    // await this.loadTFLiteModels();
    
    // Por ahora, precarga datos del servidor para cache offline
    await this.preloadCriticalData();
    
    this.modelsLoaded = true;
  }

  /**
   * Precarga datos críticos para uso offline
   */
  private async preloadCriticalData(): Promise<void> {
    try {
      // Precargar predicciones de demanda para rutas principales
      const routes = [1, 2, 3, 4, 5]; // IDs de rutas más usadas
      
      for (const routeId of routes) {
        await this.predictDemand(routeId, new Date());
      }
      
      console.log('Critical data preloaded for offline use');
    } catch (error) {
      console.error('Error preloading data:', error);
    }
  }

  // ==================== PREDICCIÓN DE DEMANDA ====================

  /**
   * Predice demanda para una ruta
   * Usa cache si está offline, sino consulta al servidor
   */
  async predictDemand(
    routeId: number,
    datetime: Date,
    useCache: boolean = false
  ): Promise<DemandPrediction> {
    const cacheKey = `${routeId}_${datetime.toISOString().split('T')[0]}`;
    
    // Si pide cache o estamos offline, usar cache
    if (useCache || !navigator.onLine) {
      const cached = this.demandCache.get(cacheKey);
      if (cached) {
        return cached;
      }
    }

    // Consultar al servidor
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${this.apiUrl}/analytics/demand/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({
          route_id: routeId,
          datetime: datetime.toISOString(),
          steps_ahead: 1
        })
      });

      if (!response.ok) {
        throw new Error('Demand prediction failed');
      }

      const data = await response.json();
      const prediction: DemandPrediction = {
        route_id: routeId,
        predicted_demand: data.predicted_demand || data.prediction || 0,
        confidence: data.confidence || 0.85,
        timestamp: new Date().toISOString()
      };

      // Cachear resultado
      this.demandCache.set(cacheKey, prediction);
      
      return prediction;
    } catch (error) {
      console.error('Error predicting demand:', error);
      
      // Retornar cache o estimación básica
      const cached = this.demandCache.get(cacheKey);
      if (cached) return cached;
      
      return {
        route_id: routeId,
        predicted_demand: 50, // Estimación conservadora
        confidence: 0.5,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Predice demanda para múltiples rutas
   */
  async batchPredictDemand(
    routes: number[],
    datetime: Date
  ): Promise<DemandPrediction[]> {
    const predictions = await Promise.all(
      routes.map(routeId => this.predictDemand(routeId, datetime))
    );
    return predictions;
  }

  // ==================== ANÁLISIS DE SENTIMIENTO ====================

  /**
   * Analiza sentimiento de texto
   * Usa cache si está offline
   */
  async analyzeSentiment(
    text: string,
    useCache: boolean = false
  ): Promise<SentimentAnalysis> {
    const cacheKey = text.toLowerCase().trim();
    
    if (useCache || !navigator.onLine) {
      const cached = this.sentimentCache.get(cacheKey);
      if (cached) return cached;
    }

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${this.apiUrl}/analytics/sentiment/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ text })
      });

      if (!response.ok) {
        throw new Error('Sentiment analysis failed');
      }

      const data = await response.json();
      const analysis: SentimentAnalysis = {
        text,
        sentiment: data.sentiment || 'NEUTRAL',
        confidence_score: data.confidence_score || 0.5,
        method: data.method || 'rules'
      };

      // Cachear
      this.sentimentCache.set(cacheKey, analysis);
      
      return analysis;
    } catch (error) {
      console.error('Error analyzing sentiment:', error);
      
      // Análisis básico offline usando reglas simples
      return this.simpleOfflineSentiment(text);
    }
  }

  /**
   * Análisis de sentimiento offline simple basado en reglas
   */
  private simpleOfflineSentiment(text: string): SentimentAnalysis {
    const lowerText = text.toLowerCase();
    
    const positiveWords = ['excelente', 'bueno', 'genial', 'rápido', 'limpio', 'puntual'];
    const negativeWords = ['malo', 'pésimo', 'lento', 'sucio', 'tarde', 'nunca'];
    
    let score = 0;
    positiveWords.forEach(word => {
      if (lowerText.includes(word)) score += 1;
    });
    negativeWords.forEach(word => {
      if (lowerText.includes(word)) score -= 1;
    });
    
    let sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL' = 'NEUTRAL';
    if (score > 0) sentiment = 'POSITIVE';
    if (score < 0) sentiment = 'NEGATIVE';
    
    return {
      text,
      sentiment,
      confidence_score: Math.min(Math.abs(score) * 0.3, 0.9),
      method: 'rules'
    };
  }

  // ==================== SEGMENTACIÓN DE USUARIOS ====================

  /**
   * Obtiene el segmento de un usuario
   */
  async getUserSegment(userId: number): Promise<UserSegment | null> {
    if (!navigator.onLine) {
      return this.segmentCache.get(userId) || null;
    }

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${this.apiUrl}/analytics/segmentation/user/${userId}`, {
        method: 'GET',
        headers: {
          'Authorization': token ? `Bearer ${token}` : ''
        }
      });

      if (!response.ok) {
        throw new Error('User segment fetch failed');
      }

      const data = await response.json();
      const segment: UserSegment = {
        user_id: userId,
        cluster: data.cluster || 0,
        cluster_name: data.cluster_name || 'Usuario Regular',
        features: data.features || []
      };

      this.segmentCache.set(userId, segment);
      
      return segment;
    } catch (error) {
      console.error('Error getting user segment:', error);
      return this.segmentCache.get(userId) || null;
    }
  }

  // ==================== UTILIDADES ====================

  /**
   * Limpia el cache de predicciones antiguas
   */
  clearOldCache(daysOld: number = 7): void {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    // Limpiar demandCache
    this.demandCache.forEach((value, key) => {
      const timestamp = new Date(value.timestamp);
      if (timestamp < cutoffDate) {
        this.demandCache.delete(key);
      }
    });

    console.log(`Cleared cache older than ${daysOld} days`);
  }

  /**
   * Obtiene estadísticas del cache
   */
  getCacheStats(): {
    demand: number;
    sentiment: number;
    segments: number;
    modelsLoaded: boolean;
  } {
    return {
      demand: this.demandCache.size,
      sentiment: this.sentimentCache.size,
      segments: this.segmentCache.size,
      modelsLoaded: this.modelsLoaded
    };
  }

  /**
   * Verifica si está en modo offline
   */
  isOffline(): boolean {
    return !navigator.onLine;
  }

  /**
   * Precarga predicciones para un rango de fechas
   */
  async preloadDemandForRoute(routeId: number, days: number = 7): Promise<void> {
    const predictions: Promise<DemandPrediction>[] = [];
    
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      predictions.push(this.predictDemand(routeId, date));
    }

    await Promise.all(predictions);
    console.log(`Preloaded ${days} days of demand predictions for route ${routeId}`);
  }

  /**
   * Exporta cache para almacenamiento persistente
   */
  exportCache(): string {
    const cacheData = {
      demand: Array.from(this.demandCache.entries()),
      sentiment: Array.from(this.sentimentCache.entries()),
      segments: Array.from(this.segmentCache.entries()),
      timestamp: new Date().toISOString()
    };

    return JSON.stringify(cacheData);
  }

  /**
   * Importa cache desde almacenamiento persistente
   */
  importCache(cacheJson: string): boolean {
    try {
      const cacheData = JSON.parse(cacheJson);
      
      this.demandCache = new Map(cacheData.demand);
      this.sentimentCache = new Map(cacheData.sentiment);
      this.segmentCache = new Map(cacheData.segments);
      
      console.log('Cache imported successfully');
      return true;
    } catch (error) {
      console.error('Error importing cache:', error);
      return false;
    }
  }
}

// Singleton
export const onDeviceMLService = new OnDeviceMLService();
