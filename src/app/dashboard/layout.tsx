'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
<<<<<<< HEAD
import { 
  LayoutDashboard, Users, CreditCard, Bus, Route, LogOut, Menu, Brain,
  Settings, BarChart3, Activity, Shield, ChevronDown, ChevronRight, PieChart
} from 'lucide-react'
import CityTransitLogo from '@/components/ui/CityTransitLogo'
=======
import { LayoutDashboard, Users, CreditCard, Bus, Route, LogOut, Menu, Brain } from 'lucide-react'
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
import { useState } from 'react'

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: Brain, label: 'ML & Deep Learning', href: '/dashboard/ml' },
<<<<<<< HEAD
  { icon: PieChart, label: 'Business Intelligence', href: '/dashboard/bi' },
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
  { icon: Users, label: 'Usuarios', href: '/dashboard/usuarios' },
  { icon: CreditCard, label: 'Tarjetas', href: '/dashboard/tarjetas' },
  { icon: Bus, label: 'Vehículos', href: '/dashboard/vehiculos' },
  { icon: Route, label: 'Rutas', href: '/dashboard/rutas' }
]

<<<<<<< HEAD
const adminItems = [
  { icon: BarChart3, label: 'Reportes', href: '/dashboard/reportes' },
  { icon: Activity, label: 'Monitoreo', href: '/dashboard/monitoreo' },
  { icon: Shield, label: 'Auditoría', href: '/dashboard/auditoria' },
  { icon: Settings, label: 'Configuración', href: '/dashboard/configuracion' }
]

=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthStore()
  const [sidebarOpen, setSidebarOpen] = useState(true)
<<<<<<< HEAD
  const [adminMenuOpen, setAdminMenuOpen] = useState(true)
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-r border-neutral-200 dark:border-slate-700 transition-all duration-300 shadow-soft`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-neutral-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              {sidebarOpen && (
<<<<<<< HEAD
                <CityTransitLogo size="sm" variant="full" textClassName="text-neutral-900 dark:text-neutral-50" />
=======
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-secondary-400 rounded-lg flex items-center justify-center">
                    <Bus className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">PayTransit</h2>
                </div>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
              )}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-neutral-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <Menu className="w-5 h-5 text-neutral-600 dark:text-neutral-300" />
              </button>
            </div>
          </div>

          {/* Navigation */}
<<<<<<< HEAD
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
=======
          <nav className="flex-1 p-4 space-y-2">
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-gradient-to-r from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 text-primary-700 dark:text-primary-300 shadow-sm' 
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-slate-700/50 hover:text-primary-600 dark:hover:text-primary-400'
                  }`}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                  {sidebarOpen && <span className="font-medium">{item.label}</span>}
                  {isActive && sidebarOpen && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse" />
                  )}
                </Link>
              )
            })}
<<<<<<< HEAD

            {/* Admin Section Separator */}
            {sidebarOpen && (
              <div className="pt-4 mt-4 border-t border-neutral-200 dark:border-slate-700">
                <button
                  onClick={() => setAdminMenuOpen(!adminMenuOpen)}
                  className="w-full flex items-center justify-between px-4 py-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors"
                >
                  <span>Administración</span>
                  {adminMenuOpen ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
              </div>
            )}

            {/* Admin Menu Items */}
            {(adminMenuOpen || !sidebarOpen) && adminItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-gradient-to-r from-secondary-100 to-accent-100 dark:from-secondary-900/30 dark:to-accent-900/30 text-secondary-700 dark:text-secondary-300 shadow-sm' 
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-slate-700/50 hover:text-secondary-600 dark:hover:text-secondary-400'
                  }`}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                  {sidebarOpen && <span className="font-medium">{item.label}</span>}
                  {isActive && sidebarOpen && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-secondary-500 animate-pulse" />
                  )}
                </Link>
              )
            })}
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
          </nav>

          {/* User Info & Logout */}
          <div className="p-4 border-t border-neutral-200 dark:border-slate-700">
            {sidebarOpen && (
              <div className="mb-3 px-4 py-3 bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-slate-700 dark:to-slate-600 rounded-xl">
                <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{user?.nombreCompleto || 'Admin'}</p>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 font-medium">{user?.email || 'admin@paytransit.com'}</p>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="w-full group flex items-center gap-3 px-4 py-3 text-danger-600 dark:text-danger-400 hover:bg-danger-50 dark:hover:bg-danger-900/20 rounded-xl transition-all duration-200"
            >
              <LogOut className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform duration-200" />
              {sidebarOpen && <span className="font-medium">Cerrar Sesión</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
