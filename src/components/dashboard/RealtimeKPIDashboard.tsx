'use client';

import { useState, useEffect } from 'react';
import { useRealtimeKPIs, KPIData } from '@/hooks/useRealtimeKPIs';
import { Bus, Users, Clock, AlertTriangle, Activity, Wifi, WifiOff, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: number | string;
  previousValue?: number;
  unit?: string;
  icon: React.ReactNode;
  color: string;
  trend?: 'up' | 'down' | 'neutral';
}

function KPICard({ title, value, previousValue, unit, icon, color, trend }: KPICardProps) {
  const [animate, setAnimate] = useState(false);
  
  useEffect(() => {
    setAnimate(true);
    const timer = setTimeout(() => setAnimate(false), 500);
    return () => clearTimeout(timer);
  }, [value]);

  const trendColor = trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-red-500' : 'text-gray-400';
  
  return (
    <div className={`bg-white rounded-lg shadow-lg p-4 border-l-4 ${color} transition-all duration-300 ${animate ? 'scale-105' : ''}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-600">{title}</span>
        <div className={`p-2 rounded-lg ${color.replace('border-', 'bg-').replace('-500', '-100')}`}>
          {icon}
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className={`text-2xl font-bold ${animate ? 'text-blue-600' : 'text-gray-800'} transition-colors`}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </span>
        {unit && <span className="text-sm text-gray-500">{unit}</span>}
        {trend && trend !== 'neutral' && (
          <span className={trendColor}>
            {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          </span>
        )}
      </div>
      {previousValue !== undefined && (
        <div className="mt-1 text-xs text-gray-400">
          Anterior: {previousValue.toLocaleString()}
        </div>
      )}
    </div>
  );
}

export default function RealtimeKPIDashboard() {
  const { kpis, isConnected, connectionMode, lastUpdate } = useRealtimeKPIs();
  const [previousKpis, setPreviousKpis] = useState<KPIData | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPreviousKpis(kpis);
    }, 5000);
    return () => clearTimeout(timer);
  }, [kpis]);

  const getTrend = (current: number, previous?: number): 'up' | 'down' | 'neutral' => {
    if (previous === undefined) return 'neutral';
    if (current > previous) return 'up';
    if (current < previous) return 'down';
    return 'neutral';
  };

  return (
    <div className="space-y-6">
      {/* Header con estado de conexión */}
      <div className="bg-white rounded-lg shadow-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-800">KPIs en Tiempo Real</h2>
              <p className="text-sm text-gray-500">
                Actualizado: {lastUpdate.toLocaleTimeString('es-BO')}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${
              isConnected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {isConnected ? (
                <>
                  <Wifi className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {connectionMode === 'websocket' ? 'WebSocket' : 'Polling'}
                  </span>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4" />
                  <span className="text-sm font-medium">Desconectado</span>
                </>
              )}
            </div>
            
            <div className={`w-3 h-3 rounded-full ${
              kpis.systemStatus === 'online' ? 'bg-green-500' :
              kpis.systemStatus === 'degraded' ? 'bg-yellow-500' : 'bg-red-500'
            } animate-pulse`} />
          </div>
        </div>
      </div>

      {/* Grid de KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Vehículos Activos"
          value={kpis.activeVehicles}
          previousValue={previousKpis?.activeVehicles}
          icon={<Bus className="w-5 h-5 text-blue-600" />}
          color="border-blue-500"
          trend={getTrend(kpis.activeVehicles, previousKpis?.activeVehicles)}
        />
        
        <KPICard
          title="Viajes en Curso"
          value={kpis.activeTrips}
          previousValue={previousKpis?.activeTrips}
          icon={<Activity className="w-5 h-5 text-purple-600" />}
          color="border-purple-500"
          trend={getTrend(kpis.activeTrips, previousKpis?.activeTrips)}
        />
        
        <KPICard
          title="Pasajeros Hoy"
          value={kpis.totalPassengers}
          previousValue={previousKpis?.totalPassengers}
          icon={<Users className="w-5 h-5 text-green-600" />}
          color="border-green-500"
          trend={getTrend(kpis.totalPassengers, previousKpis?.totalPassengers)}
        />
        
        <KPICard
          title="Ocupación Promedio"
          value={kpis.avgOccupancy.toFixed(1)}
          unit="%"
          icon={<Users className="w-5 h-5 text-orange-600" />}
          color="border-orange-500"
          trend={getTrend(kpis.avgOccupancy, previousKpis?.avgOccupancy)}
        />
        
        <KPICard
          title="Tiempo Espera Prom."
          value={kpis.avgWaitTime.toFixed(1)}
          unit="min"
          icon={<Clock className="w-5 h-5 text-indigo-600" />}
          color="border-indigo-500"
          trend={getTrend(kpis.avgWaitTime, previousKpis?.avgWaitTime) === 'up' ? 'down' : 'up'} // Invertido: menos espera es mejor
        />
        
        <KPICard
          title="Buses Activos"
          value={kpis.activeBuses}
          previousValue={previousKpis?.activeBuses}
          icon={<Bus className="w-5 h-5 text-teal-600" />}
          color="border-teal-500"
          trend={getTrend(kpis.activeBuses, previousKpis?.activeBuses)}
        />
        
        <KPICard
          title="Alertas Activas"
          value={kpis.alertsCount}
          previousValue={previousKpis?.alertsCount}
          icon={<AlertTriangle className="w-5 h-5 text-red-600" />}
          color="border-red-500"
          trend={getTrend(kpis.alertsCount, previousKpis?.alertsCount) === 'up' ? 'down' : 'up'} // Invertido: menos alertas es mejor
        />
        
        <KPICard
          title="Estado Sistema"
          value={
            kpis.systemStatus === 'online' ? 'Operativo' :
            kpis.systemStatus === 'degraded' ? 'Degradado' : 'Offline'
          }
          icon={<Activity className="w-5 h-5 text-gray-600" />}
          color={
            kpis.systemStatus === 'online' ? 'border-green-500' :
            kpis.systemStatus === 'degraded' ? 'border-yellow-500' : 'border-red-500'
          }
        />
      </div>

      {/* Indicador de última actualización */}
      <div className="text-center text-sm text-gray-400">
        <RefreshCw className={`w-4 h-4 inline-block mr-2 ${isConnected ? 'animate-spin' : ''}`} />
        Los datos se actualizan automáticamente cada {connectionMode === 'websocket' ? '1' : '5'} segundos
      </div>
    </div>
  );
}
