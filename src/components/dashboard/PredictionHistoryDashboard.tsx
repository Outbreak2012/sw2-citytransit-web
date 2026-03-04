'use client';

import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { History, TrendingUp, Target, CheckCircle, AlertTriangle, Calendar, RefreshCw } from 'lucide-react';
import { analyticsService } from '@/services/analytics-service';
import { exportService } from '@/services/export-service';
import toast from 'react-hot-toast';

interface PredictionRecord {
  id: string;
  fecha: Date;
  hora: string;
  predicho: number;
  real: number | null;
  error: number | null;
  ruta: string;
  modelo: string;
}

// Generar historial simulado de predicciones
const generatePredictionHistory = (): PredictionRecord[] => {
  const history: PredictionRecord[] = [];
  const rutas = ['Ruta 1', 'Ruta 2', 'Ruta 3', 'Ruta 5'];
  const modelos = ['LSTM', 'Gradient Boosting'];
  const now = new Date();
  
  // Últimos 7 días, 24 predicciones por día
  for (let day = 6; day >= 0; day--) {
    for (let hour = 6; hour <= 22; hour++) {
      const fecha = new Date(now);
      fecha.setDate(fecha.getDate() - day);
      fecha.setHours(hour, 0, 0, 0);
      
      // Simular demanda base según hora
      let demandaBase = 400;
      if (hour >= 6 && hour <= 8) demandaBase = 1200;
      else if (hour >= 12 && hour <= 14) demandaBase = 900;
      else if (hour >= 17 && hour <= 20) demandaBase = 1400;
      else if (hour >= 21) demandaBase = 500;
      
      const predicho = demandaBase + Math.floor(Math.random() * 200 - 100);
      const errorPct = (Math.random() * 20 - 10); // -10% a +10%
      const real = day > 0 ? Math.round(predicho * (1 + errorPct / 100)) : null;
      const error = real !== null ? Math.abs(predicho - real) : null;
      
      history.push({
        id: `pred-${day}-${hour}`,
        fecha,
        hora: `${hour}:00`,
        predicho,
        real,
        error,
        ruta: rutas[Math.floor(Math.random() * rutas.length)],
        modelo: modelos[Math.floor(Math.random() * modelos.length)],
      });
    }
  }
  
  return history;
};

export default function PredictionHistoryDashboard() {
  const [history, setHistory] = useState<PredictionRecord[]>([]);
  const [selectedDays, setSelectedDays] = useState(7);
  const [selectedRuta, setSelectedRuta] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setHistory(generatePredictionHistory());
      setLoading(false);
    }, 500);
  }, []);

  const filteredHistory = history.filter(h => {
    const daysAgo = Math.floor((Date.now() - h.fecha.getTime()) / (1000 * 60 * 60 * 24));
    const matchDays = daysAgo < selectedDays;
    const matchRuta = selectedRuta === 'all' || h.ruta === selectedRuta;
    return matchDays && matchRuta;
  });

  // Calcular métricas de precisión
  const recordsWithReal = filteredHistory.filter(h => h.real !== null);
  const totalPredictions = recordsWithReal.length;
  const totalError = recordsWithReal.reduce((sum, h) => sum + (h.error || 0), 0);
  const avgError = totalPredictions > 0 ? totalError / totalPredictions : 0;
  const maePercent = totalPredictions > 0 
    ? recordsWithReal.reduce((sum, h) => sum + Math.abs((h.predicho - (h.real || 0)) / (h.real || 1)) * 100, 0) / totalPredictions
    : 0;
  const accuracy = 100 - maePercent;

  // Agrupar por día para gráfico
  const dailyData = Array.from({ length: selectedDays }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (selectedDays - 1 - i));
    const dayStr = date.toLocaleDateString('es-BO', { weekday: 'short', day: 'numeric' });
    
    const dayRecords = recordsWithReal.filter(h => {
      const recordDate = new Date(h.fecha);
      return recordDate.toDateString() === date.toDateString();
    });
    
    const avgPredicho = dayRecords.length > 0 
      ? dayRecords.reduce((sum, r) => sum + r.predicho, 0) / dayRecords.length
      : 0;
    const avgReal = dayRecords.length > 0 
      ? dayRecords.reduce((sum, r) => sum + (r.real || 0), 0) / dayRecords.length
      : 0;
    
    return {
      dia: dayStr,
      predicho: Math.round(avgPredicho),
      real: Math.round(avgReal),
      error: Math.abs(Math.round(avgPredicho - avgReal)),
    };
  });

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <History className="w-6 h-6 text-indigo-600 animate-pulse" />
          <h2 className="text-2xl font-bold text-gray-800">Cargando historial...</h2>
        </div>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <History className="w-6 h-6 text-indigo-600" />
            Historial de Predicciones vs Realidad
          </h2>
          <div className="flex items-center gap-4">
            <select
              value={selectedDays}
              onChange={(e) => setSelectedDays(Number(e.target.value))}
              className="px-3 py-2 border rounded-lg"
            >
              <option value={3}>Últimos 3 días</option>
              <option value={7}>Últimos 7 días</option>
              <option value={14}>Últimos 14 días</option>
              <option value={30}>Últimos 30 días</option>
            </select>
            <select
              value={selectedRuta}
              onChange={(e) => setSelectedRuta(e.target.value)}
              className="px-3 py-2 border rounded-lg"
            >
              <option value="all">Todas las rutas</option>
              <option value="Ruta 1">Ruta 1</option>
              <option value="Ruta 2">Ruta 2</option>
              <option value="Ruta 3">Ruta 3</option>
              <option value="Ruta 5">Ruta 5</option>
            </select>
            <button
              onClick={() => {
                setHistory(generatePredictionHistory());
                toast.success('Historial actualizado');
              }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* KPIs de Precisión */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-indigo-600" />
              <span className="text-sm text-gray-600">Precisión Promedio</span>
            </div>
            <div className="text-3xl font-bold text-indigo-600">
              {accuracy.toFixed(1)}%
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-600">Predicciones Evaluadas</span>
            </div>
            <div className="text-3xl font-bold text-green-600">
              {totalPredictions}
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <span className="text-sm text-gray-600">Error Promedio (MAE)</span>
            </div>
            <div className="text-3xl font-bold text-yellow-600">
              {avgError.toFixed(0)} pax
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-gray-600">MAPE</span>
            </div>
            <div className="text-3xl font-bold text-purple-600">
              {maePercent.toFixed(1)}%
            </div>
          </div>
        </div>

        {/* Gráfico de comparación */}
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyData}>
              <defs>
                <linearGradient id="colorPredicho" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorReal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="dia" />
              <YAxis />
              <Tooltip 
                formatter={(value: number, name: string) => [
                  `${value} pasajeros`,
                  name === 'predicho' ? 'Predicho' : name === 'real' ? 'Real' : 'Error'
                ]}
              />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="predicho" 
                stroke="#6366f1" 
                fillOpacity={1}
                fill="url(#colorPredicho)"
                name="Predicho"
              />
              <Area 
                type="monotone" 
                dataKey="real" 
                stroke="#22c55e" 
                fillOpacity={1}
                fill="url(#colorReal)"
                name="Real"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabla de historial detallado */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-gray-600" />
          Detalle de Predicciones Recientes
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left font-semibold">Fecha</th>
                <th className="px-4 py-3 text-left font-semibold">Hora</th>
                <th className="px-4 py-3 text-left font-semibold">Ruta</th>
                <th className="px-4 py-3 text-left font-semibold">Modelo</th>
                <th className="px-4 py-3 text-right font-semibold">Predicho</th>
                <th className="px-4 py-3 text-right font-semibold">Real</th>
                <th className="px-4 py-3 text-right font-semibold">Error</th>
                <th className="px-4 py-3 text-center font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredHistory.slice(0, 20).map(record => {
                const errorPct = record.real 
                  ? Math.abs((record.predicho - record.real) / record.real * 100)
                  : null;
                const status = errorPct === null 
                  ? 'pending' 
                  : errorPct < 5 ? 'excellent' 
                  : errorPct < 10 ? 'good' 
                  : 'poor';
                
                return (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      {record.fecha.toLocaleDateString('es-BO', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-4 py-3">{record.hora}</td>
                    <td className="px-4 py-3">{record.ruta}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs">
                        {record.modelo}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono">{record.predicho}</td>
                    <td className="px-4 py-3 text-right font-mono">
                      {record.real !== null ? record.real : '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {record.error !== null ? record.error : '-'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {status === 'pending' && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">Pendiente</span>
                      )}
                      {status === 'excellent' && (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">Excelente</span>
                      )}
                      {status === 'good' && (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs">Bueno</span>
                      )}
                      {status === 'poor' && (
                        <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs">Revisar</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
