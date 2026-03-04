'use client'

import { useAuthStore } from '@/store/authStore'
import { useRouter, usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Bus,
  MapPin,
  Receipt,
  Settings,
  LogOut,
  X,
} from 'lucide-react'
<<<<<<< HEAD
import CityTransitLogo from '@/components/ui/CityTransitLogo'
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031

interface SidebarProps {
  open: boolean
  setOpen: (open: boolean) => void
}

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Usuarios', href: '/dashboard/users', icon: Users },
  { name: 'Tarjetas', href: '/dashboard/cards', icon: CreditCard },
  { name: 'Vehículos', href: '/dashboard/vehicles', icon: Bus },
  { name: 'Rutas', href: '/dashboard/routes', icon: MapPin },
  { name: 'Transacciones', href: '/dashboard/transactions', icon: Receipt },
  { name: 'Configuración', href: '/dashboard/settings', icon: Settings },
]

export default function Sidebar({ open, setOpen }: SidebarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { logout, user } = useAuthStore()

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-neutral-900/50 backdrop-blur-sm z-20 lg:hidden animate-fade-in"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border-r border-neutral-200 dark:border-slate-700 shadow-soft-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 bg-gradient-to-r from-primary-500 to-secondary-500 shadow-soft">
<<<<<<< HEAD
            <CityTransitLogo size="sm" variant="full" textClassName="text-white" />
=======
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <Bus className="h-5 w-5 text-white" />
              </div>
              <span className="text-white text-xl font-bold tracking-tight">CityTransit</span>
            </div>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            <button
              className="lg:hidden text-white hover:bg-white/20 p-1.5 rounded-lg transition-colors"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* User info */}
          <div className="px-4 py-4 border-b border-neutral-200 dark:border-slate-700">
            <div className="flex items-center p-3 rounded-xl bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-slate-700 dark:to-slate-600">
              <div className="flex-shrink-0">
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center shadow-md">
                  <span className="text-white font-bold text-lg">
                    {user?.nombreCompleto.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">
                  {user?.nombreCompleto}
                </p>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 font-medium">
                  {user?.rol}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <button
                  key={item.name}
                  onClick={() => {
                    router.push(item.href)
                    setOpen(false)
                  }}
                  className={`w-full group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 text-primary-700 dark:text-primary-300 shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-slate-700/50 hover:text-primary-600 dark:hover:text-primary-400'
                  }`}
                >
                  <item.icon className={`mr-3 h-5 w-5 transition-transform duration-200 ${
                    isActive ? 'scale-110' : 'group-hover:scale-110'
                  }`} />
                  {item.name}
                  {isActive && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse" />
                  )}
                </button>
              )
            })}
          </nav>

          {/* Logout */}
          <div className="px-4 py-4 border-t border-neutral-200 dark:border-slate-700">
            <button
              onClick={handleLogout}
              className="w-full group flex items-center px-4 py-3 text-sm font-medium text-danger-600 dark:text-danger-400 hover:bg-danger-50 dark:hover:bg-danger-900/20 rounded-xl transition-all duration-200"
            >
              <LogOut className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
