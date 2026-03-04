'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { analyticsService, type LSTMPrediction } from '@/services/analytics-service';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Brain, TrendingUp, Clock, Zap, Activity, AlertTriangle } from 'lucide-react';

export default function LSTMPredictionChart() {
  const [selectedRoute, setSelectedRoute] = useState<string>('1');
  const [diasAdelante] = useState(1); // 1 día = 24 horas

  // Query para obtener predicciones LSTM
<<<<<<< HEAD
  const { data: predictionsRaw = [], isLoading: loading, error, refetch } = useQuery({
=======
  const { data: predictions = [], isLoading: loading, error, refetch } = useQuery({
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
    queryKey: ['lstm-prediction', selectedRoute, diasAdelante],
    queryFn: () => analyticsService.getDemandPrediction({
      ruta: selectedRoute,
      diasAdelante: diasAdelante,
    }),
    refetchInterval: 3 * 60 * 1000, // Cada 3 minutos
    retry: 2,
  });

<<<<<<< HEAD
  // Asegurar que predictions siempre sea un array
  const predictions = Array.isArray(predictionsRaw) ? predictionsRaw : [];

=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-6 h-6 text-purple-600 animate-pulse" />
          <h2 className="text-2xl font-bold text-gray-800">Cargando predicciones LSTM...</h2>
        </div>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 rounded animate-pulse" />
          ))}
          <div className="h-80 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 text-red-600 mb-4">
          <AlertTriangle className="w-5 h-5" />
          <h2 className="text-xl font-bold">Error al cargar predicciones LSTM</h2>
        </div>
        <p className="text-gray-600 mb-4">
          {error instanceof Error ? error.message : 'No se pudo conectar con el servicio de Analytics'}
        </p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
        >
          Reintentar
        </button>
      </div>
    );
  }

  const chartData = predictions.map((pred) => {
    const time = new Date(pred.timestamp);
<<<<<<< HEAD
    const lower = pred.confidence_interval?.lower ?? (pred.predicted_passengers * 0.8);
    const upper = pred.confidence_interval?.upper ?? (pred.predicted_passengers * 1.2);
    return {
      hora: time.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
      pasajeros: Math.round(pred.predicted_passengers || 0),
      real: pred.actual_passengers ? Math.round(pred.actual_passengers) : null,
      min: Math.round(lower),
      max: Math.round(upper),
=======
    return {
      hora: time.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
      pasajeros: Math.round(pred.predicted_passengers),
      real: pred.actual_passengers ? Math.round(pred.actual_passengers) : null,
      min: Math.round(pred.confidence_interval.lower),
      max: Math.round(pred.confidence_interval.upper),
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
    };
  });

  // Calcular métricas
  const maxPassengers = predictions.length > 0 
<<<<<<< HEAD
    ? Math.max(...predictions.map(p => p.predicted_passengers || 0))
=======
    ? Math.max(...predictions.map(p => p.predicted_passengers))
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
    : 0;
  
  const maxPrediction = predictions.find(p => p.predicted_passengers === maxPassengers);
  
  const avgConfidence = predictions.length > 0
    ? predictions.reduce((acc, p) => {
<<<<<<< HEAD
        const lower = p.confidence_interval?.lower ?? (p.predicted_passengers * 0.8);
        const upper = p.confidence_interval?.upper ?? (p.predicted_passengers * 1.2);
        const range = upper - lower;
        const confidence = p.predicted_passengers ? 1 - (range / p.predicted_passengers) : 0.8;
        return acc + Math.max(0, Math.min(1, confidence));
=======
        const range = p.confidence_interval.upper - p.confidence_interval.lower;
        const confidence = 1 - (range / p.predicted_passengers);
        return acc + confidence;
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
      }, 0) / predictions.length
    : 0;

  // Determinar tendencia
  const firstHalf = predictions.slice(0, Math.floor(predictions.length / 2));
  const secondHalf = predictions.slice(Math.floor(predictions.length / 2));
<<<<<<< HEAD
  const avgFirst = firstHalf.length > 0 ? firstHalf.reduce((acc, p) => acc + (p.predicted_passengers || 0), 0) / firstHalf.length : 0;
  const avgSecond = secondHalf.length > 0 ? secondHalf.reduce((acc, p) => acc + (p.predicted_passengers || 0), 0) / secondHalf.length : 0;
=======
  const avgFirst = firstHalf.reduce((acc, p) => acc + p.predicted_passengers, 0) / firstHalf.length;
  const avgSecond = secondHalf.reduce((acc, p) => acc + p.predicted_passengers, 0) / secondHalf.length;
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
  const trend = avgSecond > avgFirst ? 'CRECIENTE' : avgSecond < avgFirst ? 'DECRECIENTE' : 'ESTABLE';

  const getTrendIcon = () => {
    switch (trend) {
      case 'CRECIENTE':
        return <TrendingUp className="w-5 h-5 text-green-600" />;
      case 'DECRECIENTE':
        return <TrendingUp className="w-5 h-5 text-red-600 rotate-180" />;
      default:
        return <Zap className="w-5 h-5 text-blue-600" />;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'CRECIENTE':
        return 'text-green-600 bg-green-50';
      case 'DECRECIENTE':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-blue-600 bg-blue-50';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Brain className="w-6 h-6 text-purple-600" />
          Predicción LSTM (Deep Learning)
        </h2>
        <div className="flex gap-2">
          <select
            value={selectedRoute}
            onChange={(e) => setSelectedRoute(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
          >
            <option value="1">Ruta 1: Plan 3000 → Centro</option>
            <option value="2">Ruta 2: Villa 1ro de Mayo → UAGRM</option>
            <option value="3">Ruta 3: 4to Anillo → Terminal</option>
          </select>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
          >
            Actualizar
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className={`rounded-lg p-4 ${getTrendColor()}`}>
          <div className="flex items-center gap-2 mb-2">
            {getTrendIcon()}
            <span className="text-sm font-medium">Tendencia</span>
          </div>
          <div className="text-2xl font-bold">{trend}</div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-orange-600" />
            <span className="text-sm text-gray-600">Pico Máximo</span>
          </div>
          <div className="text-2xl font-bold text-orange-600">{Math.round(maxPassengers)}</div>
          <div className="text-xs text-gray-500 mt-1">pasajeros</div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <span className="text-sm text-gray-600">Hora Pico</span>
          </div>
          <div className="text-2xl font-bold text-blue-600">
            {maxPrediction ? new Date(maxPrediction.timestamp).toLocaleTimeString('es-BO', {
              hour: '2-digit',
              minute: '2-digit',
            }) : 'N/A'}
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-green-600" />
            <span className="text-sm text-gray-600">Confianza</span>
          </div>
          <div className="text-2xl font-bold text-green-600">
            {Math.round(avgConfidence * 100)}%
          </div>
          <div className="text-xs text-gray-500 mt-1">Promedio</div>
        </div>
      </div>

      {/* Gráfico con área de confianza */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="hora" 
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              label={{ value: 'Pasajeros', angle: -90, position: 'insideLeft' }}
              style={{ fontSize: '12px' }}
            />
            <Tooltip 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                      <p className="text-sm font-medium text-gray-800 mb-1">
                        {payload[0].payload.hora}
                      </p>
                      <p className="text-sm text-purple-600">
                        Predicción: <strong>{payload[0].payload.pasajeros}</strong> pasajeros
                      </p>
                      <p className="text-sm text-green-600">
                        Confianza: <strong>{payload[0].payload.confianza}%</strong>
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Rango: {payload[0].payload.min} - {payload[0].payload.max}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend />
            
            {/* Área de incertidumbre */}
            <Area
              type="monotone"
              dataKey="max"
              stackId="1"
              stroke="none"
              fill="#c084fc"
              fillOpacity={0.1}
              name="Rango máximo"
            />
            <Area
              type="monotone"
              dataKey="min"
              stackId="1"
              stroke="none"
              fill="#ffffff"
              fillOpacity={1}
              name="Rango mínimo"
            />
            
            {/* Línea de predicción principal */}
            <Area
              type="monotone"
              dataKey="pasajeros"
              stroke="#9333ea"
              strokeWidth={3}
              fill="#a855f7"
              fillOpacity={0.3}
              name="Predicción LSTM"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Información técnica */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div className="bg-purple-50 rounded-lg p-3">
          <h4 className="font-semibold text-purple-900 mb-1">Modelo</h4>
          <p className="text-purple-700">LSTM 2 capas (50 neuronas)</p>
        </div>
        <div className="bg-purple-50 rounded-lg p-3">
          <h4 className="font-semibold text-purple-900 mb-1">Confianza</h4>
          <p className="text-purple-700">{Math.round(avgConfidence * 100)}%</p>
        </div>
        <div className="bg-purple-50 rounded-lg p-3">
          <h4 className="font-semibold text-purple-900 mb-1">Horizonte</h4>
          <p className="text-purple-700">{predictions.length} predicciones</p>
        </div>
      </div>
    </div>
  );
}
