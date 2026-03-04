/**
 * Mobile-Enhanced Route Tracker
 * Componente para rastrear rutas en tiempo real con GPS y notificaciones
 */

'use client';

import { useState, useEffect } from 'react';
import { useGeolocation, usePushNotifications, useHaptics, useDemandPrediction } from '@/hooks/useMobile';

interface Route {
  id: number;
  name: string;
  destination: {
    lat: number;
    lon: number;
  };
}

export default function MobileRouteTracker({ route }: { route: Route }) {
  const { location, loading, getCurrentLocation, calculateDistance } = useGeolocation(true);
  const { scheduleNotification } = usePushNotifications();
  const { vibrate } = useHaptics();
  const { prediction, predict } = useDemandPrediction(route.id);
  
  const [distanceToDestination, setDistanceToDestination] = useState<number | null>(null);
  const [notificationScheduled, setNotificationScheduled] = useState(false);

  useEffect(() => {
    if (location) {
      const distance = calculateDistance(route.destination.lat, route.destination.lon);
      setDistanceToDestination(distance);

      // Si está cerca del destino (< 500m), notificar
      if (distance !== null && distance < 0.5 && !notificationScheduled) {
        scheduleNotification(
          'Llegando a destino',
          `Estás a ${Math.round(distance * 1000)}m de ${route.name}`,
          new Date(Date.now() + 2000)
        );
        vibrate('success');
        setNotificationScheduled(true);
      }
    }
  }, [location, route, calculateDistance, scheduleNotification, vibrate, notificationScheduled]);

  // Calculate proximity percentage for visual indicator
  const proximityPercent = distanceToDestination !== null 
    ? Math.max(0, Math.min(100, 100 - (distanceToDestination / 10) * 100))
    : 0;

  return (
    <div className="card-elevated p-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center shadow-glow-primary">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">{route.name}</h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Seguimiento en tiempo real</p>
        </div>
      </div>

      {/* Ubicación actual */}
      <div className="mb-5">
        <h3 className="section-title mb-3">
          <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse-ring" />
          Tu ubicación
        </h3>
        {loading ? (
          <div className="flex items-center gap-3 p-4 bg-neutral-50 dark:bg-slate-700/50 rounded-xl">
            <svg className="w-5 h-5 text-primary-500 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-neutral-500 dark:text-neutral-400 text-sm">Obteniendo ubicación...</p>
          </div>
        ) : location ? (
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-neutral-50 dark:bg-slate-700/50 rounded-xl p-3 text-center">
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-1">Latitud</p>
              <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">{location.latitude.toFixed(6)}</p>
            </div>
            <div className="bg-neutral-50 dark:bg-slate-700/50 rounded-xl p-3 text-center">
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-1">Longitud</p>
              <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">{location.longitude.toFixed(6)}</p>
            </div>
            <div className="bg-neutral-50 dark:bg-slate-700/50 rounded-xl p-3 text-center">
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-1">Precisión</p>
              <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">±{Math.round(location.accuracy)}m</p>
            </div>
          </div>
        ) : (
          <button
            onClick={getCurrentLocation}
            className="w-full btn-gradient py-3 rounded-xl flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Obtener ubicación
          </button>
        )}
      </div>

      {/* Distancia al destino */}
      {distanceToDestination !== null && (
        <div className="mb-5 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-slate-700/50 dark:to-slate-600/50 p-5 rounded-2xl">
          <h3 className="font-semibold text-neutral-700 dark:text-neutral-200 mb-3 text-sm">Distancia al destino</h3>
          <p className="text-4xl font-extrabold text-gradient mb-3">
            {distanceToDestination >= 1 
              ? `${distanceToDestination.toFixed(2)} km`
              : `${Math.round(distanceToDestination * 1000)} m`
            }
          </p>
          {/* Proximity bar */}
          <div className="w-full h-2 bg-neutral-200 dark:bg-slate-600 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary-500 to-success-500 rounded-full transition-all duration-500"
              style={{ width: `${proximityPercent}%` }}
            />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-xs text-neutral-400 dark:text-neutral-500">Inicio</span>
            <span className="text-xs text-neutral-400 dark:text-neutral-500">Destino</span>
          </div>
        </div>
      )}

      {/* Predicción de demanda */}
      {prediction && (
        <div className="mb-5 bg-gradient-to-br from-secondary-50 to-accent-50 dark:from-slate-700/50 dark:to-slate-600/50 p-5 rounded-2xl">
          <h3 className="font-semibold text-neutral-700 dark:text-neutral-200 mb-3 text-sm">Demanda predicha</h3>
          <div className="flex items-end gap-4">
            <div>
              <p className="text-3xl font-extrabold text-secondary-600 dark:text-secondary-400">
                {Math.round(prediction.predicted_demand)} <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">pasajeros</span>
              </p>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-1.5 justify-end">
                <div className="w-2 h-2 rounded-full bg-success-500" />
                <span className="text-sm font-semibold text-success-600 dark:text-success-400">
                  Confianza: {Math.round(prediction.confidence * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mapa (placeholder) */}
      <div className="bg-gradient-to-br from-neutral-100 to-neutral-200 dark:from-slate-700 dark:to-slate-600 rounded-2xl h-52 flex flex-col items-center justify-center overflow-hidden relative">
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-10 dark:opacity-5" style={{
          backgroundImage: 'linear-gradient(0deg, currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
          backgroundSize: '30px 30px'
        }} />
        <div className="relative z-10 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-xl mb-2">
            <svg className="w-6 h-6 text-neutral-500 dark:text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
          </div>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm font-medium">Mapa en tiempo real</p>
        </div>
      </div>
    </div>
  );
}
