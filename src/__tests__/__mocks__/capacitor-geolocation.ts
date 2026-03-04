/// <reference types="jest" />
/**
 * Mock for @capacitor/geolocation
 */
export const Geolocation = {
  getCurrentPosition: jest.fn().mockResolvedValue({
    coords: {
      latitude: 40.7128,
      longitude: -74.0060,
      accuracy: 10,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
    },
    timestamp: Date.now(),
  }),
  watchPosition: jest.fn().mockImplementation((options, callback) => {
    // Simulate position updates
    const watchId = 'mock-watch-id';
    setTimeout(() => {
      callback({
        coords: {
          latitude: 40.7128,
          longitude: -74.0060,
          accuracy: 10,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: Date.now(),
      });
    }, 100);
    return Promise.resolve(watchId);
  }),
  clearWatch: jest.fn().mockResolvedValue(undefined),
  checkPermissions: jest.fn().mockResolvedValue({ location: 'granted', coarseLocation: 'granted' }),
  requestPermissions: jest.fn().mockResolvedValue({ location: 'granted', coarseLocation: 'granted' }),
};
