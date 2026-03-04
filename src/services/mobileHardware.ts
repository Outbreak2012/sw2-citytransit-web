/**
 * Mobile Hardware Service
 * Maneja capacidades de hardware móvil: NFC, Biometría, GPS, Cámara
 */

import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation, Position, WatchPositionCallback } from '@capacitor/geolocation';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Capacitor } from '@capacitor/core';
import { NativeBiometric, BiometryType } from 'capacitor-native-biometric';

export interface NFCCard {
  id: string;
  type: 'transit' | 'payment';
  balance?: number;
  lastUsed?: Date;
}

export interface BiometricResult {
  success: boolean;
  error?: string;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

class MobileHardwareService {
  private isNativePlatform = Capacitor.isNativePlatform();
  private watchId: string | null = null;

  // ==================== BIOMETRÍA ====================

  /**
   * Verifica si la biometría está disponible
   */
  async isBiometricAvailable(): Promise<{ available: boolean; type?: BiometryType }> {
    if (!this.isNativePlatform) {
      return { available: false };
    }

    try {
      const result = await NativeBiometric.isAvailable();
      return {
        available: result.isAvailable,
        type: result.biometryType
      };
    } catch (error) {
      console.error('Biometric check error:', error);
      return { available: false };
    }
  }

  /**
   * Autentica con biometría
   */
  async authenticateWithBiometric(reason: string = 'Verificar identidad'): Promise<BiometricResult> {
    if (!this.isNativePlatform) {
      return { success: false, error: 'Not available on web' };
    }

    try {
      await NativeBiometric.verifyIdentity({
        reason,
        title: 'CityTransit',
        subtitle: 'Autenticación requerida',
        description: reason,
      });

      // Vibración de éxito
      await this.vibrate('success');

      return { success: true };
    } catch (error: any) {
      await this.vibrate('error');
      return { success: false, error: error.message || 'Authentication failed' };
    }
  }

  /**
   * Guarda credenciales con biometría
   */
  async saveCredentials(username: string, password: string): Promise<boolean> {
    if (!this.isNativePlatform) return false;

    try {
      await NativeBiometric.setCredentials({
        username,
        password,
        server: 'citytransit.app',
      });
      return true;
    } catch (error) {
      console.error('Error saving credentials:', error);
      return false;
    }
  }

  /**
   * Obtiene credenciales guardadas
   */
  async getCredentials(): Promise<{ username: string; password: string } | null> {
    if (!this.isNativePlatform) return null;

    try {
      const credentials = await NativeBiometric.getCredentials({
        server: 'citytransit.app',
      });
      return credentials;
    } catch (error) {
      console.error('Error getting credentials:', error);
      return null;
    }
  }

  // ==================== GPS / GEOLOCATION ====================

  /**
   * Obtiene la ubicación actual
   */
  async getCurrentLocation(): Promise<LocationData | null> {
    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      });

      return {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp
      };
    } catch (error) {
      console.error('Error getting location:', error);
      return null;
    }
  }

  /**
   * Observa la ubicación en tiempo real
   */
  async watchLocation(callback: (location: LocationData) => void): Promise<string> {
    const watchCallback: WatchPositionCallback = (position, err) => {
      if (err) {
        console.error('Location watch error:', err);
        return;
      }

      if (position) {
        callback({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        });
      }
    };

    this.watchId = await Geolocation.watchPosition(
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      },
      watchCallback
    );

    return this.watchId;
  }

  /**
   * Detiene el monitoreo de ubicación
   */
  async clearLocationWatch(): Promise<void> {
    if (this.watchId) {
      await Geolocation.clearWatch({ id: this.watchId });
      this.watchId = null;
    }
  }

  /**
   * Calcula distancia entre dos puntos (Haversine formula)
   */
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Radio de la Tierra en km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distancia en km
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // ==================== CÁMARA ====================

  /**
   * Toma una foto
   */
  async takePhoto(): Promise<string | null> {
    if (!this.isNativePlatform) {
      console.warn('Camera only available on native platforms');
      return null;
    }

    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera
      });

      return image.base64String || null;
    } catch (error) {
      console.error('Camera error:', error);
      return null;
    }
  }

  /**
   * Selecciona foto de la galería
   */
  async pickPhoto(): Promise<string | null> {
    if (!this.isNativePlatform) return null;

    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.Base64,
        source: CameraSource.Photos
      });

      return image.base64String || null;
    } catch (error) {
      console.error('Gallery error:', error);
      return null;
    }
  }

  /**
   * Escanea código QR/Barcode
   * Nota: Requiere integración con una librería de escaneo como @capacitor-community/barcode-scanner
   */
  async scanQRCode(): Promise<string | null> {
    // Por ahora retorna null, requiere plugin adicional
    console.warn('QR scanning requires additional plugin: @capacitor-community/barcode-scanner');
    return null;
  }

  // ==================== NFC ====================

  /**
   * Lee tarjeta NFC
   * Nota: Actualmente Capacitor no tiene plugin oficial de NFC estable
   * Se puede usar capacitor-nfc o implementar plugin nativo custom
   */
  async readNFCCard(): Promise<NFCCard | null> {
    if (!this.isNativePlatform) {
      console.warn('NFC only available on native platforms');
      return null;
    }

    // Simulación por ahora - en producción usar plugin real
    console.warn('NFC reading requires custom native plugin implementation');
    
    // Ejemplo de respuesta simulada
    return {
      id: 'NFC_' + Math.random().toString(36).substr(2, 9),
      type: 'transit',
      balance: 50.00,
      lastUsed: new Date()
    };
  }

  /**
   * Escribe en tarjeta NFC
   */
  async writeNFCCard(data: Partial<NFCCard>): Promise<boolean> {
    if (!this.isNativePlatform) return false;

    console.warn('NFC writing requires custom native plugin implementation');
    return false;
  }

  /**
   * Verifica si NFC está disponible
   */
  async isNFCAvailable(): Promise<boolean> {
    if (!this.isNativePlatform) return false;

    // En Android, verificar si tiene NFC
    // En iOS 13+, también hay soporte limitado
    const platform = Capacitor.getPlatform();
    return platform === 'android' || platform === 'ios';
  }

  // ==================== HAPTICS / VIBRACIÓN ====================

  /**
   * Vibración táctil
   */
  async vibrate(type: 'light' | 'medium' | 'heavy' | 'success' | 'error' = 'medium'): Promise<void> {
    if (!this.isNativePlatform) return;

    try {
      switch (type) {
        case 'light':
          await Haptics.impact({ style: ImpactStyle.Light });
          break;
        case 'medium':
          await Haptics.impact({ style: ImpactStyle.Medium });
          break;
        case 'heavy':
          await Haptics.impact({ style: ImpactStyle.Heavy });
          break;
        case 'success':
          await Haptics.notification({ type: NotificationType.Success });
          break;
        case 'error':
          await Haptics.notification({ type: NotificationType.Error });
          break;
      }
    } catch (error) {
      console.error('Haptics error:', error);
    }
  }

  /**
   * Verifica si el dispositivo es nativo
   */
  isNative(): boolean {
    return this.isNativePlatform;
  }

  /**
   * Obtiene la plataforma actual
   */
  getPlatform(): 'ios' | 'android' | 'web' {
    return Capacitor.getPlatform() as 'ios' | 'android' | 'web';
  }
}

// Singleton
export const mobileHardwareService = new MobileHardwareService();
