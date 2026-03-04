/**
 * Tests for MobileRouteTracker Component
 * Tests GPS tracking, distance calculation, notifications and demand prediction
 */

import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MobileRouteTracker from '@/components/MobileRouteTracker';

// Mock hooks
const mockGetCurrentLocation = jest.fn();
const mockCalculateDistance = jest.fn();
const mockScheduleNotification = jest.fn();
const mockVibrate = jest.fn();
const mockPredict = jest.fn();

const mockLocation = {
  latitude: 40.7128,
  longitude: -74.0060,
  accuracy: 10,
  timestamp: Date.now(),
};

const mockPrediction = {
  route_id: 1,
  predicted_demand: 150,
  confidence: 0.85,
  timestamp: new Date().toISOString(),
};

jest.mock('@/hooks/useMobile', () => ({
  useGeolocation: jest.fn(() => ({
    location: mockLocation,
    loading: false,
    error: null,
    getCurrentLocation: mockGetCurrentLocation,
    calculateDistance: mockCalculateDistance,
  })),
  usePushNotifications: jest.fn(() => ({
    scheduleNotification: mockScheduleNotification,
    isEnabled: true,
  })),
  useHaptics: jest.fn(() => ({
    vibrate: mockVibrate,
  })),
  useDemandPrediction: jest.fn(() => ({
    prediction: mockPrediction,
    loading: false,
    error: null,
    predict: mockPredict,
  })),
}));

const mockRoute = {
  id: 1,
  name: 'Ruta Centro - Norte',
  destination: {
    lat: 40.7580,
    lon: -73.9855,
  },
};

describe('MobileRouteTracker Component - Rendering', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCalculateDistance.mockReturnValue(5.0); // 5 km
  });

  it('should render route name', () => {
    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('Ruta Centro - Norte')).toBeInTheDocument();
  });

  it('should display current location section', () => {
    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('Tu ubicación')).toBeInTheDocument();
  });

  it('should show latitude and longitude', () => {
    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText(/latitud/i)).toBeInTheDocument();
    expect(screen.getByText(/longitud/i)).toBeInTheDocument();
  });

  it('should show location accuracy', () => {
    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText(/precisión/i)).toBeInTheDocument();
  });

  it('should display map placeholder', () => {
    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('Mapa en tiempo real')).toBeInTheDocument();
  });
});

describe('MobileRouteTracker Component - Distance Calculation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should display distance in kilometers when >= 1km', () => {
    mockCalculateDistance.mockReturnValue(5.25);

    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('5.25 km')).toBeInTheDocument();
  });

  it('should display distance in meters when < 1km', () => {
    mockCalculateDistance.mockReturnValue(0.45);

    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('450 m')).toBeInTheDocument();
  });

  it('should show distance to destination section', () => {
    mockCalculateDistance.mockReturnValue(3.0);

    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('Distancia al destino')).toBeInTheDocument();
  });

  it('should calculate distance with correct coordinates', () => {
    render(<MobileRouteTracker route={mockRoute} />);

    expect(mockCalculateDistance).toHaveBeenCalledWith(
      mockRoute.destination.lat,
      mockRoute.destination.lon
    );
  });
});

describe('MobileRouteTracker Component - Proximity Notifications', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should trigger notification when close to destination (< 500m)', async () => {
    mockCalculateDistance.mockReturnValue(0.3); // 300m

    render(<MobileRouteTracker route={mockRoute} />);

    await waitFor(() => {
      expect(mockScheduleNotification).toHaveBeenCalledWith(
        'Llegando a destino',
        expect.stringContaining('Ruta Centro - Norte'),
        expect.any(Date)
      );
    });
  });

  it('should trigger haptic feedback when approaching destination', async () => {
    mockCalculateDistance.mockReturnValue(0.3);

    render(<MobileRouteTracker route={mockRoute} />);

    await waitFor(() => {
      expect(mockVibrate).toHaveBeenCalledWith('success');
    });
  });

  it('should not trigger notification when far from destination', () => {
    mockCalculateDistance.mockReturnValue(5.0); // 5km

    render(<MobileRouteTracker route={mockRoute} />);

    expect(mockScheduleNotification).not.toHaveBeenCalled();
  });

  it('should only trigger notification once when approaching', async () => {
    mockCalculateDistance.mockReturnValue(0.3);

    const { rerender } = render(<MobileRouteTracker route={mockRoute} />);

    await waitFor(() => {
      expect(mockScheduleNotification).toHaveBeenCalledTimes(1);
    });

    // Rerender to simulate location update
    rerender(<MobileRouteTracker route={mockRoute} />);

    // Should still only have been called once
    expect(mockScheduleNotification).toHaveBeenCalledTimes(1);
  });
});

describe('MobileRouteTracker Component - Demand Prediction', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCalculateDistance.mockReturnValue(5.0);
  });

  it('should display demand prediction section', () => {
    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('Demanda predicha')).toBeInTheDocument();
  });

  it('should show predicted passenger count', () => {
    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText(/150/)).toBeInTheDocument();
    expect(screen.getByText(/pasajeros/i)).toBeInTheDocument();
  });

  it('should show prediction confidence', () => {
    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('Confianza: 85%')).toBeInTheDocument();
  });

  it('should fetch prediction for route', () => {
    const { useDemandPrediction } = require('@/hooks/useMobile');
    
    render(<MobileRouteTracker route={mockRoute} />);

    expect(useDemandPrediction).toHaveBeenCalledWith(mockRoute.id);
  });
});

describe('MobileRouteTracker Component - Loading States', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should show loading message when getting location', () => {
    const { useGeolocation } = require('@/hooks/useMobile');
    (useGeolocation as jest.Mock).mockReturnValueOnce({
      location: null,
      loading: true,
      error: null,
      getCurrentLocation: mockGetCurrentLocation,
      calculateDistance: mockCalculateDistance,
    });

    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('Obteniendo ubicación...')).toBeInTheDocument();
  });

  it('should show get location button when no location', () => {
    const { useGeolocation } = require('@/hooks/useMobile');
    (useGeolocation as jest.Mock).mockReturnValueOnce({
      location: null,
      loading: false,
      error: null,
      getCurrentLocation: mockGetCurrentLocation,
      calculateDistance: mockCalculateDistance,
    });

    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByRole('button', { name: /obtener ubicación/i })).toBeInTheDocument();
  });

  it('should trigger location fetch on button click', async () => {
    const { useGeolocation } = require('@/hooks/useMobile');
    (useGeolocation as jest.Mock).mockReturnValueOnce({
      location: null,
      loading: false,
      error: null,
      getCurrentLocation: mockGetCurrentLocation,
      calculateDistance: mockCalculateDistance,
    });

    render(<MobileRouteTracker route={mockRoute} />);

    const button = screen.getByRole('button', { name: /obtener ubicación/i });
    await userEvent.click(button);

    expect(mockGetCurrentLocation).toHaveBeenCalled();
  });
});

describe('MobileRouteTracker Component - Without Prediction', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCalculateDistance.mockReturnValue(5.0);
  });

  it('should not show prediction section when no prediction available', () => {
    const { useDemandPrediction } = require('@/hooks/useMobile');
    (useDemandPrediction as jest.Mock).mockImplementation(() => ({
      prediction: null,
      loading: false,
      error: null,
      predict: mockPredict,
    }));

    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.queryByText('Demanda predicha')).not.toBeInTheDocument();
  });
});

describe('MobileRouteTracker Component - Location Updates', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should update distance when location changes', () => {
    const { useGeolocation } = require('@/hooks/useMobile');
    
    // Initial location
    (useGeolocation as jest.Mock).mockImplementation(() => ({
      location: mockLocation,
      loading: false,
      error: null,
      getCurrentLocation: mockGetCurrentLocation,
      calculateDistance: jest.fn().mockReturnValue(5.0),
    }));

    const { rerender } = render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('5.00 km')).toBeInTheDocument();

    // Updated location (closer)
    (useGeolocation as jest.Mock).mockImplementation(() => ({
      location: { ...mockLocation, latitude: 40.75 },
      loading: false,
      error: null,
      getCurrentLocation: mockGetCurrentLocation,
      calculateDistance: jest.fn().mockReturnValue(2.0),
    }));

    rerender(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('2.00 km')).toBeInTheDocument();
  });
});

describe('MobileRouteTracker Component - Edge Cases', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Restore default mock implementations after previous tests may have overridden them
    const { useGeolocation, useDemandPrediction } = require('@/hooks/useMobile');
    (useGeolocation as jest.Mock).mockImplementation(() => ({
      location: mockLocation,
      loading: false,
      error: null,
      getCurrentLocation: mockGetCurrentLocation,
      calculateDistance: mockCalculateDistance,
    }));
    (useDemandPrediction as jest.Mock).mockImplementation(() => ({
      prediction: mockPrediction,
      loading: false,
      error: null,
      predict: mockPredict,
    }));
  });

  it('should handle zero distance', () => {
    mockCalculateDistance.mockReturnValue(0);

    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('0 m')).toBeInTheDocument();
  });

  it('should handle very small distances', () => {
    mockCalculateDistance.mockReturnValue(0.001); // 1 meter

    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('1 m')).toBeInTheDocument();
  });

  it('should handle large distances', () => {
    mockCalculateDistance.mockReturnValue(100.5);

    render(<MobileRouteTracker route={mockRoute} />);

    expect(screen.getByText('100.50 km')).toBeInTheDocument();
  });
});
