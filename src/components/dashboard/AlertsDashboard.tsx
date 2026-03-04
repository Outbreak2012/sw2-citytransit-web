'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bell, AlertTriangle, CheckCircle, Clock, Bus, Users, TrendingDown, Thermometer, X, Volume2, VolumeX } from 'lucide-react';
import { analyticsService } from '@/services/analytics-service';
import toast from 'react-hot-toast';

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  category: 'occupancy' | 'demand' | 'sentiment' | 'vehicle' | 'system';
  title: string;
  message: string;
  timestamp: Date;
  acknowledged: boolean;
  route?: string;
  vehicleId?: string;
}

const ALERT_COLORS = {
  critical: 'bg-red-100 border-red-500 text-red-800',
  warning: 'bg-yellow-100 border-yellow-500 text-yellow-800',
  info: 'bg-blue-100 border-blue-500 text-blue-800',
};

const ALERT_ICONS = {
  occupancy: Users,
  demand: TrendingDown,
  sentiment: AlertTriangle,
  vehicle: Bus,
  system: Bell,
};

// Generador de alertas simuladas basadas en datos reales
const generateAlerts = (): Alert[] => {
  const now = new Date();
  const alerts: Alert[] = [];
  
  // Simular alertas basadas en patrones típicos
  const alertTemplates = [
    {
      type: 'critical' as const,
      category: 'occupancy' as const,
      title: 'Sobrecarga en Vehículo',
      message: 'Bus V-023 en Ruta 3 (Plan 3000) supera 95% de capacidad',
      route: 'Ruta 3 - Plan 3000',
      vehicleId: 'V-023'
    },
    {
      type: 'warning' as const,
      category: 'demand' as const,
      title: 'Demanda Alta Detectada',
      message: 'Predicción indica +40% demanda en próxima hora para Ruta 1',
      route: 'Ruta 1 - Centro'
    },
    {
      type: 'warning' as const,
      category: 'sentiment' as const,
      title: 'Incremento de Quejas',
      message: '15 comentarios negativos en última hora sobre puntualidad',
    },
    {
      type: 'info' as const,
      category: 'vehicle' as const,
      title: 'Mantenimiento Programado',
      message: 'Bus V-045 entrará en mantenimiento mañana 6:00 AM',
      vehicleId: 'V-045'
    },
    {
      type: 'critical' as const,
      category: 'demand' as const,
      title: 'Déficit de Vehículos',
      message: 'Ruta 5 (Urubó) necesita 2 buses adicionales en hora pico',
      route: 'Ruta 5 - Urubó'
    },
    {
      type: 'warning' as const,
      category: 'occupancy' as const,
      title: 'Capacidad Límite',
      message: 'Buses en Ruta 2 operando al 85% promedio',
      route: 'Ruta 2 - Villa 1ro de Mayo'
    },
  ];
  
  // Generar alertas aleatorias de las plantillas
  const numAlerts = 3 + Math.floor(Math.random() * 4); // 3-6 alertas
  const shuffled = alertTemplates.sort(() => Math.random() - 0.5);
  
  for (let i = 0; i < numAlerts && i < shuffled.length; i++) {
    const template = shuffled[i];
    const minutesAgo = Math.floor(Math.random() * 60);
    
    alerts.push({
      id: `alert-${i}-${Date.now()}`,
      ...template,
      timestamp: new Date(now.getTime() - minutesAgo * 60000),
      acknowledged: Math.random() > 0.7, // 30% ya reconocidas
    });
  }
  
  return alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

export default function AlertsDashboard() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  // Cargar alertas iniciales
  useEffect(() => {
    setLoading(true);
    // Simular carga de alertas
    setTimeout(() => {
      setAlerts(generateAlerts());
      setLoading(false);
    }, 500);
  }, []);

  // Actualizar alertas cada 30 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      const newAlerts = generateAlerts();
      setAlerts(prev => {
        // Detectar nuevas alertas críticas
        const newCritical = newAlerts.filter(
          a => a.type === 'critical' && !prev.some(p => p.title === a.title)
        );
        
        if (newCritical.length > 0 && soundEnabled) {
          // Reproducir sonido (si el navegador lo permite)
          try {
            const audio = new Audio('/notification.mp3');
            audio.volume = 0.3;
            audio.play().catch(() => {});
          } catch {}
          
          toast.error(`🚨 ${newCritical[0].title}`, { duration: 5000 });
        }
        
        return newAlerts;
      });
    }, 30000);
    
    return () => clearInterval(interval);
  }, [soundEnabled]);

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => 
      prev.map(a => a.id === alertId ? { ...a, acknowledged: true } : a)
    );
    toast.success('Alerta reconocida');
  };

  const dismissAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  };

  const filteredAlerts = alerts.filter(a => filter === 'all' || a.type === filter);
  
  const stats = {
    critical: alerts.filter(a => a.type === 'critical' && !a.acknowledged).length,
    warning: alerts.filter(a => a.type === 'warning' && !a.acknowledged).length,
    info: alerts.filter(a => a.type === 'info' && !a.acknowledged).length,
    total: alerts.filter(a => !a.acknowledged).length,
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-6 h-6 text-orange-600 animate-pulse" />
          <h2 className="text-2xl font-bold text-gray-800">Cargando alertas...</h2>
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
            <Bell className="w-6 h-6 text-orange-600" />
            Centro de Alertas en Tiempo Real
          </h2>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-lg ${soundEnabled ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}
              title={soundEnabled ? 'Sonido activado' : 'Sonido desactivado'}
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setAlerts(generateAlerts())}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition"
            >
              Actualizar
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div 
            onClick={() => setFilter('all')}
            className={`cursor-pointer p-4 rounded-lg border-2 transition ${
              filter === 'all' ? 'border-gray-600 bg-gray-50' : 'border-transparent bg-gray-100 hover:bg-gray-200'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="text-sm text-gray-600">Total Pendientes</span>
            </div>
            <div className="text-3xl font-bold text-gray-800">{stats.total}</div>
          </div>
          
          <div 
            onClick={() => setFilter('critical')}
            className={`cursor-pointer p-4 rounded-lg border-2 transition ${
              filter === 'critical' ? 'border-red-600 bg-red-50' : 'border-transparent bg-red-100 hover:bg-red-200'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span className="text-sm text-red-600">Críticas</span>
            </div>
            <div className="text-3xl font-bold text-red-800">{stats.critical}</div>
          </div>
          
          <div 
            onClick={() => setFilter('warning')}
            className={`cursor-pointer p-4 rounded-lg border-2 transition ${
              filter === 'warning' ? 'border-yellow-600 bg-yellow-50' : 'border-transparent bg-yellow-100 hover:bg-yellow-200'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-5 h-5 text-yellow-600" />
              <span className="text-sm text-yellow-600">Advertencias</span>
            </div>
            <div className="text-3xl font-bold text-yellow-800">{stats.warning}</div>
          </div>
          
          <div 
            onClick={() => setFilter('info')}
            className={`cursor-pointer p-4 rounded-lg border-2 transition ${
              filter === 'info' ? 'border-blue-600 bg-blue-50' : 'border-transparent bg-blue-100 hover:bg-blue-200'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-blue-600">Informativas</span>
            </div>
            <div className="text-3xl font-bold text-blue-800">{stats.info}</div>
          </div>
        </div>

        {/* Alerts List */}
        <div className="space-y-3">
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
              <p>No hay alertas pendientes</p>
            </div>
          ) : (
            filteredAlerts.map(alert => {
              const IconComponent = ALERT_ICONS[alert.category];
              return (
                <div 
                  key={alert.id}
                  className={`border-l-4 p-4 rounded-r-lg flex items-start justify-between ${ALERT_COLORS[alert.type]} ${
                    alert.acknowledged ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <IconComponent className="w-6 h-6 mt-1" />
                    <div>
                      <h4 className="font-semibold flex items-center gap-2">
                        {alert.title}
                        {alert.acknowledged && (
                          <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">
                            Reconocida
                          </span>
                        )}
                      </h4>
                      <p className="text-sm mt-1">{alert.message}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs opacity-75">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {alert.timestamp.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {alert.route && (
                          <span className="flex items-center gap-1">
                            <Bus className="w-3 h-3" />
                            {alert.route}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {!alert.acknowledged && (
                      <button
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="p-1.5 bg-white/50 rounded hover:bg-white/80 transition"
                        title="Reconocer alerta"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => dismissAlert(alert.id)}
                      className="p-1.5 bg-white/50 rounded hover:bg-white/80 transition"
                      title="Descartar"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Configuración de Alertas */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Configuración de Alertas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-gray-700 mb-2">Ocupación</h4>
            <p className="text-sm text-gray-600 mb-2">Alertar cuando la ocupación supere:</p>
            <select className="w-full p-2 border rounded">
              <option value="80">80%</option>
              <option value="85">85%</option>
              <option value="90" selected>90%</option>
              <option value="95">95%</option>
            </select>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-gray-700 mb-2">Sentimientos Negativos</h4>
            <p className="text-sm text-gray-600 mb-2">Alertar cuando haya más de:</p>
            <select className="w-full p-2 border rounded">
              <option value="5">5 por hora</option>
              <option value="10" selected>10 por hora</option>
              <option value="15">15 por hora</option>
              <option value="20">20 por hora</option>
            </select>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-gray-700 mb-2">Demanda Alta</h4>
            <p className="text-sm text-gray-600 mb-2">Alertar cuando la predicción supere:</p>
            <select className="w-full p-2 border rounded">
              <option value="20">+20% sobre promedio</option>
              <option value="30" selected>+30% sobre promedio</option>
              <option value="40">+40% sobre promedio</option>
              <option value="50">+50% sobre promedio</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
