/// <reference types="jest" />
/**
 * Mock for @capacitor/push-notifications
 */
export interface PushNotificationSchema {
  title?: string;
  body?: string;
  id: string;
  data: Record<string, unknown>;
}

export interface ActionPerformed {
  actionId: string;
  notification: PushNotificationSchema;
}

export const PushNotifications = {
  register: jest.fn().mockResolvedValue(undefined),
  requestPermissions: jest.fn().mockResolvedValue({ receive: 'granted' }),
  checkPermissions: jest.fn().mockResolvedValue({ receive: 'granted' }),
  getDeliveredNotifications: jest.fn().mockResolvedValue({ notifications: [] }),
  removeDeliveredNotifications: jest.fn().mockResolvedValue(undefined),
  removeAllDeliveredNotifications: jest.fn().mockResolvedValue(undefined),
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
