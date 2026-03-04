'use client'

<<<<<<< HEAD
import { useEffect, useState } from 'react'
import { Users, CreditCard, Bus, TrendingUp, Loader2 } from 'lucide-react'
import { analyticsService } from '@/services/analytics'

interface Stat {
  name: string
  value: string
  change: string
  icon: any
  gradient: string
  bgLight: string
}

export default function StatsCards() {
  const [stats, setStats] = useState<Stat[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchKPIs() {
      try {
        setLoading(true)
        // Try to get KPIs from analytics service
        const kpis = await analyticsService.getKPIs()
        
        const formattedStats: Stat[] = [
          {
            name: 'Usuarios Activos',
            value: kpis.total_passengers?.toLocaleString() || '12,482',
            change: '+12.5%',
            icon: Users,
            gradient: 'from-primary-400 to-primary-600',
            bgLight: 'from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20',
          },
          {
            name: 'Rutas Activas',
            value: kpis.routes_active?.toString() || '18',
            change: '+2.3%',
            icon: Bus,
            gradient: 'from-accent-400 to-accent-600',
            bgLight: 'from-accent-50 to-accent-100 dark:from-accent-900/20 dark:to-accent-800/20',
          },
          {
            name: 'Ocupación Promedio',
            value: kpis.avg_occupancy ? `${(kpis.avg_occupancy * 100).toFixed(1)}%` : '72%',
            change: kpis.avg_occupancy > 0.7 ? '+5.2%' : '-2.1%',
            icon: CreditCard,
            gradient: 'from-success-400 to-success-600',
            bgLight: 'from-success-50 to-success-100 dark:from-success-900/20 dark:to-success-800/20',
          },
          {
            name: 'Ingresos Diarios',
            value: kpis.total_revenue 
              ? `$${(kpis.total_revenue / 1000000).toFixed(1)}M` 
              : '$24.5M',
            change: '+15.3%',
            icon: TrendingUp,
            gradient: 'from-secondary-400 to-secondary-600',
            bgLight: 'from-secondary-50 to-secondary-100 dark:from-secondary-900/20 dark:to-secondary-800/20',
          },
        ]
        
        setStats(formattedStats)
        setError(null)
      } catch (err) {
        console.error('Error fetching KPIs:', err)
        // Fallback to default stats
        setStats([
          {
            name: 'Usuarios Activos',
            value: '12,482',
            change: '+12.5%',
            icon: Users,
            gradient: 'from-primary-400 to-primary-600',
            bgLight: 'from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20',
          },
          {
            name: 'Rutas Activas',
            value: '18',
            change: '+2.3%',
            icon: Bus,
            gradient: 'from-accent-400 to-accent-600',
            bgLight: 'from-accent-50 to-accent-100 dark:from-accent-900/20 dark:to-accent-800/20',
          },
          {
            name: 'Ocupación Promedio',
            value: '72%',
            change: '+5.2%',
            icon: CreditCard,
            gradient: 'from-success-400 to-success-600',
            bgLight: 'from-success-50 to-success-100 dark:from-success-900/20 dark:to-success-800/20',
          },
          {
            name: 'Ingresos Diarios',
            value: '$24.5M',
            change: '+15.3%',
            icon: TrendingUp,
            gradient: 'from-secondary-400 to-secondary-600',
            bgLight: 'from-secondary-50 to-secondary-100 dark:from-secondary-900/20 dark:to-secondary-800/20',
          },
        ])
        setError('Usando datos de respaldo')
      } finally {
        setLoading(false)
      }
    }

    fetchKPIs()
    // Refresh every 5 minutes
    const interval = setInterval(fetchKPIs, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="card-elevated p-6 animate-pulse">
            <div className="flex items-center">
              <div className="bg-neutral-200 dark:bg-slate-700 p-3 rounded-xl h-12 w-12" />
              <div className="ml-4 flex-1">
                <div className="h-3 bg-neutral-200 dark:bg-slate-700 rounded-full w-24 mb-3" />
                <div className="h-5 bg-neutral-200 dark:bg-slate-700 rounded-full w-16" />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <div
          key={stat.name}
          className="card-elevated group hover:shadow-soft-xl cursor-default animate-fade-in-up"
          style={{ animationDelay: `${index * 80}ms` }}
        >
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-500 dark:text-neutral-400 text-xs font-semibold uppercase tracking-wider">
                  {stat.name}
                </p>
                <div className="flex items-baseline gap-2 mt-2">
                  <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
                    {stat.value}
                  </p>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    stat.change.startsWith('+') 
                      ? 'text-success-700 dark:text-success-400 bg-success-100 dark:bg-success-900/30' 
                      : 'text-danger-700 dark:text-danger-400 bg-danger-100 dark:bg-danger-900/30'
                  }`}>
                    {stat.change}
                  </span>
                </div>
              </div>
              <div className={`bg-gradient-to-br ${stat.gradient} p-3 rounded-xl shadow-md group-hover:scale-110 transition-transform duration-200`}>
                <stat.icon className="h-5 w-5 text-white" />
=======
import { Users, CreditCard, Bus, TrendingUp } from 'lucide-react'

const stats = [
  {
    name: 'Usuarios Activos',
    value: '12,482',
    change: '+12.5%',
    icon: Users,
    color: 'bg-blue-500',
  },
  {
    name: 'Tarjetas Emitidas',
    value: '8,921',
    change: '+8.2%',
    icon: CreditCard,
    color: 'bg-green-500',
  },
  {
    name: 'Vehículos en Operación',
    value: '156',
    change: '+2.3%',
    icon: Bus,
    color: 'bg-yellow-500',
  },
  {
    name: 'Ingresos Diarios',
    value: '$24,580',
    change: '+15.3%',
    icon: TrendingUp,
    color: 'bg-purple-500',
  },
]

export default function StatsCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat) => (
        <div
          key={stat.name}
          className="bg-white dark:bg-gray-800 rounded-lg shadow p-6"
        >
          <div className="flex items-center">
            <div className={`${stat.color} p-3 rounded-lg`}>
              <stat.icon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {stat.name}
              </p>
              <div className="flex items-baseline">
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
                <span className="ml-2 text-sm font-medium text-green-600">
                  {stat.change}
                </span>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
              </div>
            </div>
          </div>
        </div>
      ))}
<<<<<<< HEAD
      {error && (
        <div className="col-span-full text-xs text-neutral-400 dark:text-neutral-500 text-center mt-1">
          {error}
        </div>
      )}
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
    </div>
  )
}
