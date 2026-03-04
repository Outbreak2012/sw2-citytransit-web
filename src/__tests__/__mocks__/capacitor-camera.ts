/// <reference types="jest" />
/**
 * Mock for @capacitor/camera
 */
export const CameraResultType = {
  Uri: 'uri',
  Base64: 'base64',
  DataUrl: 'dataUrl',
};

export const CameraSource = {
  Camera: 'CAMERA',
  Photos: 'PHOTOS',
  Prompt: 'PROMPT',
};

export const Camera = {
  getPhoto: jest.fn().mockResolvedValue({
    base64String: 'mock-base64-image-data',
    dataUrl: 'data:image/jpeg;base64,mock-base64-image-data',
    path: '/mock/path/to/photo.jpg',
    webPath: 'blob:http://localhost/mock-photo',
    format: 'jpeg',
  }),
  pickImages: jest.fn().mockResolvedValue({
    photos: [
      { path: '/mock/path/photo1.jpg', webPath: 'blob:http://localhost/photo1' },
    ],
  }),
  checkPermissions: jest.fn().mockResolvedValue({ camera: 'granted', photos: 'granted' }),
  requestPermissions: jest.fn().mockResolvedValue({ camera: 'granted', photos: 'granted' }),
};
