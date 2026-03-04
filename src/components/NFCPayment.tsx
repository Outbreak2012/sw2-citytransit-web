/**
 * Mobile NFC Payment Component
 * Componente para pagos con tarjeta NFC
 */

'use client';

import { useState } from 'react';
import { useNFC, useHaptics, useBiometrics } from '@/hooks/useMobile';

export default function NFCPayment() {
  const { isAvailable, cardData, reading, readCard } = useNFC();
  const { vibrate } = useHaptics();
  const { authenticate } = useBiometrics();
  
  const [amount, setAmount] = useState(2.50); // Tarifa base
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'reading' | 'authenticating' | 'processing' | 'success' | 'error'>('idle');

  const handlePayment = async () => {
    try {
      setPaymentStatus('reading');
      
      // Leer tarjeta NFC
      const card = await readCard();
      
      if (!card) {
        await vibrate('error');
        setPaymentStatus('error');
        return;
      }

      await vibrate('medium');
      
      // Verificar saldo
      if (card.balance && card.balance < amount) {
        alert(`Saldo insuficiente. Saldo actual: Bs ${card.balance}`);
        setPaymentStatus('error');
        return;
      }

      // Autenticar con biometría
      setPaymentStatus('authenticating');
      const authResult = await authenticate('Confirmar pago de Bs ' + amount);
      
      if (!authResult.success) {
        await vibrate('error');
        setPaymentStatus('error');
        return;
      }

      // Procesar pago
      setPaymentStatus('processing');
      await processPayment(card.id, amount);
      
      await vibrate('success');
      setPaymentStatus('success');
      
      setTimeout(() => {
        setPaymentStatus('idle');
      }, 3000);
      
    } catch (error) {
      console.error('Payment error:', error);
      await vibrate('error');
      setPaymentStatus('error');
    }
  };

  const processPayment = async (cardId: string, amount: number) => {
    // Simular procesamiento de pago
    return new Promise((resolve) => {
      setTimeout(resolve, 2000);
    });
  };

  if (!isAvailable) {
    return (
      <div className="card-elevated p-8 text-center animate-fade-in">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-warning-100 dark:bg-warning-900/30 rounded-2xl mb-4">
          <svg className="w-8 h-8 text-warning-600 dark:text-warning-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <p className="text-neutral-700 dark:text-neutral-300 font-semibold">NFC no disponible en este dispositivo</p>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Activa NFC en los ajustes de tu dispositivo</p>
      </div>
    );
  }

  return (
    <div className="card-elevated p-6 animate-fade-in-up max-w-md mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-primary-400 to-secondary-500 rounded-xl shadow-glow-primary mb-3">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">Pago con NFC</h2>
      </div>

      {/* Monto */}
      <div className="mb-6 text-center py-6 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-slate-700/50 dark:to-slate-600/50 rounded-2xl">
        <p className="text-sm text-neutral-500 dark:text-neutral-400 font-medium mb-1">Monto a pagar</p>
        <p className="text-5xl font-extrabold text-gradient">Bs {amount.toFixed(2)}</p>
        <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-2">Tarifa estándar</p>
      </div>

      {/* Card Info */}
      {cardData && (
        <div className="mb-6 bg-gradient-to-r from-primary-500 via-secondary-500 to-accent-500 text-white p-5 rounded-2xl shadow-glow-primary relative overflow-hidden animate-scale-in">
          {/* Card shine effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 animate-shimmer" />
          <div className="relative">
            <p className="text-xs text-white/70 font-medium uppercase tracking-wider">Tarjeta detectada</p>
            <p className="text-xl font-bold mt-1 tracking-widest">**** **** **** {cardData.id.slice(-4)}</p>
            <div className="flex items-center justify-between mt-3">
              <span className="text-sm text-white/80">Saldo disponible</span>
              <span className="text-lg font-bold">Bs {cardData.balance?.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Status */}
      {paymentStatus !== 'idle' && (
        <div className="mb-6 animate-fade-in">
          {paymentStatus === 'reading' && (
            <div className="text-center py-6">
              <div className="relative w-20 h-20 mx-auto mb-4">
                {/* NFC wave rings */}
                <div className="absolute inset-0 rounded-full border-2 border-primary-400 animate-nfc-wave" />
                <div className="absolute inset-0 rounded-full border-2 border-primary-400 animate-nfc-wave-delay" />
                <div className="absolute inset-2 rounded-full bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center">
                  <svg className="w-8 h-8 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
              <p className="text-neutral-700 dark:text-neutral-200 font-semibold">Acerca tu tarjeta al lector NFC...</p>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">Mantén cerca hasta que vibre</p>
            </div>
          )}
          
          {paymentStatus === 'authenticating' && (
            <div className="text-center py-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-secondary-50 dark:bg-secondary-900/30 rounded-2xl mb-3 animate-pulse">
                <svg className="w-8 h-8 text-secondary-600 dark:text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <p className="text-neutral-700 dark:text-neutral-200 font-semibold">Autenticando...</p>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">Usa tu huella o Face ID</p>
            </div>
          )}

          {paymentStatus === 'processing' && (
            <div className="text-center py-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-50 dark:bg-primary-900/30 rounded-2xl mb-3">
                <svg className="w-8 h-8 text-primary-600 dark:text-primary-400 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <p className="text-neutral-700 dark:text-neutral-200 font-semibold">Procesando pago...</p>
              {/* Progress bar */}
              <div className="w-48 mx-auto mt-3 h-1.5 bg-neutral-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full animate-shimmer" style={{ width: '70%' }} />
              </div>
            </div>
          )}

          {paymentStatus === 'success' && (
            <div className="text-center py-6 animate-bounce-soft">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-success-100 dark:bg-success-900/30 rounded-full mb-3 shadow-glow-success">
                <svg className="w-8 h-8 text-success-600 dark:text-success-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-success-600 dark:text-success-400 font-bold text-xl">¡Pago exitoso!</p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Bs {amount.toFixed(2)} debitados</p>
            </div>
          )}

          {paymentStatus === 'error' && (
            <div className="text-center py-6 animate-fade-in">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-danger-100 dark:bg-danger-900/30 rounded-full mb-3">
                <svg className="w-8 h-8 text-danger-600 dark:text-danger-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-danger-600 dark:text-danger-400 font-bold text-xl">Error en el pago</p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Intenta de nuevo</p>
            </div>
          )}
        </div>
      )}

      {/* Pay Button */}
      <button
        onClick={handlePayment}
        disabled={reading || paymentStatus !== 'idle'}
        className="w-full btn-gradient py-4 rounded-xl text-lg disabled:opacity-50 disabled:transform-none neon-glow"
      >
        {paymentStatus === 'idle' ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            Pagar con NFC
          </span>
        ) : 'Procesando...'}
      </button>

      {/* Info */}
      <p className="text-xs text-neutral-400 dark:text-neutral-500 text-center mt-4 flex items-center justify-center gap-1.5">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Asegúrate de que NFC esté habilitado en tu dispositivo
      </p>
    </div>
  );
}
