'use client'

import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Cell } from 'recharts'
import { analyticsService, UserSegment } from '@/services/analytics-service'
import { Users, Target, TrendingUp, Clock, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

const COLORS = ['#0ea5e9', '#d946ef', '#f97316', '#22c55e', '#f59e0b', '#ef4444']

export default function UserSegmentationDashboard() {
  const [segments, setSegments] = useState<UserSegment[]>([])
  const [outliers, setOutliers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSegmentationData()
  }, [])

  const loadSegmentationData = async () => {
    try {
      setLoading(true)
      const [segmentsData, outliersData] = await Promise.all([
        analyticsService.getUserSegmentation(),
        analyticsService.getOutliers()
      ])
      setSegments(segmentsData)
      setOutliers(outliersData)
    } catch (error) {
      console.error('Error loading segmentation:', error)
      toast.error('Error al cargar segmentación de usuarios')
    } finally {
      setLoading(false)
    }
  }

<<<<<<< HEAD
  // Asegurar que segments es un array
  const safeSegments = Array.isArray(segments) ? segments : [];

  const chartData = safeSegments.map(seg => ({
    segmento: seg.cluster_name || `Cluster ${seg.cluster_id}`,
    usuarios: seg.user_count || 0,
    frecuencia: seg.avg_frequency || 0,
    gasto: seg.avg_spending || 0
  }))

  const radarData = safeSegments.map(seg => ({
    subject: seg.cluster_name || `Cluster ${seg.cluster_id}`,
    frecuencia: seg.avg_frequency || 0,
    gasto: (seg.avg_spending || 0) / 10, // Normalizado
    rutas: (seg.preferred_routes || []).length
=======
  const chartData = segments.map(seg => ({
    segmento: seg.segmento,
    usuarios: seg.cantidad,
    frecuencia: seg.frecuenciaPromedio,
    gasto: seg.gastoPromedio
  }))

  const radarData = segments.map(seg => ({
    subject: seg.segmento,
    frecuencia: seg.frecuenciaPromedio,
    gasto: seg.gastoPromedio / 10, // Normalizado
    rutas: seg.rutasPreferidas.length
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
  }))

  if (loading) {
    return (
      <div className="card-pastel p-6 animate-pulse">
        <div className="h-96 bg-neutral-200 dark:bg-slate-700 rounded-lg"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-pastel">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-primary-400 to-accent-400 rounded-lg">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-50">
                  Segmentación de Usuarios (DBSCAN)
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  Clustering no supervisado de comportamiento
                </p>
              </div>
            </div>
            <button
              onClick={loadSegmentationData}
              className="px-4 py-2 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-xl hover:from-primary-600 hover:to-secondary-600 transition-all duration-200 shadow-md hover:shadow-lg text-sm font-semibold"
            >
              Actualizar
            </button>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-4 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                <span className="text-sm font-semibold text-primary-700 dark:text-primary-300">Segmentos</span>
              </div>
<<<<<<< HEAD
              <p className="text-2xl font-bold text-primary-700 dark:text-primary-300">{safeSegments.length}</p>
=======
              <p className="text-2xl font-bold text-primary-700 dark:text-primary-300">{segments.length}</p>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            </div>

            <div className="p-4 bg-gradient-to-br from-secondary-50 to-secondary-100 dark:from-secondary-900/20 dark:to-secondary-800/20 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
                <span className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">Total Usuarios</span>
              </div>
              <p className="text-2xl font-bold text-secondary-700 dark:text-secondary-300">
<<<<<<< HEAD
                {safeSegments.reduce((sum, s) => sum + (s.user_count || 0), 0)}
=======
                {segments.reduce((sum, s) => sum + s.cantidad, 0)}
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
              </p>
            </div>

            <div className="p-4 bg-gradient-to-br from-accent-50 to-accent-100 dark:from-accent-900/20 dark:to-accent-800/20 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-accent-600 dark:text-accent-400" />
                <span className="text-sm font-semibold text-accent-700 dark:text-accent-300">Gasto Prom.</span>
              </div>
              <p className="text-2xl font-bold text-accent-700 dark:text-accent-300">
<<<<<<< HEAD
                ${safeSegments.length > 0 ? (safeSegments.reduce((sum, s) => sum + (s.avg_spending || 0), 0) / safeSegments.length).toFixed(0) : 0}
=======
                ${(segments.reduce((sum, s) => sum + s.gastoPromedio, 0) / segments.length).toFixed(0)}
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
              </p>
            </div>

            <div className="p-4 bg-gradient-to-br from-danger-50 to-danger-100 dark:from-danger-900/20 dark:to-danger-800/20 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-5 h-5 text-danger-600 dark:text-danger-400" />
                <span className="text-sm font-semibold text-danger-700 dark:text-danger-300">Outliers</span>
              </div>
<<<<<<< HEAD
              <p className="text-2xl font-bold text-danger-700 dark:text-danger-300">{Array.isArray(outliers) ? outliers.length : 0}</p>
=======
              <p className="text-2xl font-bold text-danger-700 dark:text-danger-300">{outliers.length}</p>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Chart */}
            <div>
              <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-3">
                Usuarios por Segmento
              </h4>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
                  <XAxis dataKey="segmento" stroke="#64748b" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      padding: '12px'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="usuarios" fill="#0ea5e9" radius={[8, 8, 0, 0]} name="Usuarios">
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Radar Chart */}
            <div>
              <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-3">
                Análisis Multidimensional
              </h4>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="subject" stroke="#64748b" style={{ fontSize: '11px' }} />
                  <PolarRadiusAxis stroke="#64748b" />
                  <Radar name="Frecuencia" dataKey="frecuencia" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.4} />
                  <Radar name="Gasto" dataKey="gasto" stroke="#d946ef" fill="#d946ef" fillOpacity={0.4} />
                  <Radar name="Rutas" dataKey="rutas" stroke="#f97316" fill="#f97316" fillOpacity={0.4} />
                  <Tooltip />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Segments Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
<<<<<<< HEAD
        {safeSegments.map((segment, index) => (
          <div key={segment.cluster_id} className="card-pastel hover:shadow-xl transition-all duration-200">
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-bold text-neutral-900 dark:text-neutral-50">
                  {segment.cluster_name || `Cluster ${segment.cluster_id}`}
=======
        {segments.map((segment, index) => (
          <div key={segment.segmento} className="card-pastel hover:shadow-xl transition-all duration-200">
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-bold text-neutral-900 dark:text-neutral-50">
                  {segment.segmento}
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                </h4>
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md"
                  style={{ background: `linear-gradient(135deg, ${COLORS[index % COLORS.length]}, ${COLORS[(index + 1) % COLORS.length]})` }}
                >
<<<<<<< HEAD
                  {segment.user_count || 0}
=======
                  {segment.cantidad}
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Frecuencia:</span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-50">
<<<<<<< HEAD
                    {(segment.avg_frequency || 0).toFixed(1)} viajes/mes
=======
                    {segment.frecuenciaPromedio.toFixed(1)} viajes/mes
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Gasto Promedio:</span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-50">
<<<<<<< HEAD
                    ${(segment.avg_spending || 0).toFixed(0)}
=======
                    ${segment.gastoPromedio.toFixed(0)}
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Horario Pico:</span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-50">
<<<<<<< HEAD
                    {segment.characteristics?.peak_hours?.[0] || 'N/A'}
=======
                    {segment.caracteristicas.horarioPico}
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Tipo:</span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-50">
<<<<<<< HEAD
                    {segment.characteristics?.user_type || 'Usuario'}
=======
                    {segment.caracteristicas.tipoUsuario}
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-2">
                  Rutas Preferidas:
                </p>
                <div className="flex flex-wrap gap-1">
<<<<<<< HEAD
                  {(segment.preferred_routes || []).slice(0, 3).map((ruta, idx) => (
=======
                  {segment.rutasPreferidas.slice(0, 3).map((ruta, idx) => (
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                    <span
                      key={idx}
                      className="px-2 py-1 bg-neutral-100 dark:bg-slate-700 text-neutral-700 dark:text-neutral-300 rounded-lg text-xs font-medium"
                    >
                      {ruta}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-2">
                  Días Preferidos:
                </p>
                <div className="flex flex-wrap gap-1">
<<<<<<< HEAD
                  {(segment.characteristics?.preferred_days || []).map((dia, idx) => (
=======
                  {segment.caracteristicas.diasPreferidos.map((dia, idx) => (
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                    <span
                      key={idx}
                      className="px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded text-xs font-medium"
                    >
                      {dia}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Outliers Section */}
      {outliers.length > 0 && (
        <div className="card-pastel">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-danger-600 dark:text-danger-400" />
              <h4 className="text-md font-bold text-neutral-900 dark:text-neutral-50">
                Usuarios Anómalos Detectados
              </h4>
            </div>
            <div className="space-y-3">
              {outliers.slice(0, 5).map((outlier, index) => (
                <div
                  key={index}
                  className="p-4 bg-danger-50 dark:bg-danger-900/10 border border-danger-200 dark:border-danger-800 rounded-xl"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-danger-900 dark:text-danger-300">{outlier.usuario}</p>
                      <p className="text-sm text-danger-700 dark:text-danger-400 mt-1">{outlier.razon}</p>
                      <p className="text-xs text-danger-600 dark:text-danger-500 mt-1">Tipo: {outlier.tipo}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
