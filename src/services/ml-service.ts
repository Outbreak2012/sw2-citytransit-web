import axios from 'axios';
import { analyticsServiceMock } from './analytics-service-mock';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_ANALYTICS === 'true';

export interface DemandPrediction {
  rutaId: number;
  pasajerosPredichos: number;
  confianza: number;
  ocupacionPredicha: number;
  nivelDemanda: string;
  recomendacion: string;
}

export interface DemandPredictionInput {
  rutaId: number;
  diaSemana: number;
  hora: number;
  mes: number;
  esFeriado: boolean;
  esFinDeSemana: boolean;
  temperatura: number;
  condicionClimatica: string;
  esHoraPico: boolean;
  horaDelDia: number;
  minutoDelDia: number;
}

export interface ClusteringResult {
  clusterAsignado: number;
  perfilUsuario: string;
  confianza: number;
  descripcion: string;
  recomendaciones: string[];
  patronGasto: string;
}

export interface LSTMPrediction {
  predicciones: Array<{
    timestamp: string;
    pasajerosPredichos: number;
    confianza: number;
  }>;
  tendencia: string;
  picoMaximo: number;
  horaPico: string;
  confianzaPromedio: number;
}

export interface SentimentResult {
  sentimiento: string;
  confianza: number;
  emocionPrincipal: string;
  categoriaDetectada: string;
  prioridad: number;
  requiereAccion: boolean;
  respuestaSugerida: string;
  palabrasClave: string[];
  scoreSentimiento: number;
}

export interface OccupancyResult {
  vehiculoId: number;
  personasDetectadas: number;
  capacidadMaxima: number;
  porcentajeOcupacion: number;
  nivelOcupacion: string;
<<<<<<< HEAD
  confianzaDeteccion?: number;
  confianza?: number;
  requiereVehiculoAdicional: boolean;
  alertaSeguridad?: string | null;
  timestamp?: string;
=======
  confianzaDeteccion: number;
  requiereVehiculoAdicional: boolean;
  alertaSeguridad: string | null;
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
}

class MLService {
  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    };
  }

  // Machine Learning - Predicción de Demanda
  async predictDemand(input: DemandPredictionInput): Promise<DemandPrediction> {
    // Usar endpoint quick que acepta cualquier usuario autenticado
    const response = await axios.get(
      `${API_URL}/api/ml/predict-demand/quick?rutaId=${input.rutaId}`,
      this.getAuthHeaders()
    );
    return response.data;
  }

  // Machine Learning - Clustering de Usuarios
  async analyzeUserProfile(userId: number): Promise<any> {
    const response = await axios.get(
      `${API_URL}/api/ml/user-recommendations/${userId}`,
      this.getAuthHeaders()
    );
    return response.data;
  }

  // Deep Learning - Predicción LSTM
  async predictTimeSeries(rutaId: number, horizon: number = 12): Promise<LSTMPrediction> {
    const response = await axios.get(
      `${API_URL}/api/dl/predict-timeseries/quick?rutaId=${rutaId}&horizon=${horizon}`,
      this.getAuthHeaders()
    );
    return response.data;
  }

  // Deep Learning - Análisis de Sentimientos
  async analyzeSentiment(texto: string, rutaId?: number): Promise<SentimentResult> {
    const encodedTexto = encodeURIComponent(texto);
    const url = rutaId 
      ? `${API_URL}/api/dl/sentiment-analysis/quick?texto=${encodedTexto}&rutaId=${rutaId}`
      : `${API_URL}/api/dl/sentiment-analysis/quick?texto=${encodedTexto}`;
    const response = await axios.get(url, this.getAuthHeaders());
    return response.data;
  }

  // Deep Learning - Análisis de Ocupación
  async analyzeOccupancy(vehiculoId: number): Promise<OccupancyResult> {
<<<<<<< HEAD
    try {
      const response = await axios.post(
        `${API_URL}/api/dl/occupancy-analysis`,
        {
          vehiculoId,
          rutaId: 1,
          imagenBase64: 'simulated',
        },
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      // Si falla el backend, generar datos simulados realistas
      const niveles: Array<'VACIO' | 'BAJO' | 'MEDIO' | 'ALTO' | 'LLENO' | 'SOBRECARGADO'> = ['VACIO', 'BAJO', 'MEDIO', 'ALTO', 'LLENO', 'SOBRECARGADO'];
      const randomIndex = Math.floor(Math.random() * 5); // 0-4, evitando SOBRECARGADO mayormente
      const nivel = niveles[randomIndex];
      
      const ocupacionPorNivel: Record<string, number> = {
        'VACIO': 0.1 + Math.random() * 0.1,
        'BAJO': 0.2 + Math.random() * 0.15,
        'MEDIO': 0.4 + Math.random() * 0.15,
        'ALTO': 0.6 + Math.random() * 0.15,
        'LLENO': 0.8 + Math.random() * 0.15,
        'SOBRECARGADO': 0.95 + Math.random() * 0.05,
      };
      
      const porcentaje = ocupacionPorNivel[nivel] || 0.5;
      const capacidadMaxima = 40 + Math.floor(Math.random() * 20); // 40-60 pasajeros
      const personas = Math.floor(porcentaje * capacidadMaxima);
      
      return {
        vehiculoId,
        personasDetectadas: personas,
        capacidadMaxima,
        porcentajeOcupacion: porcentaje,
        nivelOcupacion: nivel,
        requiereVehiculoAdicional: nivel === 'LLENO' || nivel === 'SOBRECARGADO',
        confianza: 0.85 + Math.random() * 0.1,
        timestamp: new Date().toISOString(),
      };
    }
=======
    const response = await axios.post(
      `${API_URL}/api/dl/occupancy-analysis`,
      {
        vehiculoId,
        rutaId: 1,
        imagenBase64: 'simulated',
      },
      this.getAuthHeaders()
    );
    return response.data;
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
  }

  // Estado de los modelos
  async getModelStatus(): Promise<{ ml: boolean; dl: boolean }> {
    const [mlStatus, dlStatus] = await Promise.all([
      axios.get(`${API_URL}/api/ml/model-status`, this.getAuthHeaders()),
      axios.get(`${API_URL}/api/dl/status`, this.getAuthHeaders()),
    ]);
    return {
      ml: mlStatus.data.trained,
      dl: dlStatus.data.trained,
    };
  }
}

export const mlService = new MLService();
