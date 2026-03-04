/// <reference types="jest" />
/**
 * Mock for @capacitor/haptics
 */
export const ImpactStyle = {
  Heavy: 'HEAVY',
  Medium: 'MEDIUM',
  Light: 'LIGHT',
};

export const NotificationType = {
  Success: 'SUCCESS',
  Warning: 'WARNING',
  Error: 'ERROR',
};

export const Haptics = {
  impact: jest.fn().mockResolvedValue(undefined),
  notification: jest.fn().mockResolvedValue(undefined),
  vibrate: jest.fn().mockResolvedValue(undefined),
  selectionStart: jest.fn().mockResolvedValue(undefined),
  selectionChanged: jest.fn().mockResolvedValue(undefined),
  selectionEnd: jest.fn().mockResolvedValue(undefined),
};
