/**
 * Tests for NFC functionality
 * Tests the useNFC hook and mobileHardware NFC methods
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { useNFC } from '@/hooks/useMobile';

// Mock NFC card data
const mockCardData = {
  id: 'NFC-123456789',
  type: 'transit',
  balance: 50.00,
  lastUsed: new Date('2026-02-28T10:00:00'),
};

// Mock the mobileHardware service
jest.mock('@/services/mobileHardware', () => ({
  mobileHardwareService: {
    isNFCAvailable: jest.fn().mockResolvedValue(true),
    readNFCCard: jest.fn().mockResolvedValue({
      id: 'NFC-123456789',
      type: 'transit',
      balance: 50.00,
      lastUsed: new Date('2026-02-28T10:00:00'),
    }),
    writeNFCCard: jest.fn().mockResolvedValue(true),
    vibrate: jest.fn().mockResolvedValue(undefined),
  },
}));

describe('useNFC Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should check NFC availability on mount', async () => {
    const { result } = renderHook(() => useNFC());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });
  });

  it('should initialize with no card data', async () => {
    const { result } = renderHook(() => useNFC());

    expect(result.current.cardData).toBeNull();
    expect(result.current.reading).toBe(false);
  });

  it('should read NFC card successfully', async () => {
    const { result } = renderHook(() => useNFC());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    let cardData;
    await act(async () => {
      cardData = await result.current.readCard();
    });

    expect(cardData).toEqual(mockCardData);
    expect(result.current.cardData).toEqual(mockCardData);
    expect(result.current.reading).toBe(false);
  });

  it('should set reading state while reading card', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    
    // Simulate slow read
    mobileHardwareService.readNFCCard.mockImplementationOnce(() => {
      return new Promise((resolve) => {
        setTimeout(() => resolve(mockCardData), 100);
      });
    });

    const { result } = renderHook(() => useNFC());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    let readPromise: Promise<any>;
    act(() => {
      readPromise = result.current.readCard();
    });

    // Reading should be true immediately
    expect(result.current.reading).toBe(true);

    // Wait for read to complete
    await act(async () => {
      await readPromise;
    });

    expect(result.current.reading).toBe(false);
  });

  it('should write data to NFC card', async () => {
    const { result } = renderHook(() => useNFC());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    const newData = {
      id: 'NFC-123456789',
      balance: 75.00,
    };

    let writeResult;
    await act(async () => {
      writeResult = await result.current.writeCard(newData);
    });

    expect(writeResult).toBe(true);
  });
});

describe('NFC Error Handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should handle NFC not available', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    mobileHardwareService.isNFCAvailable.mockResolvedValueOnce(false);

    const { result } = renderHook(() => useNFC());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(false);
    });
  });

  it('should handle read card failure', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    mobileHardwareService.readNFCCard.mockRejectedValueOnce(new Error('NFC read failed'));

    const { result } = renderHook(() => useNFC());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    let cardData;
    await act(async () => {
      cardData = await result.current.readCard();
    });

    expect(cardData).toBeNull();
    expect(result.current.reading).toBe(false);
  });

  it('should handle write card failure', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    mobileHardwareService.writeNFCCard.mockRejectedValueOnce(new Error('NFC write failed'));

    const { result } = renderHook(() => useNFC());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    let writeResult;
    await act(async () => {
      writeResult = await result.current.writeCard({ balance: 100 });
    });

    expect(writeResult).toBe(false);
  });

  it('should handle NFC timeout', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    mobileHardwareService.readNFCCard.mockRejectedValueOnce(new Error('NFC operation timed out'));

    const { result } = renderHook(() => useNFC());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    let cardData;
    await act(async () => {
      cardData = await result.current.readCard();
    });

    expect(cardData).toBeNull();
  });
});

describe('NFC Payment Scenarios', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should read card with sufficient balance for payment', async () => {
    const { result } = renderHook(() => useNFC());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    await act(async () => {
      await result.current.readCard();
    });

    const paymentAmount = 2.50;
    const hasBalance = result.current.cardData?.balance >= paymentAmount;

    expect(hasBalance).toBe(true);
  });

  it('should detect insufficient balance', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');
    mobileHardwareService.readNFCCard.mockResolvedValueOnce({
      id: 'NFC-123456789',
      type: 'transit',
      balance: 1.00, // Insufficient
      lastUsed: new Date(),
    });

    const { result } = renderHook(() => useNFC());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    await act(async () => {
      await result.current.readCard();
    });

    const paymentAmount = 2.50;
    const hasBalance = (result.current.cardData?.balance || 0) >= paymentAmount;

    expect(hasBalance).toBe(false);
  });

  it('should update balance after successful payment write', async () => {
    const { mobileHardwareService } = require('@/services/mobileHardware');

    const { result } = renderHook(() => useNFC());

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });

    // Read initial card
    await act(async () => {
      await result.current.readCard();
    });

    const initialBalance = result.current.cardData.balance;
    const paymentAmount = 2.50;

    // Simulate balance update
    const newCardData = {
      ...result.current.cardData,
      balance: initialBalance - paymentAmount,
    };

    // Write updated balance
    await act(async () => {
      await result.current.writeCard(newCardData);
    });

    expect(mobileHardwareService.writeNFCCard).toHaveBeenCalledWith(newCardData);
  });
});
