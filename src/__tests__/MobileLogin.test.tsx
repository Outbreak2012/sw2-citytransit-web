/**
 * Tests for MobileLogin Component
 * Tests login functionality, biometric authentication, and form handling
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MobileLogin from '@/components/MobileLogin';

// Mock hooks
const mockAuthenticate = jest.fn();
const mockSaveCredentials = jest.fn();
const mockGetCredentials = jest.fn();
const mockVibrate = jest.fn();

jest.mock('@/hooks/useMobile', () => ({
  useBiometrics: jest.fn(() => ({
    isAvailable: true,
    biometricType: 'fingerprint',
    authenticate: mockAuthenticate,
    saveCredentials: mockSaveCredentials,
    getCredentials: mockGetCredentials,
  })),
  usePlatform: jest.fn(() => ({
    isNative: true,
    platform: 'android',
  })),
  useHaptics: jest.fn(() => ({
    vibrate: mockVibrate,
  })),
}));

// Mock fetch
global.fetch = jest.fn();

describe('MobileLogin Component - Rendering', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ token: 'test-token' }),
    });
    mockAuthenticate.mockResolvedValue({ success: true });
    mockGetCredentials.mockResolvedValue({
      username: 'test@test.com',
      password: 'password123',
    });
  });

  it('should render login form', () => {
    render(<MobileLogin />);

    expect(screen.getByText('CityTransit')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('tu@email.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ingresar$/i })).toBeInTheDocument();
  });

  it('should render biometric login button when available', () => {
    render(<MobileLogin />);

    expect(screen.getByText(/ingresar con huella/i)).toBeInTheDocument();
  });

  it('should show divider between biometric and email login', () => {
    render(<MobileLogin />);

    expect(screen.getByText(/o ingresa con email/i)).toBeInTheDocument();
  });

  it('should render registration link', () => {
    render(<MobileLogin />);

    expect(screen.getByText(/¿no tienes cuenta\?/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /regístrate/i })).toBeInTheDocument();
  });
});

describe('MobileLogin Component - Biometric Login', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ token: 'test-token' }),
    });
    mockAuthenticate.mockResolvedValue({ success: true });
    mockGetCredentials.mockResolvedValue({
      username: 'test@test.com',
      password: 'password123',
    });
  });

  it('should trigger biometric authentication on button click', async () => {
    render(<MobileLogin />);

    const biometricButton = screen.getByText(/ingresar con huella/i);
    fireEvent.click(biometricButton);

    await waitFor(() => {
      expect(mockAuthenticate).toHaveBeenCalledWith('Ingresar a CityTransit');
    });
  });

  it('should fetch credentials after successful biometric auth', async () => {
    render(<MobileLogin />);

    const biometricButton = screen.getByText(/ingresar con huella/i);
    fireEvent.click(biometricButton);

    await waitFor(() => {
      expect(mockGetCredentials).toHaveBeenCalled();
    });
  });

  it('should call API with credentials after biometric success', async () => {
    render(<MobileLogin />);

    const biometricButton = screen.getByText(/ingresar con huella/i);
    fireEvent.click(biometricButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/auth/login'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            username: 'test@test.com',
            password: 'password123',
          }),
        })
      );
    });
  });

  it('should vibrate success on successful biometric login', async () => {
    render(<MobileLogin />);

    const biometricButton = screen.getByText(/ingresar con huella/i);
    fireEvent.click(biometricButton);

    await waitFor(() => {
      expect(mockVibrate).toHaveBeenCalledWith('success');
    });
  });

  it('should handle biometric authentication failure', async () => {
    mockAuthenticate.mockResolvedValueOnce({ success: false });
    window.alert = jest.fn();

    render(<MobileLogin />);

    const biometricButton = screen.getByText(/ingresar con huella/i);
    fireEvent.click(biometricButton);

    await waitFor(() => {
      expect(mockVibrate).toHaveBeenCalledWith('error');
      expect(window.alert).toHaveBeenCalledWith('Autenticación biométrica fallida');
    });
  });

  it('should handle missing stored credentials', async () => {
    mockGetCredentials.mockResolvedValueOnce(null);
    window.alert = jest.fn();

    render(<MobileLogin />);

    const biometricButton = screen.getByText(/ingresar con huella/i);
    fireEvent.click(biometricButton);

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        'No hay credenciales guardadas. Inicia sesión normalmente primero.'
      );
    });
  });
});

describe('MobileLogin Component - Email Login', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ token: 'test-token' }),
    });
    mockSaveCredentials.mockResolvedValue(true);
  });

  it('should update email input on change', async () => {
    render(<MobileLogin />);

    const emailInput = screen.getByPlaceholderText('tu@email.com');
    await userEvent.type(emailInput, 'user@example.com');

    expect(emailInput).toHaveValue('user@example.com');
  });

  it('should update password input on change', async () => {
    render(<MobileLogin />);

    const passwordInput = screen.getByPlaceholderText('••••••••');
    await userEvent.type(passwordInput, 'mypassword');

    expect(passwordInput).toHaveValue('mypassword');
  });

  it('should submit form with email and password', async () => {
    render(<MobileLogin />);

    const emailInput = screen.getByPlaceholderText('tu@email.com');
    const passwordInput = screen.getByPlaceholderText('••••••••');
    const submitButton = screen.getByRole('button', { name: /^ingresar$/i });

    await userEvent.type(emailInput, 'user@example.com');
    await userEvent.type(passwordInput, 'password123');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/auth/login'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            username: 'user@example.com',
            password: 'password123',
          }),
        })
      );
    });
  });

  it('should store token after successful login', async () => {
    render(<MobileLogin />);

    const emailInput = screen.getByPlaceholderText('tu@email.com');
    const passwordInput = screen.getByPlaceholderText('••••••••');
    const submitButton = screen.getByRole('button', { name: /^ingresar$/i });

    await userEvent.type(emailInput, 'user@example.com');
    await userEvent.type(passwordInput, 'password123');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(localStorage.setItem).toHaveBeenCalledWith('authToken', 'test-token');
    });
  });

  it('should handle login failure', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
    });
    window.alert = jest.fn();

    render(<MobileLogin />);

    const emailInput = screen.getByPlaceholderText('tu@email.com');
    const passwordInput = screen.getByPlaceholderText('••••••••');
    const submitButton = screen.getByRole('button', { name: /^ingresar$/i });

    await userEvent.type(emailInput, 'user@example.com');
    await userEvent.type(passwordInput, 'wrongpassword');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockVibrate).toHaveBeenCalledWith('error');
      expect(window.alert).toHaveBeenCalledWith('Error al iniciar sesión');
    });
  });

  it('should prompt to save biometric credentials after successful login', async () => {
    window.confirm = jest.fn(() => true);

    render(<MobileLogin />);

    const emailInput = screen.getByPlaceholderText('tu@email.com');
    const passwordInput = screen.getByPlaceholderText('••••••••');
    const submitButton = screen.getByRole('button', { name: /^ingresar$/i });

    await userEvent.type(emailInput, 'user@example.com');
    await userEvent.type(passwordInput, 'password123');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(window.confirm).toHaveBeenCalledWith(
        '¿Deseas habilitar inicio de sesión con biometría?'
      );
    });
  });

  it('should save credentials when user confirms', async () => {
    window.confirm = jest.fn(() => true);

    render(<MobileLogin />);

    const emailInput = screen.getByPlaceholderText('tu@email.com');
    const passwordInput = screen.getByPlaceholderText('••••••••');
    const submitButton = screen.getByRole('button', { name: /^ingresar$/i });

    await userEvent.type(emailInput, 'user@example.com');
    await userEvent.type(passwordInput, 'password123');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockSaveCredentials).toHaveBeenCalledWith('user@example.com', 'password123');
    });
  });

  it('should not save credentials when user declines', async () => {
    window.confirm = jest.fn(() => false);

    render(<MobileLogin />);

    const emailInput = screen.getByPlaceholderText('tu@email.com');
    const passwordInput = screen.getByPlaceholderText('••••••••');
    const submitButton = screen.getByRole('button', { name: /^ingresar$/i });

    await userEvent.type(emailInput, 'user@example.com');
    await userEvent.type(passwordInput, 'password123');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(window.confirm).toHaveBeenCalled();
    });

    expect(mockSaveCredentials).not.toHaveBeenCalled();
  });
});

describe('MobileLogin Component - Loading States', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should show loading state during form submission', async () => {
    (global.fetch as jest.Mock).mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve({
        ok: true,
        json: () => Promise.resolve({ token: 'test' }),
      }), 100))
    );

    render(<MobileLogin />);

    const emailInput = screen.getByPlaceholderText('tu@email.com');
    const passwordInput = screen.getByPlaceholderText('••••••••');
    const submitButton = screen.getByRole('button', { name: /^ingresar$/i });

    await userEvent.type(emailInput, 'user@example.com');
    await userEvent.type(passwordInput, 'password123');
    fireEvent.click(submitButton);

    expect(screen.getByText('Ingresando...')).toBeInTheDocument();
  });

  it('should disable buttons while loading', async () => {
    (global.fetch as jest.Mock).mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve({
        ok: true,
        json: () => Promise.resolve({ token: 'test' }),
      }), 100))
    );

    render(<MobileLogin />);

    const emailInput = screen.getByPlaceholderText('tu@email.com');
    const passwordInput = screen.getByPlaceholderText('••••••••');
    const submitButton = screen.getByRole('button', { name: /^ingresar$/i });

    await userEvent.type(emailInput, 'user@example.com');
    await userEvent.type(passwordInput, 'password123');
    fireEvent.click(submitButton);

    expect(submitButton).toBeDisabled();
  });
});

describe('MobileLogin Component - Non-Native Platform', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock as web platform
    const { usePlatform } = require('@/hooks/useMobile');
    (usePlatform as jest.Mock).mockReturnValue({
      isNative: false,
      platform: 'web',
    });
  });

  it('should hide biometric button on web platform', () => {
    const { usePlatform } = require('@/hooks/useMobile');
    (usePlatform as jest.Mock).mockReturnValue({
      isNative: false,
      platform: 'web',
    });

    render(<MobileLogin />);

    expect(screen.queryByText(/ingresar con huella/i)).not.toBeInTheDocument();
  });
});
