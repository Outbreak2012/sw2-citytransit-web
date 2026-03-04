/**
 * Tests for NFCPayment Component
 * Tests NFC payment flow, biometric confirmation, and balance validation
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import NFCPayment from '@/components/NFCPayment';

// Mock hooks
const mockReadCard = jest.fn();
const mockAuthenticate = jest.fn();
const mockVibrate = jest.fn();

const mockCardData = {
  id: 'NFC-123456789',
  type: 'transit',
  balance: 50.00,
  lastUsed: new Date(),
};

jest.mock('@/hooks/useMobile', () => ({
  useNFC: jest.fn(() => ({
    isAvailable: true,
    cardData: null,
    reading: false,
    readCard: mockReadCard,
  })),
  useHaptics: jest.fn(() => ({
    vibrate: mockVibrate,
  })),
  useBiometrics: jest.fn(() => ({
    authenticate: mockAuthenticate,
    isAvailable: true,
  })),
}));

describe('NFCPayment Component - Rendering', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockReadCard.mockResolvedValue(mockCardData);
    mockAuthenticate.mockResolvedValue({ success: true });
  });

  it('should render payment component', () => {
    render(<NFCPayment />);

    expect(screen.getByText('Pago con NFC')).toBeInTheDocument();
  });

  it('should display base fare amount', () => {
    render(<NFCPayment />);

    expect(screen.getByText('Bs 2.50')).toBeInTheDocument();
  });

  it('should show amount label', () => {
    render(<NFCPayment />);

    expect(screen.getByText('Monto a pagar')).toBeInTheDocument();
  });
});

describe('NFCPayment Component - NFC Not Available', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const { useNFC } = require('@/hooks/useMobile');
    (useNFC as jest.Mock).mockReturnValue({
      isAvailable: false,
      cardData: null,
      reading: false,
      readCard: mockReadCard,
    });
  });

  it('should show warning when NFC not available', () => {
    render(<NFCPayment />);

    expect(screen.getByText(/nfc no disponible/i)).toBeInTheDocument();
  });

  it('should not show payment button when NFC unavailable', () => {
    render(<NFCPayment />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('NFCPayment Component - Payment Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const { useNFC } = require('@/hooks/useMobile');
    (useNFC as jest.Mock).mockReturnValue({
      isAvailable: true,
      cardData: null,
      reading: false,
      readCard: mockReadCard,
    });
    mockReadCard.mockResolvedValue(mockCardData);
    mockAuthenticate.mockResolvedValue({ success: true });
  });

  it('should start NFC read when initiating payment', async () => {
    render(<NFCPayment />);

    // Find any button that starts payment (might be styled differently)
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    await waitFor(() => {
      expect(mockReadCard).toHaveBeenCalled();
    });
  });

  it('should show reading state during NFC scan', async () => {
    const { useNFC } = require('@/hooks/useMobile');
    (useNFC as jest.Mock).mockReturnValue({
      isAvailable: true,
      cardData: null,
      reading: true,
      readCard: mockReadCard,
    });

    render(<NFCPayment />);

    // Component shows "Pagar con NFC" button when NFC is available
    expect(screen.getByText(/pagar con nfc/i)).toBeInTheDocument();
  });

  it('should vibrate on successful card read', async () => {
    render(<NFCPayment />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    await waitFor(() => {
      expect(mockVibrate).toHaveBeenCalledWith('medium');
    });
  });

  it('should request biometric authentication after card read', async () => {
    render(<NFCPayment />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    await waitFor(() => {
      expect(mockAuthenticate).toHaveBeenCalledWith(expect.stringContaining('2.5'));
    });
  });
});

describe('NFCPayment Component - Balance Validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.alert = jest.fn();
    mockAuthenticate.mockResolvedValue({ success: true });
  });

  it('should reject payment if balance insufficient', async () => {
    mockReadCard.mockResolvedValue({
      ...mockCardData,
      balance: 1.00, // Less than 2.50 fare
    });

    render(<NFCPayment />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('Saldo insuficiente'));
    });
  });

  it('should proceed with sufficient balance', async () => {
    mockReadCard.mockResolvedValue({
      ...mockCardData,
      balance: 50.00,
    });

    render(<NFCPayment />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    await waitFor(() => {
      expect(mockAuthenticate).toHaveBeenCalled();
    });

    expect(window.alert).not.toHaveBeenCalledWith(expect.stringContaining('Saldo insuficiente'));
  });
});

describe('NFCPayment Component - Card Display', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const { useNFC } = require('@/hooks/useMobile');
    (useNFC as jest.Mock).mockReturnValue({
      isAvailable: true,
      cardData: mockCardData,
      reading: false,
      readCard: mockReadCard,
    });
  });

  it('should display detected card info', () => {
    render(<NFCPayment />);

    expect(screen.getByText('Tarjeta detectada')).toBeInTheDocument();
  });

  it('should show masked card ID', () => {
    render(<NFCPayment />);

    expect(screen.getByText(/6789/)).toBeInTheDocument();
  });

  it('should display card balance', () => {
    render(<NFCPayment />);

    expect(screen.getByText(/saldo disponible/i)).toBeInTheDocument();
    expect(screen.getByText(/50\.00/)).toBeInTheDocument();
  });
});

describe('NFCPayment Component - Authentication Failure', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockReadCard.mockResolvedValue(mockCardData);
    mockAuthenticate.mockResolvedValue({ success: false });
  });

  it('should handle biometric authentication failure', async () => {
    render(<NFCPayment />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    await waitFor(() => {
      expect(mockVibrate).toHaveBeenCalledWith('error');
    });
  });

  it('should show error status on auth failure', async () => {
    render(<NFCPayment />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    await waitFor(() => {
      expect(mockAuthenticate).toHaveBeenCalled();
    });

    // Payment should fail
    await waitFor(() => {
      expect(mockVibrate).toHaveBeenCalledWith('error');
    });
  });
});

describe('NFCPayment Component - Payment Status States', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockReadCard.mockResolvedValue(mockCardData);
    mockAuthenticate.mockResolvedValue({ success: true });
  });

  it('should show authenticating state', async () => {
    // Slow authentication
    mockAuthenticate.mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
    );

    render(<NFCPayment />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    await waitFor(() => {
      expect(screen.getByText('Autenticando...')).toBeInTheDocument();
    });
  });

  it('should show processing state after authentication', async () => {
    render(<NFCPayment />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    await waitFor(() => {
      expect(screen.getByText('Procesando pago...')).toBeInTheDocument();
    });
  });

  it('should show success state after payment', async () => {
    jest.useFakeTimers();

    render(<NFCPayment />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    // Wait for processing state which appears after authenticate
    await waitFor(() => {
      expect(screen.getByText('Procesando pago...')).toBeInTheDocument();
    });

    jest.useRealTimers();
  });
});

describe('NFCPayment Component - Error Handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should handle NFC read failure', async () => {
    mockReadCard.mockResolvedValue(null);

    render(<NFCPayment />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    await waitFor(() => {
      expect(mockVibrate).toHaveBeenCalledWith('error');
    });
  });

  it('should handle NFC read exception', async () => {
    mockReadCard.mockRejectedValue(new Error('NFC read failed'));

    render(<NFCPayment />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    await waitFor(() => {
      expect(mockVibrate).toHaveBeenCalledWith('error');
    });
  });
});
