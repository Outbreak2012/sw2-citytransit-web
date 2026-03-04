/** @type {import('jest').Config} */
const config = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  testMatch: [
    '**/__tests__/**/*.test.ts',
    '**/__tests__/**/*.test.tsx'
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    // Mock Capacitor modules for testing
    '^@capacitor/core$': '<rootDir>/src/__tests__/__mocks__/capacitor-core.ts',
    '^@capacitor/camera$': '<rootDir>/src/__tests__/__mocks__/capacitor-camera.ts',
    '^@capacitor/geolocation$': '<rootDir>/src/__tests__/__mocks__/capacitor-geolocation.ts',
    '^@capacitor/haptics$': '<rootDir>/src/__tests__/__mocks__/capacitor-haptics.ts',
    '^@capacitor/push-notifications$': '<rootDir>/src/__tests__/__mocks__/capacitor-push-notifications.ts',
    '^@capacitor/local-notifications$': '<rootDir>/src/__tests__/__mocks__/capacitor-local-notifications.ts',
    '^capacitor-native-biometric$': '<rootDir>/src/__tests__/__mocks__/capacitor-native-biometric.ts',
  },
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/setup.ts'],
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      tsconfig: 'tsconfig.test.json'
    }]
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/**/__mocks__/**'
  ],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 50,
      lines: 50,
      statements: 50
    }
  }
};

module.exports = config;
