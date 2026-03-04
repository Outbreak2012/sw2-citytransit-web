'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { authService } from '@/services/authService'
<<<<<<< HEAD
import { Bus, User, Mail, CreditCard, Lock, ShieldCheck } from 'lucide-react'
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031

const registerSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
  email: z.string().email('Email inválido'),
  documentoIdentidad: z.string().min(5, 'Documento inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
})

type RegisterFormData = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setIsLoading(true)
      setError(null)

      await authService.register({
        nombreCompleto: data.nombre,
        email: data.email,
        telefono: data.documentoIdentidad, // Usamos el documento como teléfono temporalmente
        password: data.password,
        rol: 'ADMIN',
        idiomaPreferido: 'es'
      })

      // Redirigir al login después del registro exitoso
      router.push('/login?registered=true')
    } catch (error: any) {
      console.error('Register error:', error)
      setError(error.response?.data?.message || 'Error al registrar usuario')
    } finally {
      setIsLoading(false)
    }
  }

  return (
<<<<<<< HEAD
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-100 via-secondary-100 to-accent-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 px-4 py-8 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-secondary-300/30 dark:bg-secondary-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary-300/30 dark:bg-primary-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-1/3 right-1/4 w-60 h-60 bg-accent-200/20 dark:bg-accent-500/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-md w-full space-y-6 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl p-10 rounded-3xl shadow-soft-xl border border-neutral-200/50 dark:border-slate-700/50 relative z-10 animate-fade-in-up">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center">
            <div className="bg-gradient-to-br from-secondary-400 to-primary-500 p-4 rounded-2xl shadow-glow-secondary transform hover:scale-105 transition-transform duration-300">
              <Bus className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="mt-5 text-3xl font-extrabold text-neutral-900 dark:text-neutral-50">
            CityTransit Admin
          </h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400 font-medium">
            Crear cuenta de administrador
          </p>
=======
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            PayTransit Admin
          </h1>
          <p className="text-gray-600">Crear cuenta de administrador</p>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
        </div>

        {/* Error Alert */}
        {error && (
<<<<<<< HEAD
          <div className="p-4 bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 rounded-xl flex items-center gap-3 animate-slide-in">
            <div className="w-8 h-8 bg-danger-100 dark:bg-danger-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-danger-600 dark:text-danger-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01" />
              </svg>
            </div>
            <p className="text-danger-600 dark:text-danger-400 text-sm font-medium">{error}</p>
=======
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
          </div>
        )}

        {/* Form */}
<<<<<<< HEAD
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
              Nombre Completo
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-neutral-400 group-focus-within:text-primary-500 transition-colors" />
              </div>
              <input
                {...register('nombre')}
                type="text"
                className="appearance-none block w-full pl-10 pr-4 py-3 border border-neutral-300 dark:border-slate-600 rounded-xl bg-neutral-50/50 dark:bg-slate-700/50 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent sm:text-sm transition-all duration-200"
                placeholder="Juan Pérez"
              />
            </div>
            {errors.nombre && (
              <p className="mt-2 text-sm text-danger-600 dark:text-danger-400 font-medium">{errors.nombre.message}</p>
=======
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre Completo
            </label>
            <input
              {...register('nombre')}
              type="text"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Juan Pérez"
            />
            {errors.nombre && (
              <p className="mt-1 text-sm text-red-600">{errors.nombre.message}</p>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            )}
          </div>

          {/* Email */}
          <div>
<<<<<<< HEAD
            <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
              Email
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-neutral-400 group-focus-within:text-primary-500 transition-colors" />
              </div>
              <input
                {...register('email')}
                type="email"
                className="appearance-none block w-full pl-10 pr-4 py-3 border border-neutral-300 dark:border-slate-600 rounded-xl bg-neutral-50/50 dark:bg-slate-700/50 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent sm:text-sm transition-all duration-200"
                placeholder="admin@citytransit.com"
              />
            </div>
            {errors.email && (
              <p className="mt-2 text-sm text-danger-600 dark:text-danger-400 font-medium">{errors.email.message}</p>
=======
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              {...register('email')}
              type="email"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="admin@paytransit.com"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            )}
          </div>

          {/* Documento */}
          <div>
<<<<<<< HEAD
            <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
              Documento de Identidad
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <CreditCard className="h-5 w-5 text-neutral-400 group-focus-within:text-primary-500 transition-colors" />
              </div>
              <input
                {...register('documentoIdentidad')}
                type="text"
                className="appearance-none block w-full pl-10 pr-4 py-3 border border-neutral-300 dark:border-slate-600 rounded-xl bg-neutral-50/50 dark:bg-slate-700/50 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent sm:text-sm transition-all duration-200"
                placeholder="1234567890"
              />
            </div>
            {errors.documentoIdentidad && (
              <p className="mt-2 text-sm text-danger-600 dark:text-danger-400 font-medium">{errors.documentoIdentidad.message}</p>
=======
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Documento de Identidad
            </label>
            <input
              {...register('documentoIdentidad')}
              type="text"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="1234567890"
            />
            {errors.documentoIdentidad && (
              <p className="mt-1 text-sm text-red-600">{errors.documentoIdentidad.message}</p>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            )}
          </div>

          {/* Password */}
          <div>
<<<<<<< HEAD
            <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
              Contraseña
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-neutral-400 group-focus-within:text-primary-500 transition-colors" />
              </div>
              <input
                {...register('password')}
                type="password"
                className="appearance-none block w-full pl-10 pr-4 py-3 border border-neutral-300 dark:border-slate-600 rounded-xl bg-neutral-50/50 dark:bg-slate-700/50 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent sm:text-sm transition-all duration-200"
                placeholder="••••••••"
              />
            </div>
            {errors.password && (
              <p className="mt-2 text-sm text-danger-600 dark:text-danger-400 font-medium">{errors.password.message}</p>
=======
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contraseña
            </label>
            <input
              {...register('password')}
              type="password"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            )}
          </div>

          {/* Confirm Password */}
          <div>
<<<<<<< HEAD
            <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
              Confirmar Contraseña
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <ShieldCheck className="h-5 w-5 text-neutral-400 group-focus-within:text-primary-500 transition-colors" />
              </div>
              <input
                {...register('confirmPassword')}
                type="password"
                className="appearance-none block w-full pl-10 pr-4 py-3 border border-neutral-300 dark:border-slate-600 rounded-xl bg-neutral-50/50 dark:bg-slate-700/50 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent sm:text-sm transition-all duration-200"
                placeholder="••••••••"
              />
            </div>
            {errors.confirmPassword && (
              <p className="mt-2 text-sm text-danger-600 dark:text-danger-400 font-medium">{errors.confirmPassword.message}</p>
=======
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Confirmar Contraseña
            </label>
            <input
              {...register('confirmPassword')}
              type="password"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="••••••••"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
<<<<<<< HEAD
            className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-gradient-to-r from-secondary-500 to-primary-500 hover:from-secondary-600 hover:to-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Registrando...
              </div>
            ) : 'Crear Cuenta'}
=======
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Registrando...' : 'Crear Cuenta'}
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
          </button>
        </form>

        {/* Footer */}
<<<<<<< HEAD
        <div className="text-center">
          <p className="text-neutral-500 dark:text-neutral-400 text-sm">
            ¿Ya tienes una cuenta?{' '}
            <Link href="/login" className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-semibold hover:underline transition-colors">
=======
        <div className="mt-6 text-center">
          <p className="text-gray-600 text-sm">
            ¿Ya tienes una cuenta?{' '}
            <Link href="/login" className="text-blue-600 hover:underline font-medium">
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
