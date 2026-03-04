import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:8080/ws';

export class WebSocketService {
  private client: Client | null = null;
  private connected = false;

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.connected) {
        resolve();
        return;
      }

      this.client = new Client({
        webSocketFactory: () => new SockJS(WS_URL) as any,
        debug: (str) => {
          console.log('[WebSocket]', str);
        },
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
      });

      this.client.onConnect = () => {
        console.log('✅ WebSocket connected');
        this.connected = true;
        resolve();
      };

      this.client.onStompError = (frame) => {
        console.error('❌ WebSocket error:', frame);
        this.connected = false;
        reject(frame);
      };

      this.client.activate();
    });
  }

  disconnect(): void {
    if (this.client) {
      this.client.deactivate();
      this.connected = false;
      console.log('🔌 WebSocket disconnected');
    }
  }

  // Suscribirse a notificaciones de usuario
  subscribeToNotifications(
    userId: number,
    callback: (notification: any) => void
  ): () => void {
    if (!this.client || !this.connected) {
      console.warn('WebSocket not connected');
      return () => {};
    }

    const subscription = this.client.subscribe(
      `/topic/notificaciones/${userId}`,
      (message: IMessage) => {
        const notification = JSON.parse(message.body);
        callback(notification);
      }
    );

    return () => subscription.unsubscribe();
  }

  // Suscribirse a telemetría GPS de un vehículo
  subscribeToVehicleTelemetry(
    vehiculoId: number,
    callback: (telemetry: any) => void
  ): () => void {
    if (!this.client || !this.connected) {
      console.warn('WebSocket not connected');
      return () => {};
    }

    const subscription = this.client.subscribe(
      `/topic/telemetria/${vehiculoId}`,
      (message: IMessage) => {
        const telemetry = JSON.parse(message.body);
        callback(telemetry);
      }
    );

    return () => subscription.unsubscribe();
  }

  // Suscribirse a telemetría de una ruta
  subscribeToRouteTelemetry(
    rutaId: number,
    callback: (telemetry: any) => void
  ): () => void {
    if (!this.client || !this.connected) {
      console.warn('WebSocket not connected');
      return () => {};
    }

    const subscription = this.client.subscribe(
      `/topic/ruta/${rutaId}`,
      (message: IMessage) => {
        const telemetry = JSON.parse(message.body);
        callback(telemetry);
      }
    );

    return () => subscription.unsubscribe();
  }

  // Suscribirse a transacciones de una tarjeta
  subscribeToTransactions(
    tarjetaId: number,
    callback: (transaction: any) => void
  ): () => void {
    if (!this.client || !this.connected) {
      console.warn('WebSocket not connected');
      return () => {};
    }

    const subscription = this.client.subscribe(
      `/topic/transacciones/${tarjetaId}`,
      (message: IMessage) => {
        const transaction = JSON.parse(message.body);
        callback(transaction);
      }
    );

    return () => subscription.unsubscribe();
  }

  // Suscribirse a predicciones de demanda en tiempo real
  subscribeToDemandPredictions(
    rutaId: number,
    callback: (prediction: any) => void
  ): () => void {
    if (!this.client || !this.connected) {
      console.warn('WebSocket not connected');
      return () => {};
    }

    const subscription = this.client.subscribe(
      `/topic/ml/demand/${rutaId}`,
      (message: IMessage) => {
        const prediction = JSON.parse(message.body);
        callback(prediction);
      }
    );

    return () => subscription.unsubscribe();
  }

  // Suscribirse a análisis de sentimientos urgentes
  subscribeToSentimentAlerts(
    minPriority: number,
    callback: (alert: any) => void
  ): () => void {
    if (!this.client || !this.connected) {
      console.warn('WebSocket not connected');
      return () => {};
    }

    const subscription = this.client.subscribe(
      `/topic/dl/sentiment/alerts/${minPriority}`,
      (message: IMessage) => {
        const alert = JSON.parse(message.body);
        callback(alert);
      }
    );

    return () => subscription.unsubscribe();
  }

  // Suscribirse a actualizaciones de ocupación
  subscribeToOccupancyUpdates(
    vehiculoId: number,
    callback: (occupancy: any) => void
  ): () => void {
    if (!this.client || !this.connected) {
      console.warn('WebSocket not connected');
      return () => {};
    }

    const subscription = this.client.subscribe(
      `/topic/dl/occupancy/${vehiculoId}`,
      (message: IMessage) => {
        const occupancy = JSON.parse(message.body);
        callback(occupancy);
      }
    );

    return () => subscription.unsubscribe();
  }

  isConnected(): boolean {
    return this.connected;
  }
}

// Singleton instance
export const wsService = new WebSocketService();
