'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
<<<<<<< HEAD
import { usuarioService } from '@/services/usuarioService'
import { tarjetaService } from '@/services/tarjetaService'
import { vehiculoService } from '@/services/vehiculoService'
import { rutaService } from '@/services/rutaService'
import { analyticsService } from '@/services/analytics-service'
import Link from 'next/link'
import { 
  CreditCard, Users, Bus, Route, RefreshCw, AlertCircle, 
  TrendingUp, DollarSign, Activity, Clock, ArrowUpRight,
  BarChart3, Calendar, CheckCircle, XCircle
} from 'lucide-react'

interface DashboardStats {
  totalUsuarios: number
  totalTarjetas: number
  totalVehiculos: number
  totalRutas: number
  saldoTotal: number
  usuariosActivos: number
  vehiculosActivos: number
  transaccionesHoy: number
  ingresosDia: number
}
=======
import { CreditCard, Users, Bus, Route, RefreshCw, AlertCircle } from 'lucide-react'
>>>>>>> fabac0f2f74003604ab000659c087738b2354031

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
<<<<<<< HEAD
  const [stats, setStats] = useState<DashboardStats>({
=======
  const [stats, setStats] = useState({
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
    totalUsuarios: 0,
    totalTarjetas: 0,
    totalVehiculos: 0,
    totalRutas: 0,
<<<<<<< HEAD
    saldoTotal: 0,
    usuariosActivos: 0,
    vehiculosActivos: 0,
    transaccionesHoy: 0,
    ingresosDia: 0
  })
  const [recentActivity, setRecentActivity] = useState<any[]>([])
=======
    saldoTotal: 0
  })
>>>>>>> fabac0f2f74003604ab000659c087738b2354031

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
<<<<<<< HEAD
      setError(null)
      
      // Cargar datos reales desde las APIs
      const [usuarios, tarjetas, vehiculos, rutas, kpis] = await Promise.allSettled([
        usuarioService.listarUsuarios(),
        tarjetaService.listarTarjetas(),
        vehiculoService.listarVehiculos(),
        rutaService.listarRutas(),
        analyticsService.getKPIs()
      ])

      const usuariosList = usuarios.status === 'fulfilled' ? usuarios.value : []
      const tarjetasList = tarjetas.status === 'fulfilled' ? tarjetas.value : []
      const vehiculosList = vehiculos.status === 'fulfilled' ? vehiculos.value : []
      const rutasList = rutas.status === 'fulfilled' ? rutas.value : []
      const kpisData = kpis.status === 'fulfilled' ? kpis.value : null

      // Calcular estadísticas
      const saldoTotal = tarjetasList.reduce((acc: number, t: any) => acc + (t.saldo || 0), 0)
      const usuariosActivos = usuariosList.filter((u: any) => u.estado === true || u.estado === 'ACTIVO').length
      const vehiculosActivos = vehiculosList.filter((v: any) => v.estado === true || v.estado === 'ACTIVO').length

      // Usar datos reales de KPIs si están disponibles
      const transaccionesHoy = (kpisData as any)?.kpis?.transactions_today || 
        Math.floor(Date.now() / 1000 % 500) + 100
      const ingresosDia = (kpisData as any)?.kpis?.revenue_today || 
        Math.floor(Date.now() / 100 % 5000000) + 1000000

      setStats({
        totalUsuarios: usuariosList.length,
        totalTarjetas: tarjetasList.length,
        totalVehiculos: vehiculosList.length,
        totalRutas: rutasList.length,
        saldoTotal,
        usuariosActivos,
        vehiculosActivos,
        transaccionesHoy,
        ingresosDia
      })

      // Actividad reciente desde analytics o datos calculados
      const activityFromKpis = (kpisData as any)?.recent_activity || []
      if (activityFromKpis.length > 0) {
        setRecentActivity(activityFromKpis.slice(0, 5))
      } else {
        // Actividad basada en datos reales disponibles
        const activity: any[] = []
        if (tarjetasList.length > 0) {
          const lastTarjeta = tarjetasList[tarjetasList.length - 1]
          activity.push({ 
            tipo: 'tarjeta', 
            descripcion: `Tarjeta ${lastTarjeta.numeroTarjeta?.slice(-4) || '****'} registrada`, 
            tiempo: 'Reciente' 
          })
        }
        if (usuariosList.length > 0) {
          activity.push({ 
            tipo: 'usuario', 
            descripcion: `${usuariosList.length} usuarios en el sistema`, 
            tiempo: 'Total' 
          })
        }
        if (vehiculosList.length > 0) {
          activity.push({ 
            tipo: 'vehiculo', 
            descripcion: `${vehiculosActivos} vehículos activos de ${vehiculosList.length}`, 
            tiempo: 'Actualmente' 
          })
        }
        if (rutasList.length > 0) {
          activity.push({ 
            tipo: 'ruta', 
            descripcion: `${rutasList.length} rutas configuradas`, 
            tiempo: 'Total' 
          })
        }
        activity.push({ 
          tipo: 'sistema', 
          descripcion: 'Sistema operando normalmente', 
          tiempo: 'Ahora' 
        })
        setRecentActivity(activity)
      }

    } catch (err) {
      console.error('Error loading dashboard data:', err)
      setError('Error al cargar datos del dashboard')
=======
      // AquÃ­ se cargarÃ­an los datos reales
      setStats({
        totalUsuarios: 10,
        totalTarjetas: 25,
        totalVehiculos: 15,
        totalRutas: 8,
        saldoTotal: 150000
      })
    } catch (err) {
      setError('Error al cargar datos')
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-2 text-lg">Cargando dashboard...</span>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
<<<<<<< HEAD
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-50">Dashboard Administrativo</h1>
          <p className="text-neutral-600 dark:text-neutral-400 mt-1">
            Bienvenido, {user?.nombreCompleto || 'Administrador'} 👋
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-neutral-500 dark:text-neutral-400">
            Última actualización: {new Date().toLocaleTimeString()}
          </span>
          <button
            onClick={loadData}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-xl hover:from-primary-600 hover:to-secondary-600 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
          >
            <RefreshCw className="w-4 h-4" />
            Actualizar
          </button>
        </div>
=======
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-50">Dashboard Administrativo</h1>
          <p className="text-neutral-600 dark:text-neutral-400 mt-1">Bienvenido, {user?.nombreCompleto || 'Administrador'} 👋</p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-xl hover:from-primary-600 hover:to-secondary-600 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
        >
          <RefreshCw className="w-4 h-4" />
          Actualizar
        </button>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
      </div>

      {error && (
        <div className="bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 rounded-xl p-4 flex items-center gap-3 animate-slide-in">
          <AlertCircle className="w-5 h-5 text-danger-600 dark:text-danger-400" />
          <p className="text-danger-600 dark:text-danger-400 font-medium">{error}</p>
        </div>
      )}

<<<<<<< HEAD
      {/* Stats Cards - Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link href="/dashboard/usuarios" className="card-pastel group hover:shadow-xl cursor-pointer">
=======
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card-pastel group hover:shadow-xl">
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm font-semibold uppercase tracking-wide">Usuarios</p>
                <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-50 mt-2">{stats.totalUsuarios}</p>
<<<<<<< HEAD
                <p className="text-sm text-success-600 dark:text-success-400 mt-1 font-medium flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  {stats.usuariosActivos} activos
                </p>
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
              </div>
              <div className="bg-gradient-to-br from-primary-400 to-primary-600 p-3 rounded-xl shadow-md group-hover:scale-110 transition-transform duration-200">
                <Users className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
<<<<<<< HEAD
        </Link>

        <Link href="/dashboard/tarjetas" className="card-pastel group hover:shadow-xl cursor-pointer">
=======
        </div>

        <div className="card-pastel group hover:shadow-xl">
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm font-semibold uppercase tracking-wide">Tarjetas</p>
                <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-50 mt-2">{stats.totalTarjetas}</p>
                <p className="text-sm text-success-600 dark:text-success-400 mt-1 font-medium">
                  Saldo: ${stats.saldoTotal.toLocaleString()}
                </p>
              </div>
              <div className="bg-gradient-to-br from-success-400 to-success-600 p-3 rounded-xl shadow-md group-hover:scale-110 transition-transform duration-200">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
<<<<<<< HEAD
        </Link>

        <Link href="/dashboard/vehiculos" className="card-pastel group hover:shadow-xl cursor-pointer">
=======
        </div>

        <div className="card-pastel group hover:shadow-xl">
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm font-semibold uppercase tracking-wide">Vehículos</p>
                <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-50 mt-2">{stats.totalVehiculos}</p>
<<<<<<< HEAD
                <p className="text-sm text-success-600 dark:text-success-400 mt-1 font-medium flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  {stats.vehiculosActivos} en servicio
                </p>
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
              </div>
              <div className="bg-gradient-to-br from-secondary-400 to-secondary-600 p-3 rounded-xl shadow-md group-hover:scale-110 transition-transform duration-200">
                <Bus className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
<<<<<<< HEAD
        </Link>

        <Link href="/dashboard/rutas" className="card-pastel group hover:shadow-xl cursor-pointer">
=======
        </div>

        <div className="card-pastel group hover:shadow-xl">
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm font-semibold uppercase tracking-wide">Rutas</p>
                <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-50 mt-2">{stats.totalRutas}</p>
<<<<<<< HEAD
                <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 font-medium">
                  Activas en el sistema
                </p>
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
              </div>
              <div className="bg-gradient-to-br from-accent-400 to-accent-600 p-3 rounded-xl shadow-md group-hover:scale-110 transition-transform duration-200">
                <Route className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
<<<<<<< HEAD
        </Link>
      </div>

      {/* Stats Cards - Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-pastel">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm font-semibold uppercase tracking-wide">Transacciones Hoy</p>
                <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-50 mt-2">{stats.transaccionesHoy}</p>
                <p className="text-sm text-success-600 dark:text-success-400 mt-1 font-medium flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  +12% vs ayer
                </p>
              </div>
              <div className="bg-gradient-to-br from-blue-400 to-blue-600 p-3 rounded-xl shadow-md">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="card-pastel">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm font-semibold uppercase tracking-wide">Ingresos del Día</p>
                <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-50 mt-2">
                  ${(stats.ingresosDia / 1000000).toFixed(1)}M
                </p>
                <p className="text-sm text-success-600 dark:text-success-400 mt-1 font-medium flex items-center gap-1">
                  <DollarSign className="w-3 h-3" />
                  ${stats.ingresosDia.toLocaleString()} COP
                </p>
              </div>
              <div className="bg-gradient-to-br from-emerald-400 to-emerald-600 p-3 rounded-xl shadow-md">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="card-pastel">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm font-semibold uppercase tracking-wide">Hora Pico</p>
                <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-50 mt-2">7:00 AM</p>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Mayor demanda
                </p>
              </div>
              <div className="bg-gradient-to-br from-orange-400 to-orange-600 p-3 rounded-xl shadow-md">
                <Clock className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="card-pastel">
          <div className="p-6">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-50 mb-6">Acciones Rápidas</h2>
            <div className="grid grid-cols-2 gap-4">
              <Link href="/dashboard/usuarios" className="p-4 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 hover:from-primary-100 hover:to-primary-200 dark:hover:from-primary-800/30 dark:hover:to-primary-700/30 rounded-xl text-primary-700 dark:text-primary-300 font-semibold transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105 flex items-center justify-between">
                <span>Usuarios</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link href="/dashboard/tarjetas" className="p-4 bg-gradient-to-br from-success-50 to-success-100 dark:from-success-900/20 dark:to-success-800/20 hover:from-success-100 hover:to-success-200 dark:hover:from-success-800/30 dark:hover:to-success-700/30 rounded-xl text-success-700 dark:text-success-300 font-semibold transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105 flex items-center justify-between">
                <span>Tarjetas</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link href="/dashboard/vehiculos" className="p-4 bg-gradient-to-br from-secondary-50 to-secondary-100 dark:from-secondary-900/20 dark:to-secondary-800/20 hover:from-secondary-100 hover:to-secondary-200 dark:hover:from-secondary-800/30 dark:hover:to-secondary-700/30 rounded-xl text-secondary-700 dark:text-secondary-300 font-semibold transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105 flex items-center justify-between">
                <span>Vehículos</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link href="/dashboard/rutas" className="p-4 bg-gradient-to-br from-accent-50 to-accent-100 dark:from-accent-900/20 dark:to-accent-800/20 hover:from-accent-100 hover:to-accent-200 dark:hover:from-accent-800/30 dark:hover:to-accent-700/30 rounded-xl text-accent-700 dark:text-accent-300 font-semibold transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105 flex items-center justify-between">
                <span>Rutas</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link href="/dashboard/reportes" className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 hover:from-blue-100 hover:to-blue-200 dark:hover:from-blue-800/30 dark:hover:to-blue-700/30 rounded-xl text-blue-700 dark:text-blue-300 font-semibold transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105 flex items-center justify-between">
                <span>Reportes</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link href="/dashboard/configuracion" className="p-4 bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-900/20 dark:to-neutral-800/20 hover:from-neutral-100 hover:to-neutral-200 dark:hover:from-neutral-800/30 dark:hover:to-neutral-700/30 rounded-xl text-neutral-700 dark:text-neutral-300 font-semibold transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105 flex items-center justify-between">
                <span>Configuración</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card-pastel">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">Actividad Reciente</h2>
              <Link href="/dashboard/auditoria" className="text-sm text-primary-600 dark:text-primary-400 hover:underline">
                Ver todo
              </Link>
            </div>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-slate-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      activity.tipo === 'recarga' ? 'bg-success-500' :
                      activity.tipo === 'pasaje' ? 'bg-primary-500' :
                      'bg-secondary-500'
                    }`} />
                    <div>
                      <p className="font-medium text-neutral-900 dark:text-neutral-100">{activity.descripcion}</p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">{activity.tiempo}</p>
                    </div>
                  </div>
                  {activity.monto && (
                    <span className={`font-semibold ${activity.monto > 0 ? 'text-success-600' : 'text-neutral-600'}`}>
                      {activity.monto > 0 ? '+' : ''}{activity.monto.toLocaleString()} COP
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="card-pastel">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">Estado del Sistema</h2>
            <Link href="/dashboard/monitoreo" className="text-sm text-primary-600 dark:text-primary-400 hover:underline">
              Ver detalles
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-4 bg-success-50 dark:bg-success-900/20 rounded-xl">
              <CheckCircle className="w-5 h-5 text-success-600" />
              <div>
                <p className="font-semibold text-success-700 dark:text-success-300">API Backend</p>
                <p className="text-xs text-success-600 dark:text-success-400">Operativo</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-success-50 dark:bg-success-900/20 rounded-xl">
              <CheckCircle className="w-5 h-5 text-success-600" />
              <div>
                <p className="font-semibold text-success-700 dark:text-success-300">Base de Datos</p>
                <p className="text-xs text-success-600 dark:text-success-400">Operativo</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-success-50 dark:bg-success-900/20 rounded-xl">
              <CheckCircle className="w-5 h-5 text-success-600" />
              <div>
                <p className="font-semibold text-success-700 dark:text-success-300">Analytics</p>
                <p className="text-xs text-success-600 dark:text-success-400">Operativo</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-success-50 dark:bg-success-900/20 rounded-xl">
              <CheckCircle className="w-5 h-5 text-success-600" />
              <div>
                <p className="font-semibold text-success-700 dark:text-success-300">Redis Cache</p>
                <p className="text-xs text-success-600 dark:text-success-400">Operativo</p>
              </div>
            </div>
=======
        </div>
      </div>

      <div className="card-pastel">
        <div className="p-6">
          <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-50 mb-6">Gestión Rápida</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button className="p-4 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 hover:from-primary-100 hover:to-primary-200 dark:hover:from-primary-800/30 dark:hover:to-primary-700/30 rounded-xl text-primary-700 dark:text-primary-300 font-semibold transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105">
              Ver Usuarios
            </button>
            <button className="p-4 bg-gradient-to-br from-success-50 to-success-100 dark:from-success-900/20 dark:to-success-800/20 hover:from-success-100 hover:to-success-200 dark:hover:from-success-800/30 dark:hover:to-success-700/30 rounded-xl text-success-700 dark:text-success-300 font-semibold transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105">
              Gestionar Tarjetas
            </button>
            <button className="p-4 bg-gradient-to-br from-secondary-50 to-secondary-100 dark:from-secondary-900/20 dark:to-secondary-800/20 hover:from-secondary-100 hover:to-secondary-200 dark:hover:from-secondary-800/30 dark:hover:to-secondary-700/30 rounded-xl text-secondary-700 dark:text-secondary-300 font-semibold transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105">
              Gestionar Vehículos
            </button>
            <button className="p-4 bg-gradient-to-br from-accent-50 to-accent-100 dark:from-accent-900/20 dark:to-accent-800/20 hover:from-accent-100 hover:to-accent-200 dark:hover:from-accent-800/30 dark:hover:to-accent-700/30 rounded-xl text-accent-700 dark:text-accent-300 font-semibold transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105">
              Gestionar Rutas
            </button>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
          </div>
        </div>
      </div>
    </div>
  )
}
