/// <reference types="jest" />
/**
 * Mock for @capacitor/local-notifications
 */
export const LocalNotifications = {
  schedule: jest.fn().mockResolvedValue({
    notifications: [{ id: 1 }],
  }),
  getPending: jest.fn().mockResolvedValue({ notifications: [] }),
  cancel: jest.fn().mockResolvedValue(undefined),
  requestPermissions: jest.fn().mockResolvedValue({ display: 'granted' }),
  checkPermissions: jest.fn().mockResolvedValue({ display: 'granted' }),
  createChannel: jest.fn().mockResolvedValue(undefined),
  deleteChannel: jest.fn().mockResolvedValue(undefined),
  listChannels: jest.fn().mockResolvedValue({ channels: [] }),
  addListener: jest.fn().mockImplementation((event: string, callback: () => void) => {
    return {
      remove: jest.fn(),
    };
  }),
  removeAllListeners: jest.fn().mockResolvedValue(undefined),
};
