'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import toast from 'react-hot-toast';

export interface KPIData {
  activeVehicles: number;
  activeBuses: number;
  activeTrips: number;
  totalPassengers: number;
  avgOccupancy: number;
  avgWaitTime: number;
  alertsCount: number;
  systemStatus: 'online' | 'degraded' | 'offline';
  timestamp: Date;
}

interface WebSocketMessage {
  type: 'kpi_update' | 'alert' | 'prediction' | 'heartbeat';
  data: any;
  timestamp: string;
}

interface UseRealtimeKPIsOptions {
  autoReconnect?: boolean;
  reconnectInterval?: number;
  onAlert?: (alert: any) => void;
  onPrediction?: (prediction: any) => void;
}

const WEBSOCKET_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8001/ws/kpis';

// Simular actualizaciones en tiempo real usando polling cuando WebSocket no está disponible
const generateMockKPIUpdate = (base: KPIData): KPIData => {
  const variation = () => Math.random() * 10 - 5; // -5 to +5
  return {
    ...base,
    activeVehicles: Math.max(40, Math.round(base.activeVehicles + variation())),
    activeBuses: Math.max(30, Math.round(base.activeBuses + variation())),
    activeTrips: Math.max(50, Math.round(base.activeTrips + variation())),
    totalPassengers: Math.max(1000, Math.round(base.totalPassengers + variation() * 20)),
    avgOccupancy: Math.max(40, Math.min(100, base.avgOccupancy + variation())),
    avgWaitTime: Math.max(3, Math.min(15, base.avgWaitTime + variation() / 2)),
    alertsCount: Math.max(0, Math.round(base.alertsCount + Math.random() - 0.5)),
    timestamp: new Date(),
  };
};

const initialKPIData: KPIData = {
  activeVehicles: 52,
  activeBuses: 48,
  activeTrips: 127,
  totalPassengers: 3420,
  avgOccupancy: 72,
  avgWaitTime: 8.5,
  alertsCount: 3,
  systemStatus: 'online',
  timestamp: new Date(),
};

export function useRealtimeKPIs(options: UseRealtimeKPIsOptions = {}) {
  const {
    autoReconnect = true,
    reconnectInterval = 5000,
    onAlert,
    onPrediction,
  } = options;

  const [kpis, setKpis] = useState<KPIData>(initialKPIData);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionMode, setConnectionMode] = useState<'websocket' | 'polling'>('polling');
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    // Intentar conectar con WebSocket
    try {
      const ws = new WebSocket(WEBSOCKET_URL);
      
      ws.onopen = () => {
        console.log('WebSocket conectado');
        setIsConnected(true);
        setConnectionMode('websocket');
        
        // Limpiar polling si existía
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          
          switch (message.type) {
            case 'kpi_update':
              setKpis(prev => ({
                ...prev,
                ...message.data,
                timestamp: new Date(message.timestamp),
              }));
              setLastUpdate(new Date());
              break;
              
            case 'alert':
              onAlert?.(message.data);
              break;
              
            case 'prediction':
              onPrediction?.(message.data);
              break;
              
            case 'heartbeat':
              // Mantener conexión viva
              break;
          }
        } catch (error) {
          console.error('Error parseando mensaje WS:', error);
        }
      };

      ws.onclose = () => {
        console.log('WebSocket desconectado');
        setIsConnected(false);
        wsRef.current = null;
        
        // Fallback a polling
        startPolling();
        
        // Intentar reconectar
        if (autoReconnect) {
          reconnectTimeoutRef.current = setTimeout(connect, reconnectInterval);
        }
      };

      ws.onerror = (error) => {
        console.log('Error WebSocket, usando polling como fallback');
        ws.close();
      };

      wsRef.current = ws;
    } catch (error) {
      console.log('WebSocket no disponible, usando polling');
      startPolling();
    }
  }, [autoReconnect, reconnectInterval, onAlert, onPrediction]);

  const startPolling = useCallback(() => {
    if (pollingIntervalRef.current) return;
    
    setConnectionMode('polling');
    setIsConnected(true);
    
    pollingIntervalRef.current = setInterval(() => {
      setKpis(prev => generateMockKPIUpdate(prev));
      setLastUpdate(new Date());
    }, 5000); // Actualizar cada 5 segundos
  }, []);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    setIsConnected(false);
  }, []);

  const sendMessage = useCallback((message: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  useEffect(() => {
    // Iniciar con polling inmediatamente (más confiable para demo)
    startPolling();
    
    // Limpiar al desmontar
    return () => {
      disconnect();
    };
  }, [startPolling, disconnect]);

  return {
    kpis,
    isConnected,
    connectionMode,
    lastUpdate,
    connect,
    disconnect,
    sendMessage,
  };
}

// Hook para suscribirse a alertas en tiempo real
export function useRealtimeAlerts() {
  const [alerts, setAlerts] = useState<any[]>([]);
  
  const { kpis, isConnected, connectionMode, lastUpdate } = useRealtimeKPIs({
    onAlert: (alert) => {
      setAlerts(prev => [alert, ...prev].slice(0, 50)); // Mantener últimas 50 alertas
      
      if (alert.severity === 'critical') {
        toast.error(`🚨 ${alert.message}`);
      } else if (alert.severity === 'warning') {
        toast(`⚠️ ${alert.message}`, { icon: '⚠️' });
      }
    },
  });

  // Generar alertas simuladas ocasionalmente
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() < 0.1) { // 10% de probabilidad cada 10 segundos
        const mockAlerts = [
          { id: Date.now(), severity: 'warning', type: 'occupancy', message: 'Bus R5-023 alcanzó 95% de ocupación', timestamp: new Date() },
          { id: Date.now(), severity: 'info', type: 'prediction', message: 'Nueva predicción disponible para Ruta 3', timestamp: new Date() },
          { id: Date.now(), severity: 'warning', type: 'delay', message: 'Retraso de 5 min en Ruta 1', timestamp: new Date() },
        ];
        const randomAlert = mockAlerts[Math.floor(Math.random() * mockAlerts.length)];
        setAlerts(prev => [randomAlert, ...prev].slice(0, 50));
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return {
    alerts,
    kpis,
    isConnected,
    connectionMode,
    lastUpdate,
    clearAlerts: () => setAlerts([]),
  };
}

export default useRealtimeKPIs;
