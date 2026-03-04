'use client'

<<<<<<< HEAD
import { useEffect, useState } from 'react'
import { CreditCard, UserPlus, Bus, AlertCircle, Activity, Loader2 } from 'lucide-react'
import { analyticsService } from '@/services/analytics'

interface ActivityItem {
  id: number
  type: string
  user: string
  description: string
  time: string
  icon: any
  iconBg: string
  iconColor: string
}

const iconMap: Record<string, { icon: any; bg: string; color: string }> = {
  recarga: { 
    icon: CreditCard, 
    bg: 'bg-green-100 dark:bg-green-900/20', 
    color: 'text-green-600 dark:text-green-400' 
  },
  registro: { 
    icon: UserPlus, 
    bg: 'bg-blue-100 dark:bg-blue-900/20', 
    color: 'text-blue-600 dark:text-blue-400' 
  },
  vehiculo: { 
    icon: Bus, 
    bg: 'bg-yellow-100 dark:bg-yellow-900/20', 
    color: 'text-yellow-600 dark:text-yellow-400' 
  },
  alerta: { 
    icon: AlertCircle, 
    bg: 'bg-red-100 dark:bg-red-900/20', 
    color: 'text-red-600 dark:text-red-400' 
  },
  default: { 
    icon: Activity, 
    bg: 'bg-gray-100 dark:bg-gray-900/20', 
    color: 'text-gray-600 dark:text-gray-400' 
  }
}

const defaultActivities: ActivityItem[] = [
=======
import { CreditCard, UserPlus, Bus, AlertCircle } from 'lucide-react'

const activities = [
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
  {
    id: 1,
    type: 'recarga',
    user: 'Juan Pérez',
    description: 'Recargó $50,000 en su tarjeta',
    time: 'Hace 5 minutos',
    icon: CreditCard,
    iconBg: 'bg-green-100 dark:bg-green-900/20',
    iconColor: 'text-green-600 dark:text-green-400',
  },
  {
    id: 2,
    type: 'registro',
    user: 'María González',
    description: 'Se registró en la plataforma',
    time: 'Hace 15 minutos',
    icon: UserPlus,
    iconBg: 'bg-blue-100 dark:bg-blue-900/20',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    id: 3,
    type: 'vehiculo',
    user: 'Bus A-123',
    description: 'Salió de la estación principal',
    time: 'Hace 30 minutos',
    icon: Bus,
    iconBg: 'bg-yellow-100 dark:bg-yellow-900/20',
    iconColor: 'text-yellow-600 dark:text-yellow-400',
  },
  {
    id: 4,
    type: 'alerta',
    user: 'Sistema',
    description: 'Saldo bajo en 15 tarjetas',
    time: 'Hace 1 hora',
    icon: AlertCircle,
    iconBg: 'bg-red-100 dark:bg-red-900/20',
    iconColor: 'text-red-600 dark:text-red-400',
  },
]

<<<<<<< HEAD
function formatTimeAgo(timestamp: string | Date): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  
  if (diffMins < 1) return 'Ahora mismo'
  if (diffMins < 60) return `Hace ${diffMins} minutos`
  
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `Hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`
  
  const diffDays = Math.floor(diffHours / 24)
  return `Hace ${diffDays} día${diffDays > 1 ? 's' : ''}`
}

export default function RecentActivity() {
  const [activities, setActivities] = useState<ActivityItem[]>(defaultActivities)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchActivity() {
      try {
        setLoading(true)
        // Get alerts from dashboard
        const dashboard = await analyticsService.getDashboard('daily')
        
        if (dashboard?.alerts && dashboard.alerts.length > 0) {
          const apiActivities: ActivityItem[] = dashboard.alerts.map((alert: any, index: number) => {
            const iconInfo = iconMap[alert.type] || iconMap.default
            return {
              id: index + 1,
              type: alert.type,
              user: 'Sistema',
              description: alert.message,
              time: formatTimeAgo(alert.timestamp),
              icon: iconInfo.icon,
              iconBg: iconInfo.bg,
              iconColor: iconInfo.color
            }
          })
          
          // Merge with some default activities for variety
          setActivities([...apiActivities, ...defaultActivities.slice(0, 2)])
        }
      } catch (err) {
        console.error('Error fetching activity:', err)
        // Keep default activities on error
      } finally {
        setLoading(false)
      }
    }

    fetchActivity()
    const interval = setInterval(fetchActivity, 2 * 60 * 1000) // Refresh every 2 mins
    return () => clearInterval(interval)
  }, [])

=======
export default function RecentActivity() {
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Actividad Reciente
      </h3>
<<<<<<< HEAD
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
        </div>
      ) : (
        <div className="flow-root">
          <ul className="-mb-8">
            {activities.slice(0, 5).map((activity, activityIdx) => (
              <li key={activity.id}>
                <div className="relative pb-8">
                  {activityIdx !== Math.min(activities.length, 5) - 1 ? (
                    <span
                      className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-700"
                      aria-hidden="true"
                    />
                  ) : null}
                  <div className="relative flex items-start space-x-3">
                    <div className="relative">
                      <div
                        className={`${activity.iconBg} h-10 w-10 rounded-full flex items-center justify-center ring-8 ring-white dark:ring-gray-800`}
                      >
                        <activity.icon
                          className={`h-5 w-5 ${activity.iconColor}`}
                        />
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div>
                        <div className="text-sm">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {activity.user}
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                          {activity.description}
                        </p>
                      </div>
                      <div className="mt-2 text-xs text-gray-400 dark:text-gray-500">
                        {activity.time}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

=======
      <div className="flow-root">
        <ul className="-mb-8">
          {activities.map((activity, activityIdx) => (
            <li key={activity.id}>
              <div className="relative pb-8">
                {activityIdx !== activities.length - 1 ? (
                  <span
                    className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-700"
                    aria-hidden="true"
                  />
                ) : null}
                <div className="relative flex items-start space-x-3">
                  <div className="relative">
                    <div
                      className={`${activity.iconBg} h-10 w-10 rounded-full flex items-center justify-center ring-8 ring-white dark:ring-gray-800`}
                    >
                      <activity.icon
                        className={`h-5 w-5 ${activity.iconColor}`}
                      />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div>
                      <div className="text-sm">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {activity.user}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                        {activity.description}
                      </p>
                    </div>
                    <div className="mt-2 text-xs text-gray-400 dark:text-gray-500">
                      {activity.time}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
