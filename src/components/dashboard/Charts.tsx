'use client'

<<<<<<< HEAD
import { useEffect, useState } from 'react'
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
<<<<<<< HEAD
import { analyticsService } from '@/services/analytics'
import { Loader2 } from 'lucide-react'

interface RevenueData {
  name: string
  ingresos: number
}

interface PassengerData {
  name: string
  pasajes: number
}

const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

const defaultDataIngresos: RevenueData[] = [
  { name: 'Lun', ingresos: 21000000 },
  { name: 'Mar', ingresos: 19500000 },
  { name: 'Mié', ingresos: 22000000 },
  { name: 'Jue', ingresos: 21500000 },
  { name: 'Vie', ingresos: 24000000 },
  { name: 'Sáb', ingresos: 18000000 },
  { name: 'Dom', ingresos: 15000000 },
]

const defaultDataPasajes: PassengerData[] = [
  { name: 'Lun', pasajes: 8500 },
  { name: 'Mar', pasajes: 7800 },
  { name: 'Mié', pasajes: 8800 },
  { name: 'Jue', pasajes: 8600 },
  { name: 'Vie', pasajes: 9600 },
  { name: 'Sáb', pasajes: 7200 },
  { name: 'Dom', pasajes: 6000 },
]

export default function Charts() {
  const [dataIngresos, setDataIngresos] = useState<RevenueData[]>(defaultDataIngresos)
  const [dataPasajes, setDataPasajes] = useState<PassengerData[]>(defaultDataPasajes)
  const [loading, setLoading] = useState(true)
  const [dataSource, setDataSource] = useState<string>('default')

  useEffect(() => {
    async function fetchRevenueData() {
      try {
        setLoading(true)
        const revenue = await analyticsService.getRevenueAnalysis(7)
        
        if (revenue?.daily_breakdown && revenue.daily_breakdown.length > 0) {
          const ingresosData: RevenueData[] = revenue.daily_breakdown.map((day: any) => {
            const date = new Date(day.date)
            return {
              name: dayNames[date.getDay()],
              ingresos: Math.round(day.revenue)
            }
          })
          
          const pasajesData: PassengerData[] = revenue.daily_breakdown.map((day: any) => {
            const date = new Date(day.date)
            return {
              name: dayNames[date.getDay()],
              pasajes: day.transactions
            }
          })
          
          setDataIngresos(ingresosData)
          setDataPasajes(pasajesData)
          setDataSource(revenue.data_source || 'api')
        }
      } catch (err) {
        console.error('Error fetching revenue data:', err)
        // Keep default data on error
      } finally {
        setLoading(false)
      }
    }

    fetchRevenueData()
  }, [])

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    }
    return `$${(value / 1000).toFixed(0)}K`
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 h-[380px] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 h-[380px] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-green-500" />
        </div>
      </div>
    )
  }

=======

const dataIngresos = [
  { name: 'Lun', ingresos: 4000 },
  { name: 'Mar', ingresos: 3000 },
  { name: 'Mié', ingresos: 5000 },
  { name: 'Jue', ingresos: 4500 },
  { name: 'Vie', ingresos: 6000 },
  { name: 'Sáb', ingresos: 5500 },
  { name: 'Dom', ingresos: 4000 },
]

const dataPasajes = [
  { name: 'Lun', pasajes: 400 },
  { name: 'Mar', pasajes: 300 },
  { name: 'Mié', pasajes: 500 },
  { name: 'Jue', pasajes: 450 },
  { name: 'Vie', pasajes: 600 },
  { name: 'Sáb', pasajes: 550 },
  { name: 'Dom', pasajes: 400 },
]

export default function Charts() {
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
  return (
    <div className="space-y-6">
      {/* Gráfico de ingresos */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
<<<<<<< HEAD
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Ingresos Semanales
          </h3>
          {dataSource !== 'default' && (
            <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
              Fuente: {dataSource}
            </span>
          )}
        </div>
=======
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Ingresos Semanales
        </h3>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={dataIngresos}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" stroke="#9CA3AF" />
<<<<<<< HEAD
            <YAxis stroke="#9CA3AF" tickFormatter={formatCurrency} />
=======
            <YAxis stroke="#9CA3AF" />
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: 'none',
                borderRadius: '8px',
                color: '#F9FAFB',
              }}
<<<<<<< HEAD
              formatter={(value: number) => [formatCurrency(value), 'Ingresos']}
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="ingresos"
              stroke="#0066e6"
              strokeWidth={2}
              dot={{ fill: '#0066e6' }}
<<<<<<< HEAD
              name="Ingresos"
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de pasajes */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Pasajes Validados
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={dataPasajes}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: 'none',
                borderRadius: '8px',
                color: '#F9FAFB',
              }}
<<<<<<< HEAD
              formatter={(value: number) => [value.toLocaleString(), 'Pasajes']}
            />
            <Legend />
            <Bar dataKey="pasajes" fill="#10b981" radius={[8, 8, 0, 0]} name="Pasajes" />
=======
            />
            <Legend />
            <Bar dataKey="pasajes" fill="#10b981" radius={[8, 8, 0, 0]} />
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
<<<<<<< HEAD

=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
