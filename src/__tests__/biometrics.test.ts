/**
 * Tests for Biometrics functionality
 * Tests the useBiometrics hook and mobileHardware biometric methods
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { useBiometrics } from '@/hooks/useMobile';
import { NativeBiometric, BiometryType, mockBiometricFailure, mockBiometricUnavailable } from './__mocks__/capacitor-native-biometric';

// Mock the mobileHardware service
jest.mock('@/services/mobileHardware', () => ({
  mobileHardwareService: {
    isBiometricAvailable: jest.fn().mockResolvedValue({
      available: true,
      type: 3, // FINGERPRINT
    }),
    authenticateWithBiometric: jest.fn().mockResolvedValue({
      success: true,
    }),
    saveCredentials: jest.fn().mockResolvedValue(true),
    getCredentials: jest.fn().mockResolvedValue({
      username: 'testuser@citytransit.com',
      password: 'testpassword123',
    }),
  },
}));

describe('useBiometrics Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should check biometric availability on mount', async () => {
    const { result } = renderHook(() => useBiometrics());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });
  });

  it('should return biometric type when available', async () => {
    const { result } = renderHook(() => useBiometrics());

    await waitFor(() => {
      expect(result.current.biometricType).toBeDefined();
    });
  });

  it('should authenticate successfully with biometrics', async () => {
    const { result } = renderHook(() => useBiometrics());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    let authResult;
    await act(async () => {
      authResult = await result.current.authenticate('Test authentication');
    });

    expect(authResult).toEqual({ success: true });
  });

  it('should save credentials successfully', async () => {
    const { result } = renderHook(() => useBiometrics());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    let saveResult;
    await act(async () => {
      saveResult = await result.current.saveCredentials('user@test.com', 'password123');
    });

    expect(saveResult).toBe(true);
  });

  it('should retrieve saved credentials', async () => {
    const { result } = renderHook(() => useBiometrics());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    let credentials;
    await act(async () => {
      credentials = await result.current.getCredentials();
    });

    expect(credentials).toEqual({
      username: 'testuser@citytransit.com',
      password: 'testpassword123',
    });
  });
});

describe('Biometric Authentication Scenarios', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should handle biometric authentication failure', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    mobileHardwareService.authenticateWithBiometric.mockResolvedValueOnce({
      success: false,
      error: 'User cancelled',
    });

    const { result } = renderHook(() => useBiometrics());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    let authResult: { success: boolean; error?: string } | undefined;
    await act(async () => {
      authResult = await result.current.authenticate('Test');
    });

    expect(authResult?.success).toBe(false);
    expect(authResult?.error).toBe('User cancelled');
  });

  it('should handle biometric unavailable scenario', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    mobileHardwareService.isBiometricAvailable.mockResolvedValueOnce({
      available: false,
      type: undefined,
    });

    const { result } = renderHook(() => useBiometrics());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(false);
    });

    expect(result.current.biometricType).toBeUndefined();
  });

  it('should handle credential save failure', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    mobileHardwareService.saveCredentials.mockResolvedValueOnce(false);

    const { result } = renderHook(() => useBiometrics());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    let saveResult;
    await act(async () => {
      saveResult = await result.current.saveCredentials('user@test.com', 'password123');
    });

    expect(saveResult).toBe(false);
  });

  it('should handle missing credentials', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    mobileHardwareService.getCredentials.mockResolvedValueOnce(null);

    const { result } = renderHook(() => useBiometrics());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    let credentials;
    await act(async () => {
      credentials = await result.current.getCredentials();
    });

    expect(credentials).toBeNull();
  });
});

describe('NativeBiometric Direct Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return correct availability status', async () => {
    const result = await NativeBiometric.isAvailable();
    
    expect(result.isAvailable).toBe(true);
    expect(result.biometryType).toBe(BiometryType.FINGERPRINT);
  });

  it('should verify identity successfully', async () => {
    await expect(NativeBiometric.verifyIdentity({
      reason: 'Test verification',
      title: 'CityTransit',
    })).resolves.toBeUndefined();
  });

  it('should store and retrieve credentials', async () => {
    await NativeBiometric.setCredentials({
      username: 'test@example.com',
      password: 'securepassword',
      server: 'citytransit.app',
    });

    const credentials = await NativeBiometric.getCredentials({
      server: 'citytransit.app',
    });

    expect(credentials.username).toBe('testuser@citytransit.com');
    expect(credentials.password).toBe('testpassword123');
  });
});
