'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import DemandPredictionChart from '@/components/dashboard/DemandPredictionChart';
import LSTMPredictionChart from '@/components/dashboard/LSTMPredictionChart';
import SentimentAnalysisDashboard from '@/components/dashboard/SentimentAnalysisDashboard';
import OccupancyMonitor from '@/components/dashboard/OccupancyMonitor';
<<<<<<< HEAD
import UserSegmentationDashboard from '@/components/dashboard/UserSegmentationDashboard';
import AlertsDashboard from '@/components/dashboard/AlertsDashboard';
import PredictionHistoryDashboard from '@/components/dashboard/PredictionHistoryDashboard';
import RealtimeKPIDashboard from '@/components/dashboard/RealtimeKPIDashboard';
import { Brain, TrendingUp, MessageSquare, Camera, BarChart3, Activity, AlertCircle, Users, Bell, Download, History } from 'lucide-react';
import { analyticsService } from '@/services/analytics-service';

type Tab = 'overview' | 'demand' | 'lstm' | 'sentiment' | 'occupancy' | 'segmentation' | 'alerts' | 'history';
=======
import { Brain, TrendingUp, MessageSquare, Camera, BarChart3, Activity, AlertCircle } from 'lucide-react';
import { analyticsService } from '@/services/analytics-service';

type Tab = 'overview' | 'demand' | 'lstm' | 'sentiment' | 'occupancy';
>>>>>>> fabac0f2f74003604ab000659c087738b2354031

export default function MLDashboardPage() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  // Query para obtener KPIs en tiempo real
  const { data: kpiData, isLoading: kpiLoading, error: kpiError } = useQuery({
    queryKey: ['realtime-kpis'],
    queryFn: () => analyticsService.getRealtimeKPIs(),
    refetchInterval: 30000, // Actualizar cada 30 segundos
  });

  // Query para obtener métricas de modelos
  const { data: modelMetrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['model-metrics'],
    queryFn: () => analyticsService.getModelMetrics(),
    refetchInterval: 60000, // Actualizar cada minuto
  });

  const tabs = [
    { id: 'overview' as Tab, name: 'Vista General', icon: BarChart3 },
    { id: 'demand' as Tab, name: 'Predicción Demanda', icon: TrendingUp },
    { id: 'lstm' as Tab, name: 'LSTM (Series)', icon: Brain },
    { id: 'sentiment' as Tab, name: 'Sentimientos', icon: MessageSquare },
    { id: 'occupancy' as Tab, name: 'Ocupación', icon: Camera },
<<<<<<< HEAD
    { id: 'segmentation' as Tab, name: 'Segmentación', icon: Users },
    { id: 'alerts' as Tab, name: 'Alertas', icon: Bell },
    { id: 'history' as Tab, name: 'Historial', icon: History },
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">🧠 Machine Learning & Deep Learning Dashboard</h1>
              <p className="text-blue-100">
                Sistema de inteligencia artificial para CityTransit - Santa Cruz de la Sierra, Bolivia
              </p>
            </div>
            
            {/* Indicador de estado del servicio */}
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg">
              <div className={`w-2 h-2 rounded-full ${kpiError ? 'bg-red-400' : 'bg-green-400'} ${kpiLoading ? 'animate-pulse' : ''}`} />
              <span className="text-sm font-medium">
                {kpiError ? 'Servicio desconectado' : kpiLoading ? 'Conectando...' : 'Analytics Service'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto">
          <nav className="flex space-x-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 px-6 py-4 font-medium text-sm whitespace-nowrap
                    transition-colors border-b-2
                    ${
                      activeTab === tab.id
                        ? 'border-blue-600 text-blue-600 bg-blue-50'
                        : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
<<<<<<< HEAD
            {/* KPIs en Tiempo Real */}
            <RealtimeKPIDashboard />
            
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Resumen de Modelos de IA
              </h2>
              <p className="text-gray-600 mb-6">
                Dashboard integrado con 5 modelos de Machine Learning y Deep Learning calibrados
                para los patrones de transporte público de Santa Cruz de la Sierra.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Predicción de Demanda */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 cursor-pointer hover:shadow-lg transition"
                     onClick={() => setActiveTab('demand')}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-blue-600 text-white p-3 rounded-lg">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">Predicción de Demanda</h3>
                      <p className="text-sm text-gray-600">Machine Learning</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-3">
                    Regresión lineal múltiple con 10 features para predecir pasajeros por hora.
                  </p>
<<<<<<< HEAD
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-600">10,000+ transacciones</span>
                    <span className="bg-blue-600 text-white px-2 py-1 rounded-full font-semibold">85% ✓</span>
                  </div>
                  <div className="mt-2 h-2 bg-blue-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{width: '85%'}}></div>
=======
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">Modelo: OLS Regression</span>
                    <span className="text-blue-600 font-semibold">30% ML</span>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                  </div>
                </div>

                {/* LSTM */}
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 cursor-pointer hover:shadow-lg transition"
                     onClick={() => setActiveTab('lstm')}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-purple-600 text-white p-3 rounded-lg">
                      <Brain className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">Predicción LSTM</h3>
                      <p className="text-sm text-gray-600">Deep Learning</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-3">
                    Red neuronal LSTM de 2 capas para series temporales con horizonte de 12 horas.
                  </p>
<<<<<<< HEAD
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-600">Modelo entrenado</span>
                    <span className="bg-purple-600 text-white px-2 py-1 rounded-full font-semibold">90% ✓</span>
                  </div>
                  <div className="mt-2 h-2 bg-purple-200 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-600 rounded-full" style={{width: '90%'}}></div>
=======
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">Arquitectura: 50-50-1</span>
                    <span className="text-purple-600 font-semibold">20% DL</span>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                  </div>
                </div>

                {/* Sentimientos */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 cursor-pointer hover:shadow-lg transition"
                     onClick={() => setActiveTab('sentiment')}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-green-600 text-white p-3 rounded-lg">
                      <MessageSquare className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">Análisis de Sentimientos</h3>
                      <p className="text-sm text-gray-600">NLP Español</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-3">
<<<<<<< HEAD
                    Procesamiento de lenguaje natural con 492 comentarios analizados.
                  </p>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-600">API + MongoDB activos</span>
                    <span className="bg-green-600 text-white px-2 py-1 rounded-full font-semibold">95% ✓</span>
                  </div>
                  <div className="mt-2 h-2 bg-green-200 rounded-full overflow-hidden">
                    <div className="h-full bg-green-600 rounded-full" style={{width: '95%'}}></div>
=======
                    Procesamiento de lenguaje natural con 30+ keywords en español boliviano.
                  </p>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">4 emociones detectadas</span>
                    <span className="text-green-600 font-semibold">20% DL</span>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                  </div>
                </div>

                {/* Computer Vision */}
                <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg p-6 cursor-pointer hover:shadow-lg transition"
                     onClick={() => setActiveTab('occupancy')}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-indigo-600 text-white p-3 rounded-lg">
                      <Camera className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">Detección de Ocupación</h3>
                      <p className="text-sm text-gray-600">Computer Vision</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-3">
                    CNN simulado tipo YOLO para detectar personas y calcular ocupación en tiempo real.
                  </p>
<<<<<<< HEAD
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-600">6 vehículos monitoreados</span>
                    <span className="bg-indigo-600 text-white px-2 py-1 rounded-full font-semibold">80% ✓</span>
                  </div>
                  <div className="mt-2 h-2 bg-indigo-200 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-600 rounded-full" style={{width: '80%'}}></div>
=======
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">Capacidad: 40 pasajeros</span>
                    <span className="text-indigo-600 font-semibold">20% DL</span>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                  </div>
                </div>

                {/* Clustering */}
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-orange-600 text-white p-3 rounded-lg">
                      <BarChart3 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">Clustering de Usuarios</h3>
                      <p className="text-sm text-gray-600">Machine Learning</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-3">
                    K-means con 4 clusters: COMMUTER, STUDENT, OCCASIONAL, TOURIST.
                  </p>
<<<<<<< HEAD
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-600">DBSCAN configurado</span>
                    <span className="bg-orange-600 text-white px-2 py-1 rounded-full font-semibold">70%</span>
                  </div>
                  <div className="mt-2 h-2 bg-orange-200 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-600 rounded-full" style={{width: '70%'}}></div>
=======
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">Modelo: K-means</span>
                    <span className="text-orange-600 font-semibold">30% ML</span>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                  </div>
                </div>

                {/* Estadísticas en Tiempo Real */}
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-gray-600 text-white p-3 rounded-lg">
                      {kpiLoading ? (
                        <Activity className="w-6 h-6 animate-pulse" />
                      ) : (
                        <BarChart3 className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">Estado General</h3>
                      <p className="text-sm text-gray-600">Sistema en Tiempo Real</p>
                    </div>
                  </div>
                  
                  {kpiError ? (
                    <div className="flex items-center gap-2 text-red-600 text-sm">
                      <AlertCircle className="w-4 h-4" />
                      <span>Error al conectar con el servicio</span>
                    </div>
                  ) : kpiLoading ? (
                    <div className="space-y-2">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-6 bg-gray-200 rounded animate-pulse" />
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Pasajeros activos:</span>
                        <span className="font-bold text-gray-800">
                          {kpiData?.active_passengers?.toLocaleString() || '0'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Vehículos operando:</span>
                        <span className="font-bold text-blue-600">
                          {kpiData?.active_vehicles || '0'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Ocupación promedio:</span>
                        <span className="font-bold text-purple-600">
                          {kpiData?.avg_occupancy ? `${(kpiData.avg_occupancy * 100).toFixed(1)}%` : '0%'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Predicción demanda:</span>
                        <span className="font-bold text-green-600">
                          {kpiData?.predicted_demand?.toFixed(0) || '0'} pax/h
                        </span>
                      </div>
                      {modelMetrics && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-500">Precisión LSTM:</span>
                            <span className="font-semibold text-purple-600">
                              {(modelMetrics.lstm?.mae || 0).toFixed(2)} MAE
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Información de Santa Cruz */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                🇧🇴 Contexto: Santa Cruz de la Sierra
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Rutas Principales</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Plan 3000 → Centro (12 km)</li>
                    <li>• Villa 1ro de Mayo → UAGRM (8 km)</li>
                    <li>• 4to Anillo → Terminal (15 km)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Horas Pico</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Mañana: 6:00 - 8:00</li>
                    <li>• Mediodía: 12:00 - 14:00</li>
                    <li>• Tarde: 18:00 - 20:00</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Características</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Temperatura: 26-32°C</li>
                    <li>• Capacidad bus: 40 pasajeros</li>
                    <li>• Idioma: Español boliviano</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'demand' && <DemandPredictionChart />}
        {activeTab === 'lstm' && <LSTMPredictionChart />}
        {activeTab === 'sentiment' && <SentimentAnalysisDashboard />}
        {activeTab === 'occupancy' && <OccupancyMonitor />}
<<<<<<< HEAD
        {activeTab === 'segmentation' && <UserSegmentationDashboard />}
        {activeTab === 'alerts' && <AlertsDashboard />}
        {activeTab === 'history' && <PredictionHistoryDashboard />}
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
      </div>
    </div>
  );
}
