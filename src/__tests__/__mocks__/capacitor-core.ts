/// <reference types="jest" />
/**
 * Mock for @capacitor/core
 */
export const Capacitor = {
  isNativePlatform: jest.fn(() => true),
  getPlatform: jest.fn(() => 'android'),
  isPluginAvailable: jest.fn(() => true),
  convertFileSrc: jest.fn((path: string) => path),
};

export const registerPlugin = jest.fn();

export const WebPlugin = class WebPlugin {};
