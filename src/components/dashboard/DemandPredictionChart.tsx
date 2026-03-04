'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsService, type DemandPrediction } from '@/services/analytics-service';
<<<<<<< HEAD
import { exportService } from '@/services/export-service';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, AlertTriangle, CheckCircle, Activity, Download, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DemandPredictionChart() {
  // Query para obtener predicciones por hora
  const { data: predictionsRaw = [], isLoading: loading, error, refetch } = useQuery({
=======
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, AlertTriangle, CheckCircle, Activity } from 'lucide-react';

export default function DemandPredictionChart() {
  // Query para obtener predicciones por hora
  const { data: predictions = [], isLoading: loading, error, refetch } = useQuery({
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
    queryKey: ['hourly-demand-prediction'],
    queryFn: () => analyticsService.getHourlyDemandPrediction(),
    refetchInterval: 5 * 60 * 1000, // Actualizar cada 5 minutos
    retry: 2,
  });

<<<<<<< HEAD
  // Asegurar que predictions siempre sea un array
  const predictions = Array.isArray(predictionsRaw) ? predictionsRaw : [];

  const chartData = predictions.map((pred) => {
    return {
      hora: pred.hour,
      pasajeros: Math.round(pred.predicted_demand || 0),
      confianza: Math.round((pred.confidence || 0) * 100),
=======
  const chartData = predictions.map((pred) => {
    return {
      hora: pred.hour,
      pasajeros: Math.round(pred.predicted_demand),
      confianza: Math.round(pred.confidence * 100),
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
      real: pred.actual_demand ? Math.round(pred.actual_demand) : null,
    };
  });

  const currentPrediction = predictions[0];
<<<<<<< HEAD
  const maxDemand = predictions.length > 0 ? Math.max(...predictions.map(p => p.predicted_demand || 0)) : 0;
  const avgDemand = predictions.length > 0 
    ? Math.round(predictions.reduce((acc, p) => acc + (p.predicted_demand || 0), 0) / predictions.length)
=======
  const maxDemand = predictions.length > 0 ? Math.max(...predictions.map(p => p.predicted_demand)) : 0;
  const avgDemand = predictions.length > 0 
    ? Math.round(predictions.reduce((acc, p) => acc + p.predicted_demand, 0) / predictions.length)
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
    : 0;

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-6 h-6 text-blue-600 animate-pulse" />
          <h2 className="text-2xl font-bold text-gray-800">Cargando predicciones...</h2>
        </div>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 rounded animate-pulse" />
          ))}
          <div className="h-64 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 text-red-600 mb-4">
          <AlertTriangle className="w-5 h-5" />
          <h2 className="text-xl font-bold">Error al cargar predicciones</h2>
        </div>
        <p className="text-gray-600 mb-4">
          {error instanceof Error ? error.message : 'No se pudo conectar con el servicio de Analytics'}
        </p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-blue-600" />
          Predicción de Demanda (ML)
        </h2>
<<<<<<< HEAD
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              exportService.exportDemandReport(
                chartData.map(d => ({ hora: d.hora, pasajeros: d.pasajeros, confianza: d.confianza }))
              );
              toast.success('¡Reporte CSV descargado!');
            }}
            className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Actualizar
          </button>
        </div>
=======
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Actualizar
        </button>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span className="text-sm text-gray-600">Demanda Actual</span>
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {currentPrediction ? Math.round(currentPrediction.predicted_demand) : 0}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {currentPrediction?.day_of_week || 'N/A'}
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-sm text-gray-600">Confianza</span>
          </div>
          <div className="text-3xl font-bold text-green-600">
            {currentPrediction ? Math.round(currentPrediction.confidence * 100) : 0}%
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Precisión del modelo
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            <span className="text-sm text-gray-600">Pico Máximo</span>
          </div>
          <div className="text-3xl font-bold text-purple-600">{maxDemand}</div>
          <div className="text-xs text-gray-500 mt-1">Próximas 12 horas</div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-orange-600" />
            <span className="text-sm text-gray-600">Promedio</span>
          </div>
          <div className="text-3xl font-bold text-orange-600">{avgDemand}</div>
          <div className="text-xs text-gray-500 mt-1">Pasajeros/hora</div>
        </div>
      </div>

      {/* Gráfico */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="hora" 
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              yAxisId="left"
              label={{ value: 'Pasajeros', angle: -90, position: 'insideLeft' }}
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              label={{ value: 'Ocupación %', angle: 90, position: 'insideRight' }}
              style={{ fontSize: '12px' }}
            />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="pasajeros"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{ r: 4 }}
              name="Pasajeros Predichos"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="ocupacion"
              stroke="#16a34a"
              strokeWidth={2}
              dot={{ r: 3 }}
              name="Ocupación %"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Información del modelo */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div className="bg-blue-50 rounded-lg p-3">
          <h4 className="font-semibold text-blue-900 mb-1">Modelo</h4>
          <p className="text-blue-700">Regresión Lineal Múltiple</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-3">
          <h4 className="font-semibold text-blue-900 mb-1">Features</h4>
          <p className="text-blue-700">10 variables predictoras</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-3">
          <h4 className="font-semibold text-blue-900 mb-1">Actualización</h4>
          <p className="text-blue-700">Cada 5 minutos</p>
        </div>
      </div>
    </div>
  );
}
