/**
 * Mobile-Enhanced Login Component
 * Componente de login con soporte para biometría
 */

'use client';

import { useState } from 'react';
import CityTransitLogo from '@/components/ui/CityTransitLogo';
import { useBiometrics, usePlatform, useHaptics } from '@/hooks/useMobile';

export default function MobileLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { isAvailable, biometricType, authenticate, saveCredentials, getCredentials } = useBiometrics();
  const { isNative } = usePlatform();
  const { vibrate } = useHaptics();

  const handleBiometricLogin = async () => {
    setLoading(true);
    
    try {
      // Autenticar con biometría
      const result = await authenticate('Ingresar a CityTransit');
      
      if (result.success) {
        // Obtener credenciales guardadas
        const credentials = await getCredentials();
        
        if (credentials) {
          // Hacer login con las credenciales
          await loginWithCredentials(credentials.username, credentials.password);
          await vibrate('success');
        } else {
          alert('No hay credenciales guardadas. Inicia sesión normalmente primero.');
        }
      } else {
        await vibrate('error');
        alert('Autenticación biométrica fallida');
      }
    } catch (error) {
      console.error('Biometric login error:', error);
      await vibrate('error');
    } finally {
      setLoading(false);
    }
  };

  const handleNormalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await loginWithCredentials(email, password);
      await vibrate('success');
      
      // Si hay biometría disponible, preguntar si guardar credenciales
      if (isAvailable && isNative) {
        const shouldSave = confirm('¿Deseas habilitar inicio de sesión con biometría?');
        if (shouldSave) {
          await saveCredentials(email, password);
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      await vibrate('error');
      alert('Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const loginWithCredentials = async (username: string, password: string) => {
    // Implementar lógica de login real aquí
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    localStorage.setItem('authToken', data.token);
    
    // Redirigir al dashboard
    window.location.href = '/dashboard';
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-100 via-secondary-100 to-accent-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-4 safe-top safe-bottom relative overflow-hidden">
      {/* Decorative background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary-300/30 dark:bg-primary-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-secondary-300/30 dark:bg-secondary-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent-200/20 dark:bg-accent-500/5 rounded-full blur-3xl" />
      </div>

      <div className="glass-strong rounded-3xl shadow-soft-xl p-8 w-full max-w-md relative z-10 animate-fade-in-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4 transform hover:scale-105 transition-transform duration-300">
            <CityTransitLogo size="lg" variant="full" textClassName="text-neutral-900 dark:text-neutral-50" />
          </div>
        </div>

        {/* Biometric Login Button */}
        {isAvailable && isNative && (
          <button
            onClick={handleBiometricLogin}
            disabled={loading}
            className="w-full mb-6 btn-gradient py-4 rounded-xl flex items-center justify-center gap-3 disabled:opacity-50 disabled:transform-none neon-glow"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Autenticando...
              </span>
            ) : (
              <>
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <span className="font-semibold">Ingresar con {biometricType === 'face' ? 'Face ID' : 'Huella'}</span>
              </>
            )}
          </button>
        )}

        {isAvailable && isNative && (
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-200 dark:border-slate-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-white/80 dark:bg-slate-800/80 text-neutral-500 dark:text-neutral-400 rounded-full text-xs font-medium">
                o ingresa con email
              </span>
            </div>
          </div>
        )}

        {/* Normal Login Form */}
        <form onSubmit={handleNormalLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
              Email
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-neutral-400 group-focus-within:text-primary-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-3 input-glass rounded-xl text-sm"
                placeholder="tu@email.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
              Contraseña
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-neutral-400 group-focus-within:text-primary-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-3 input-glass rounded-xl text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-gradient py-3.5 rounded-xl disabled:opacity-50 disabled:transform-none"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Ingresando...
              </span>
            ) : 'Ingresar'}
          </button>
        </form>

        <p className="text-center text-sm text-neutral-500 dark:text-neutral-400 mt-6">
          ¿No tienes cuenta?{' '}
          <a href="/register" className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-semibold hover:underline transition-colors">
            Regístrate
          </a>
        </p>
      </div>
    </div>
  );
}
