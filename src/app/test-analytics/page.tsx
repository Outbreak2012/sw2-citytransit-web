'use client';

import { useState } from 'react';
import axios from 'axios';

const ANALYTICS_URL = 'http://localhost:8001';
const BACKEND_URL = 'http://localhost:8080';

export default function TestAnalyticsPage() {
  const [token, setToken] = useState('');
  const [demandResult, setDemandResult] = useState<any>(null);
  const [sentimentResult, setSentimentResult] = useState<any>(null);
  const [kpisResult, setKpisResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Función para obtener token
  const getToken = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${BACKEND_URL}/api/auth/register`, {
        nombreCompleto: 'Usuario Test Analytics',
        email: `test${Date.now()}@test.com`,
        password: 'password123',
        telefono: '1234567890'
      });
      
      const accessToken = response.data.accessToken;
      setToken(accessToken);
      setError('✅ Token obtenido exitosamente');
    } catch (err: any) {
      setError(`Error obteniendo token: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Test 1: Predicción de Demanda
  const testDemandPrediction = async () => {
    if (!token) {
      setError('⚠️ Primero obtén un token');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await axios.post(
        `${ANALYTICS_URL}/api/v1/analytics/demand/predict`,
        {
          route_id: 1,
          hours_ahead: 24,
          include_weather: true,
          include_events: true
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      setDemandResult(response.data);
      setError('✅ Predicción de demanda exitosa');
    } catch (err: any) {
      setError(`Error en predicción: ${err.response?.data?.detail || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Test 2: Análisis de Sentimientos
  const testSentimentAnalysis = async () => {
    if (!token) {
      setError('⚠️ Primero obtén un token');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await axios.post(
        `${ANALYTICS_URL}/api/v1/analytics/sentiment/analyze`,
        {
          text: 'El servicio de transporte es excelente, muy puntual y cómodo',
          source: 'web',
          user_id: 1
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      setSentimentResult(response.data);
      setError('✅ Análisis de sentimiento exitoso');
    } catch (err: any) {
      setError(`Error en sentimiento: ${err.response?.data?.detail || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Test 3: KPIs Dashboard
  const testKPIs = async () => {
    if (!token) {
      setError('⚠️ Primero obtén un token');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await axios.get(
        `${ANALYTICS_URL}/api/v1/reports/kpis`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      setKpisResult(response.data);
      setError('✅ KPIs obtenidos exitosamente');
    } catch (err: any) {
      setError(`Error en KPIs: ${err.response?.data?.detail || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🧪 Test Analytics Service
          </h1>
          <p className="text-gray-600 mb-6">
            Prueba los endpoints del microservicio Analytics (Puerto 8001)
          </p>

          {/* Estado del token */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-gray-700">Token JWT:</span>
                <p className="text-xs text-gray-500 mt-1">
                  {token ? `${token.substring(0, 50)}...` : 'No disponible'}
                </p>
              </div>
              <button
                onClick={getToken}
                disabled={loading}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? '⏳ Obteniendo...' : '🔑 Obtener Token'}
              </button>
            </div>
          </div>

          {/* Mensajes de error/éxito */}
          {error && (
            <div className={`rounded-lg p-4 mb-6 ${
              error.includes('✅') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
            }`}>
              {error}
            </div>
          )}

          {/* Botones de prueba */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <button
              onClick={testDemandPrediction}
              disabled={loading || !token}
              className="p-6 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
            >
              <div className="text-4xl mb-2">📊</div>
              <div className="font-bold">Predicción Demanda</div>
              <div className="text-sm opacity-90">LSTM Forecast</div>
            </button>

            <button
              onClick={testSentimentAnalysis}
              disabled={loading || !token}
              className="p-6 bg-purple-500 text-white rounded-xl hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
            >
              <div className="text-4xl mb-2">💬</div>
              <div className="font-bold">Análisis Sentimiento</div>
              <div className="text-sm opacity-90">BERT Analysis</div>
            </button>

            <button
              onClick={testKPIs}
              disabled={loading || !token}
              className="p-6 bg-green-500 text-white rounded-xl hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
            >
              <div className="text-4xl mb-2">📈</div>
              <div className="font-bold">KPIs Dashboard</div>
              <div className="text-sm opacity-90">Metrics</div>
            </button>
          </div>
        </div>

        {/* Resultados */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Demanda */}
          {demandResult && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <span className="text-2xl mr-2">📊</span>
                Predicción Demanda
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Ruta ID:</span>
                  <span className="text-lg font-bold text-blue-600">{demandResult.route_id}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Predicciones:</span>
                  <span className="text-lg font-bold text-blue-600">{demandResult.predictions?.length || 0}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Confianza:</span>
                  <span className="text-lg font-bold text-blue-600">
                    {(demandResult.confidence_score * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Modelo:</span>
                  <span className="text-xs text-gray-600">{demandResult.model_version}</span>
                </div>
                {demandResult.predictions && demandResult.predictions.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs text-gray-500 mb-2">Primeras 3 predicciones:</p>
                    {demandResult.predictions.slice(0, 3).map((pred: any, idx: number) => (
                      <div key={idx} className="text-xs p-2 bg-gray-50 rounded mb-1">
                        Hora {pred.hour}: {pred.predicted_demand?.toFixed(1) || 'N/A'} pasajeros
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Sentimiento */}
          {sentimentResult && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <span className="text-2xl mr-2">💬</span>
                Sentimiento
              </h3>
              <div className="space-y-3">
                <div className={`p-4 rounded-lg text-center ${
                  sentimentResult.sentiment === 'POSITIVE' ? 'bg-green-100' :
                  sentimentResult.sentiment === 'NEGATIVE' ? 'bg-red-100' : 'bg-gray-100'
                }`}>
                  <div className="text-3xl mb-2">
                    {sentimentResult.sentiment === 'POSITIVE' ? '😊' :
                     sentimentResult.sentiment === 'NEGATIVE' ? '😞' : '😐'}
                  </div>
                  <div className="font-bold text-lg">
                    {sentimentResult.sentiment}
                  </div>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Confianza:</span>
                  <span className="text-lg font-bold text-purple-600">
                    {(sentimentResult.confidence_score * 100).toFixed(1)}%
                  </span>
                </div>
                {sentimentResult.scores && (
                  <div className="space-y-2 mt-4">
                    <div className="flex justify-between text-xs">
                      <span>Positivo:</span>
                      <span className="text-green-600 font-medium">
                        {(sentimentResult.scores.positive * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span>Neutral:</span>
                      <span className="text-gray-600 font-medium">
                        {(sentimentResult.scores.neutral * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span>Negativo:</span>
                      <span className="text-red-600 font-medium">
                        {(sentimentResult.scores.negative * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* KPIs */}
          {kpisResult && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <span className="text-2xl mr-2">📈</span>
                KPIs
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Pasajeros:</span>
                  <span className="text-lg font-bold text-green-600">
                    {kpisResult.total_passengers?.toLocaleString() || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Ingresos:</span>
                  <span className="text-lg font-bold text-green-600">
                    ${kpisResult.total_revenue?.toLocaleString() || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Ocupación:</span>
                  <span className="text-lg font-bold text-green-600">
                    {(kpisResult.avg_occupancy * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Rutas:</span>
                  <span className="text-lg font-bold text-green-600">
                    {kpisResult.routes_active || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Hora Pico:</span>
                  <span className="text-lg font-bold text-green-600">
                    {kpisResult.peak_hour}:00
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Satisfacción:</span>
                  <span className="text-lg font-bold text-green-600">
                    {(kpisResult.sentiment_avg * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Link a documentación */}
        <div className="mt-8 text-center">
          <a
            href="http://localhost:8001/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-lg"
          >
            <span className="mr-2">📚</span>
            Ver Documentación Completa de la API
          </a>
        </div>
      </div>
    </div>
  );
}
