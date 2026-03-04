/**
 * Custom React Hooks for Mobile Capabilities
 * Hooks para usar las capacidades móviles en componentes React
 */

import { useState, useEffect, useCallback } from 'react';
import { pushNotificationService } from '@/services/pushNotifications';
import { mobileHardwareService, LocationData, BiometricResult } from '@/services/mobileHardware';
import { onDeviceMLService, DemandPrediction, SentimentAnalysis } from '@/services/onDeviceML';
import { PushNotificationSchema } from '@capacitor/push-notifications';

// ==================== PUSH NOTIFICATIONS ====================

export function usePushNotifications() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [lastNotification, setLastNotification] = useState<PushNotificationSchema | null>(null);

  useEffect(() => {
    // Inicializar
    const init = async () => {
      try {
        await pushNotificationService.initialize();
        const enabled = await pushNotificationService.areEnabled();
        setIsEnabled(enabled);
        setToken(pushNotificationService.getToken());
      } catch (error) {
        console.error('Error initializing push notifications:', error);
      }
    };

    init();

    // Suscribirse a notificaciones
    const unsubscribe = pushNotificationService.onNotification((notification) => {
      setLastNotification(notification);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const scheduleNotification = useCallback(async (title: string, body: string, date: Date) => {
    await pushNotificationService.scheduleLocal({ title, body }, date);
  }, []);

  const cancelAll = useCallback(async () => {
    await pushNotificationService.cancelAll();
  }, []);

  return {
    isEnabled,
    token,
    lastNotification,
    scheduleNotification,
    cancelAll
  };
}

// ==================== BIOMETRÍA ====================

export function useBiometrics() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string | undefined>();

  useEffect(() => {
    const check = async () => {
      const result = await mobileHardwareService.isBiometricAvailable();
      setIsAvailable(result.available);
      setBiometricType(result.type?.toString());
    };
    check();
  }, []);

  const authenticate = useCallback(async (reason: string = 'Verificar identidad'): Promise<BiometricResult> => {
    return await mobileHardwareService.authenticateWithBiometric(reason);
  }, []);

  const saveCredentials = useCallback(async (username: string, password: string): Promise<boolean> => {
    return await mobileHardwareService.saveCredentials(username, password);
  }, []);

  const getCredentials = useCallback(async () => {
    return await mobileHardwareService.getCredentials();
  }, []);

  return {
    isAvailable,
    biometricType,
    authenticate,
    saveCredentials,
    getCredentials
  };
}

// ==================== GEOLOCATION ====================

export function useGeolocation(watch: boolean = false) {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const getCurrentLocation = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const loc = await mobileHardwareService.getCurrentLocation();
      setLocation(loc);
    } catch (err: any) {
      setError(err.message || 'Error getting location');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!watch) return;

    let watchId: string | null = null;

    const startWatch = async () => {
      try {
        watchId = await mobileHardwareService.watchLocation((loc) => {
          setLocation(loc);
        });
      } catch (err: any) {
        setError(err.message || 'Error watching location');
      }
    };

    startWatch();

    return () => {
      if (watchId) {
        mobileHardwareService.clearLocationWatch();
      }
    };
  }, [watch]);

  const calculateDistance = useCallback((lat: number, lon: number): number | null => {
    if (!location) return null;
    return mobileHardwareService.calculateDistance(
      location.latitude,
      location.longitude,
      lat,
      lon
    );
  }, [location]);

  return {
    location,
    error,
    loading,
    getCurrentLocation,
    calculateDistance
  };
}

// ==================== CÁMARA ====================

export function useCamera() {
  const [photo, setPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const takePhoto = useCallback(async () => {
    setLoading(true);
    try {
      const photoBase64 = await mobileHardwareService.takePhoto();
      setPhoto(photoBase64);
    } catch (error) {
      console.error('Error taking photo:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const pickPhoto = useCallback(async () => {
    setLoading(true);
    try {
      const photoBase64 = await mobileHardwareService.pickPhoto();
      setPhoto(photoBase64);
    } catch (error) {
      console.error('Error picking photo:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearPhoto = useCallback(() => {
    setPhoto(null);
  }, []);

  return {
    photo,
    loading,
    takePhoto,
    pickPhoto,
    clearPhoto
  };
}

// ==================== NFC ====================

export function useNFC() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [cardData, setCardData] = useState<any>(null);
  const [reading, setReading] = useState(false);

  useEffect(() => {
    const check = async () => {
      const available = await mobileHardwareService.isNFCAvailable();
      setIsAvailable(available);
    };
    check();
  }, []);

  const readCard = useCallback(async () => {
    setReading(true);
    try {
      const data = await mobileHardwareService.readNFCCard();
      setCardData(data);
      return data;
    } catch (error) {
      console.error('Error reading NFC:', error);
      return null;
    } finally {
      setReading(false);
    }
  }, []);

  const writeCard = useCallback(async (data: any) => {
    setReading(true);
    try {
      return await mobileHardwareService.writeNFCCard(data);
    } catch (error) {
      console.error('Error writing NFC:', error);
      return false;
    } finally {
      setReading(false);
    }
  }, []);

  return {
    isAvailable,
    cardData,
    reading,
    readCard,
    writeCard
  };
}

// ==================== HAPTICS ====================

export function useHaptics() {
  const vibrate = useCallback(async (type: 'light' | 'medium' | 'heavy' | 'success' | 'error' = 'medium') => {
    await mobileHardwareService.vibrate(type);
  }, []);

  return { vibrate };
}

// ==================== ON-DEVICE ML ====================

export function useDemandPrediction(routeId: number | null) {
  const [prediction, setPrediction] = useState<DemandPrediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const predict = useCallback(async (date: Date = new Date(), useCache: boolean = false) => {
    if (!routeId) return;

    setLoading(true);
    setError(null);

    try {
      const result = await onDeviceMLService.predictDemand(routeId, date, useCache);
      setPrediction(result);
    } catch (err: any) {
      setError(err.message || 'Error predicting demand');
    } finally {
      setLoading(false);
    }
  }, [routeId]);

  useEffect(() => {
    if (routeId) {
      predict();
    }
  }, [routeId, predict]);

  return {
    prediction,
    loading,
    error,
    predict
  };
}

export function useSentimentAnalysis() {
  const [analysis, setAnalysis] = useState<SentimentAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  const analyze = useCallback(async (text: string, useCache: boolean = false) => {
    if (!text.trim()) return;

    setLoading(true);
    try {
      const result = await onDeviceMLService.analyzeSentiment(text, useCache);
      setAnalysis(result);
    } catch (error) {
      console.error('Error analyzing sentiment:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    analysis,
    loading,
    analyze
  };
}

export function useMLCache() {
  const [stats, setStats] = useState({
    demand: 0,
    sentiment: 0,
    segments: 0,
    modelsLoaded: false
  });

  useEffect(() => {
    const updateStats = () => {
      setStats(onDeviceMLService.getCacheStats());
    };

    updateStats();
    
    // Actualizar cada 5 segundos
    const interval = setInterval(updateStats, 5000);

    return () => clearInterval(interval);
  }, []);

  const clearCache = useCallback((daysOld: number = 7) => {
    onDeviceMLService.clearOldCache(daysOld);
    setStats(onDeviceMLService.getCacheStats());
  }, []);

  const preloadRoute = useCallback(async (routeId: number, days: number = 7) => {
    await onDeviceMLService.preloadDemandForRoute(routeId, days);
    setStats(onDeviceMLService.getCacheStats());
  }, []);

  return {
    stats,
    clearCache,
    preloadRoute,
    isOffline: onDeviceMLService.isOffline()
  };
}

// ==================== PLATFORM INFO ====================

export function usePlatform() {
  const [platform, setPlatform] = useState<'ios' | 'android' | 'web'>('web');
  const [isNative, setIsNative] = useState(false);

  useEffect(() => {
    setPlatform(mobileHardwareService.getPlatform());
    setIsNative(mobileHardwareService.isNative());
  }, []);

  return {
    platform,
    isNative,
    isIOS: platform === 'ios',
    isAndroid: platform === 'android',
    isWeb: platform === 'web'
  };
}
