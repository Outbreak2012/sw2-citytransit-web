/// <reference types="jest" />
/**
 * Mock for capacitor-native-biometric
 */
export const BiometryType = {
  NONE: 0,
  TOUCH_ID: 1,
  FACE_ID: 2,
  FINGERPRINT: 3,
  FACE_AUTHENTICATION: 4,
  IRIS_AUTHENTICATION: 5,
  MULTIPLE: 6,
};

export const NativeBiometric = {
  isAvailable: jest.fn().mockResolvedValue({
    isAvailable: true,
    biometryType: BiometryType.FINGERPRINT,
    errorCode: 0,
  }),
  verifyIdentity: jest.fn().mockResolvedValue(undefined),
  setCredentials: jest.fn().mockResolvedValue(undefined),
  getCredentials: jest.fn().mockResolvedValue({
    username: 'testuser@citytransit.com',
    password: 'testpassword123',
  }),
  deleteCredentials: jest.fn().mockResolvedValue(undefined),
};

// Helper to simulate biometric failure
export const mockBiometricFailure = () => {
  NativeBiometric.verifyIdentity.mockRejectedValueOnce(new Error('Biometric authentication failed'));
};

// Helper to simulate biometric unavailable
export const mockBiometricUnavailable = () => {
  NativeBiometric.isAvailable.mockResolvedValueOnce({
    isAvailable: false,
    biometryType: BiometryType.NONE,
    errorCode: 1,
  });
};
