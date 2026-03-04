/**
 * Tests for Geolocation functionality
 * Tests the useGeolocation hook and mobileHardware geolocation methods
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { useGeolocation } from '@/hooks/useMobile';

// Mock location data
const mockLocation = {
  latitude: 40.7128,
  longitude: -74.0060,
  accuracy: 10,
  timestamp: Date.now(),
};

const mockDestination = {
  lat: 40.7580,
  lon: -73.9855,
};

// Mock the mobileHardware service
jest.mock('@/services/mobileHardware', () => ({
  mobileHardwareService: {
    getCurrentLocation: jest.fn().mockResolvedValue({
      latitude: 40.7128,
      longitude: -74.0060,
      accuracy: 10,
      timestamp: Date.now(),
    }),
    watchLocation: jest.fn().mockImplementation((callback) => {
      // Simulate position updates
      setTimeout(() => {
        callback({
          latitude: 40.7129,
          longitude: -74.0061,
          accuracy: 8,
          timestamp: Date.now(),
        });
      }, 50);
      return Promise.resolve('watch-id-123');
    }),
    clearLocationWatch: jest.fn().mockResolvedValue(undefined),
    calculateDistance: jest.fn().mockImplementation((lat1, lon1, lat2, lon2) => {
      // Simplified distance calculation (returns ~5km for NYC coordinates)
      const R = 6371; // Earth's radius in km
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    }),
    vibrate: jest.fn().mockResolvedValue(undefined),
  },
}));

describe('useGeolocation Hook - Basic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with null location', () => {
    const { result } = renderHook(() => useGeolocation(false));

    expect(result.current.location).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it('should get current location on demand', async () => {
    const { result } = renderHook(() => useGeolocation(false));

    await act(async () => {
      await result.current.getCurrentLocation();
    });

    expect(result.current.location).toEqual(expect.objectContaining({
      latitude: 40.7128,
      longitude: -74.0060,
      accuracy: 10,
    }));
    expect(result.current.loading).toBe(false);
  });

  it('should set loading state while getting location', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    
    mobileHardwareService.getCurrentLocation.mockImplementationOnce(() => {
      return new Promise((resolve) => {
        setTimeout(() => resolve(mockLocation), 100);
      });
    });

    const { result } = renderHook(() => useGeolocation(false));

    let getLocationPromise: Promise<void>;
    act(() => {
      getLocationPromise = result.current.getCurrentLocation();
    });

    expect(result.current.loading).toBe(true);

    await act(async () => {
      await getLocationPromise;
    });

    expect(result.current.loading).toBe(false);
  });
});

describe('useGeolocation Hook - Watch Mode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should watch position when enabled', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');

    const { result } = renderHook(() => useGeolocation(true));

    await waitFor(() => {
      expect(mobileHardwareService.watchLocation).toHaveBeenCalled();
    });
  });

  it('should update location when position changes', async () => {
    const { result } = renderHook(() => useGeolocation(true));

    await waitFor(() => {
      expect(result.current.location).not.toBeNull();
    });

    expect(result.current.location?.latitude).toBeCloseTo(40.71, 1);
  });

  it('should clear watch on unmount', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');

    const { unmount } = renderHook(() => useGeolocation(true));

    await waitFor(() => {
      expect(mobileHardwareService.watchLocation).toHaveBeenCalled();
    });

    unmount();

    expect(mobileHardwareService.clearLocationWatch).toHaveBeenCalled();
  });
});

describe('useGeolocation Hook - Distance Calculation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should calculate distance to destination', async () => {
    const { result } = renderHook(() => useGeolocation(false));

    // First get a location
    await act(async () => {
      await result.current.getCurrentLocation();
    });

    // Calculate distance to Times Square
    const distance = result.current.calculateDistance(
      mockDestination.lat,
      mockDestination.lon
    );

    expect(distance).toBeGreaterThan(0);
    expect(distance).toBeLessThan(10); // Should be around 5-6 km
  });

  it('should return null distance when location not available', () => {
    const { result } = renderHook(() => useGeolocation(false));

    const distance = result.current.calculateDistance(
      mockDestination.lat,
      mockDestination.lon
    );

    expect(distance).toBeNull();
  });

  it('should detect proximity to destination', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    
    // Set location very close to destination
    mobileHardwareService.getCurrentLocation.mockResolvedValueOnce({
      latitude: mockDestination.lat,
      longitude: mockDestination.lon,
      accuracy: 10,
      timestamp: Date.now(),
    });

    // Distance should be ~0
    mobileHardwareService.calculateDistance.mockReturnValueOnce(0.001);

    const { result } = renderHook(() => useGeolocation(false));

    await act(async () => {
      await result.current.getCurrentLocation();
    });

    const distance = result.current.calculateDistance(
      mockDestination.lat,
      mockDestination.lon
    );

    expect(distance).toBeLessThan(0.5); // Less than 500m
  });
});

describe('useGeolocation Hook - Error Handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should handle location permission denied', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    mobileHardwareService.getCurrentLocation.mockRejectedValueOnce(
      new Error('Location permission denied')
    );

    const { result } = renderHook(() => useGeolocation(false));

    await act(async () => {
      await result.current.getCurrentLocation();
    });

    expect(result.current.error).toBe('Location permission denied');
    expect(result.current.location).toBeNull();
  });

  it('should handle location timeout', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    mobileHardwareService.getCurrentLocation.mockRejectedValueOnce(
      new Error('Location request timed out')
    );

    const { result } = renderHook(() => useGeolocation(false));

    await act(async () => {
      await result.current.getCurrentLocation();
    });

    expect(result.current.error).toBe('Location request timed out');
  });

  it('should handle GPS unavailable', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    mobileHardwareService.getCurrentLocation.mockRejectedValueOnce(
      new Error('GPS not available')
    );

    const { result } = renderHook(() => useGeolocation(false));

    await act(async () => {
      await result.current.getCurrentLocation();
    });

    expect(result.current.error).toBe('GPS not available');
  });

  it('should clear error on successful location fetch', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');

    // First fail
    mobileHardwareService.getCurrentLocation.mockRejectedValueOnce(
      new Error('Temporary error')
    );

    const { result } = renderHook(() => useGeolocation(false));

    await act(async () => {
      await result.current.getCurrentLocation();
    });

    expect(result.current.error).toBe('Temporary error');

    // Then succeed
    await act(async () => {
      await result.current.getCurrentLocation();
    });

    expect(result.current.error).toBeNull();
    expect(result.current.location).not.toBeNull();
  });
});

describe('Geolocation Integration Scenarios', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should track route with continuous updates', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    
    let updateCount = 0;
    mobileHardwareService.watchLocation.mockImplementation((callback: (location: { latitude: number; longitude: number; accuracy: number; timestamp: number }) => void) => {
      const interval = setInterval(() => {
        updateCount++;
        callback({
          latitude: 40.7128 + (updateCount * 0.001),
          longitude: -74.0060,
          accuracy: 10,
          timestamp: Date.now(),
        });
        if (updateCount >= 3) clearInterval(interval);
      }, 30);
      return Promise.resolve('watch-id');
    });

    const { result } = renderHook(() => useGeolocation(true));

    await waitFor(() => {
      expect(result.current.location).not.toBeNull();
    }, { timeout: 200 });

    expect(result.current.location?.latitude).toBeGreaterThan(40.71);
  });

  it('should calculate ETA based on distance and speed', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    
    // Return 5km distance
    mobileHardwareService.calculateDistance.mockReturnValue(5.0);

    const { result } = renderHook(() => useGeolocation(false));

    await act(async () => {
      await result.current.getCurrentLocation();
    });

    const distance = result.current.calculateDistance(
      mockDestination.lat,
      mockDestination.lon
    );

    // Assuming average bus speed of 20 km/h
    const avgSpeedKmH = 20;
    const etaMinutes = (distance! / avgSpeedKmH) * 60;

    expect(etaMinutes).toBeCloseTo(15, 0); // ~15 minutes ETA
  });
});
