/**
 * Push Notifications Service
 * Maneja notificaciones push usando Capacitor
 */

import { PushNotifications, Token, PushNotificationSchema, ActionPerformed } from '@capacitor/push-notifications';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

export interface NotificationPayload {
  title: string;
  body: string;
  data?: any;
  routeId?: number;
  type?: 'delay' | 'arrival' | 'alert' | 'promotion';
}

class PushNotificationService {
  private isNativePlatform = Capacitor.isNativePlatform();
  private token: string | null = null;
  private listeners: ((notification: PushNotificationSchema) => void)[] = [];

  /**
   * Inicializa el servicio de push notifications
   */
  async initialize(): Promise<void> {
    if (!this.isNativePlatform) {
      console.warn('Push notifications only work on native platforms');
      return;
    }

    // Solicitar permisos
    const permStatus = await PushNotifications.checkPermissions();

    if (permStatus.receive === 'prompt') {
      const requestResult = await PushNotifications.requestPermissions();
      if (requestResult.receive !== 'granted') {
        throw new Error('Push notification permission denied');
      }
    }

    // Registrar dispositivo
    await PushNotifications.register();

    // Configurar listeners
    this.setupListeners();
  }

  /**
   * Configura los listeners de push notifications
   */
  private setupListeners(): void {
    // Token recibido
    PushNotifications.addListener('registration', (token: Token) => {
      console.log('Push registration success, token:', token.value);
      this.token = token.value;
      this.sendTokenToBackend(token.value);
    });

    // Error en registro
    PushNotifications.addListener('registrationError', (error: any) => {
      console.error('Error on registration:', error);
    });

    // Notificación recibida (app en foreground)
    PushNotifications.addListener('pushNotificationReceived', (notification: PushNotificationSchema) => {
      console.log('Push received:', notification);
      
      // Mostrar notificación local si la app está activa
      this.showLocalNotification(notification);
      
      // Notificar a los listeners
      this.listeners.forEach(listener => listener(notification));
    });

    // Notificación clickeada
    PushNotifications.addListener('pushNotificationActionPerformed', (notification: ActionPerformed) => {
      console.log('Push action performed:', notification);
      this.handleNotificationAction(notification);
    });
  }

  /**
   * Muestra una notificación local
   */
  private async showLocalNotification(notification: PushNotificationSchema): Promise<void> {
    await LocalNotifications.schedule({
      notifications: [
        {
          title: notification.title || 'CityTransit',
          body: notification.body || '',
          id: Date.now(),
          schedule: { at: new Date(Date.now() + 1000) },
          sound: 'default',
          attachments: notification.data?.imageUrl ? [{ id: 'image', url: notification.data.imageUrl }] : undefined,
          extra: notification.data,
        }
      ]
    });
  }

  /**
   * Maneja acciones de notificación (click, dismiss, etc)
   */
  private handleNotificationAction(action: ActionPerformed): void {
    const data = action.notification.data;
    
    if (data?.routeId) {
      // Navegar a la ruta específica
      window.location.href = `/routes/${data.routeId}`;
    } else if (data?.type === 'alert') {
      // Mostrar alerta
      window.location.href = '/alerts';
    }
  }

  /**
   * Envía el token al backend para almacenarlo
   */
  private async sendTokenToBackend(token: string): Promise<void> {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/push/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify({
          token,
          platform: Capacitor.getPlatform(),
          deviceId: await this.getDeviceId()
        })
      });

      if (!response.ok) {
        throw new Error('Failed to register push token');
      }
    } catch (error) {
      console.error('Error sending token to backend:', error);
    }
  }

  /**
   * Obtiene un ID único del dispositivo
   */
  private async getDeviceId(): Promise<string> {
    // En producción, usar Device plugin de Capacitor
    return `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Suscribe un listener para notificaciones
   */
  onNotification(callback: (notification: PushNotificationSchema) => void): () => void {
    this.listeners.push(callback);
    
    // Retorna función para desuscribirse
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  /**
   * Obtiene el token actual
   */
  getToken(): string | null {
    return this.token;
  }

  /**
   * Programa una notificación local
   */
  async scheduleLocal(notification: NotificationPayload, scheduledAt: Date): Promise<void> {
    await LocalNotifications.schedule({
      notifications: [
        {
          title: notification.title,
          body: notification.body,
          id: Date.now(),
          schedule: { at: scheduledAt },
          sound: 'default',
          extra: notification.data,
        }
      ]
    });
  }

  /**
   * Cancela todas las notificaciones pendientes
   */
  async cancelAll(): Promise<void> {
    const pending = await LocalNotifications.getPending();
    await LocalNotifications.cancel({ notifications: pending.notifications });
  }

  /**
   * Verifica si las notificaciones están habilitadas
   */
  async areEnabled(): Promise<boolean> {
    if (!this.isNativePlatform) return false;
    
    const status = await PushNotifications.checkPermissions();
    return status.receive === 'granted';
  }
}

// Singleton
export const pushNotificationService = new PushNotificationService();
