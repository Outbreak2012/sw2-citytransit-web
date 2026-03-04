'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  FileText, Download, FileSpreadsheet, Calendar, 
  TrendingUp, Bus, Route, Users, CreditCard,
  Loader2, CheckCircle, AlertCircle, BarChart3,
  PieChart, Activity, Filter
} from 'lucide-react'
import { reportService, ReportData, TransactionReport, VehicleReport, RouteReport, UserActivityReport } from '@/services/reportService'
import { exportService } from '@/services/exportService'
import toast from 'react-hot-toast'

type ReportType = 'analytics' | 'transactions' | 'vehicles' | 'routes' | 'users'

interface ReportConfig {
  id: ReportType
  name: string
  description: string
  icon: React.ElementType
  color: string
  bgColor: string
}

const reportConfigs: ReportConfig[] = [
  {
    id: 'analytics',
    name: 'Reporte Analítico',
    description: 'KPIs, métricas de ML, predicciones y análisis de sentimientos',
    icon: BarChart3,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100'
  },
  {
    id: 'transactions',
    name: 'Transacciones',
    description: 'Historial de recargas, pasajes y movimientos financieros',
    icon: CreditCard,
    color: 'text-green-600',
    bgColor: 'bg-green-100'
  },
  {
    id: 'vehicles',
    name: 'Flota de Vehículos',
    description: 'Estado, mantenimiento y rendimiento de la flota',
    icon: Bus,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100'
  },
  {
    id: 'routes',
    name: 'Rutas',
    description: 'Estadísticas de rutas, ocupación y satisfacción',
    icon: Route,
    color: 'text-amber-600',
    bgColor: 'bg-amber-100'
  },
  {
    id: 'users',
    name: 'Usuarios',
    description: 'Actividad de usuarios, segmentación y engagement',
    icon: Users,
    color: 'text-pink-600',
    bgColor: 'bg-pink-100'
  }
]

export default function ReportesPage() {
  const [selectedReport, setSelectedReport] = useState<ReportType>('analytics')
  const [fechaInicio, setFechaInicio] = useState(() => {
    const date = new Date()
    date.setMonth(date.getMonth() - 1)
    return date.toISOString().split('T')[0]
  })
  const [fechaFin, setFechaFin] = useState(() => new Date().toISOString().split('T')[0])
  const [isExporting, setIsExporting] = useState(false)

  // Queries para cada tipo de reporte
  const { data: analyticsData, isLoading: analyticsLoading } = useQuery({
    queryKey: ['analytics-report', fechaInicio, fechaFin],
    queryFn: () => reportService.getFullAnalyticsReport(fechaInicio, fechaFin),
    enabled: selectedReport === 'analytics'
  })

  const { data: transactionsData, isLoading: transactionsLoading } = useQuery({
    queryKey: ['transactions-report', fechaInicio, fechaFin],
    queryFn: () => reportService.getTransactionReport(fechaInicio, fechaFin),
    enabled: selectedReport === 'transactions'
  })

  const { data: vehiclesData, isLoading: vehiclesLoading } = useQuery({
    queryKey: ['vehicles-report'],
    queryFn: () => reportService.getVehicleReport(),
    enabled: selectedReport === 'vehicles'
  })

  const { data: routesData, isLoading: routesLoading } = useQuery({
    queryKey: ['routes-report'],
    queryFn: () => reportService.getRouteReport(),
    enabled: selectedReport === 'routes'
  })

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['users-report'],
    queryFn: () => reportService.getUserActivityReport(),
    enabled: selectedReport === 'users'
  })

  const isLoading = analyticsLoading || transactionsLoading || vehiclesLoading || routesLoading || usersLoading

  const handleExport = async (format: 'pdf' | 'excel') => {
    setIsExporting(true)
    try {
      switch (selectedReport) {
        case 'analytics':
          if (analyticsData) {
            format === 'pdf' 
              ? exportService.exportAnalyticsReportToPDF(analyticsData)
              : exportService.exportAnalyticsReportToExcel(analyticsData)
          }
          break
        case 'transactions':
          if (transactionsData) {
            format === 'pdf'
              ? exportService.exportTransactionsToPDF(transactionsData)
              : exportService.exportTransactionsToExcel(transactionsData)
          }
          break
        case 'vehicles':
          if (vehiclesData) {
            format === 'pdf'
              ? exportService.exportVehiclesToPDF(vehiclesData)
              : exportService.exportVehiclesToExcel(vehiclesData)
          }
          break
        case 'routes':
          if (routesData) {
            format === 'pdf'
              ? exportService.exportRoutesToPDF(routesData)
              : exportService.exportRoutesToExcel(routesData)
          }
          break
        case 'users':
          if (usersData) {
            format === 'pdf'
              ? exportService.exportUsersToPDF(usersData)
              : exportService.exportUsersToExcel(usersData)
          }
          break
      }
      toast.success(`Reporte exportado en ${format.toUpperCase()} exitosamente`)
    } catch (error) {
      console.error('Error exporting:', error)
      toast.error('Error al exportar el reporte')
    } finally {
      setIsExporting(false)
    }
  }

  const getCurrentConfig = () => reportConfigs.find(r => r.id === selectedReport)!

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
                <FileText className="w-8 h-8" />
                Centro de Reportes
              </h1>
              <p className="text-indigo-100">
                Genera y descarga reportes detallados en PDF o Excel
              </p>
            </div>
            
            {/* Selector de fechas */}
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm px-4 py-3 rounded-lg">
              <Calendar className="w-5 h-5" />
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="bg-white/20 border border-white/30 rounded px-3 py-1 text-sm text-white placeholder-white/70"
                />
                <span>-</span>
                <input
                  type="date"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                  className="bg-white/20 border border-white/30 rounded px-3 py-1 text-sm text-white placeholder-white/70"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Tipos de reportes */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-4">
              <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Tipo de Reporte
              </h2>
              <div className="space-y-2">
                {reportConfigs.map((config) => {
                  const Icon = config.icon
                  return (
                    <button
                      key={config.id}
                      onClick={() => setSelectedReport(config.id)}
                      className={`w-full text-left p-3 rounded-lg transition-all ${
                        selectedReport === config.id
                          ? `${config.bgColor} ${config.color} border-2 border-current`
                          : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-5 h-5" />
                        <div>
                          <div className="font-medium text-sm">{config.name}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{config.description}</div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Botones de exportación */}
            <div className="bg-white rounded-xl shadow-lg p-4 mt-4">
              <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Download className="w-5 h-5" />
                Exportar Reporte
              </h2>
              <div className="space-y-3">
                <button
                  onClick={() => handleExport('pdf')}
                  disabled={isLoading || isExporting}
                  className="w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  {isExporting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <FileText className="w-5 h-5" />
                  )}
                  Descargar PDF
                </button>
                <button
                  onClick={() => handleExport('excel')}
                  disabled={isLoading || isExporting}
                  className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  {isExporting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <FileSpreadsheet className="w-5 h-5" />
                  )}
                  Descargar Excel
                </button>
              </div>
            </div>
          </div>

          {/* Main Content - Vista previa del reporte */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              {/* Header del reporte */}
              <div className={`p-4 ${getCurrentConfig().bgColor}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {(() => {
                      const Icon = getCurrentConfig().icon
                      return <Icon className={`w-6 h-6 ${getCurrentConfig().color}`} />
                    })()}
                    <h2 className={`text-xl font-bold ${getCurrentConfig().color}`}>
                      {getCurrentConfig().name}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Activity className="w-4 h-4" />
                    Vista previa del reporte
                  </div>
                </div>
              </div>

              {/* Contenido del reporte */}
              <div className="p-6">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
                    <p className="text-gray-500">Cargando datos del reporte...</p>
                  </div>
                ) : (
                  <>
                    {selectedReport === 'analytics' && analyticsData && (
                      <AnalyticsPreview data={analyticsData} />
                    )}
                    {selectedReport === 'transactions' && transactionsData && (
                      <TransactionsPreview data={transactionsData} />
                    )}
                    {selectedReport === 'vehicles' && vehiclesData && (
                      <VehiclesPreview data={vehiclesData} />
                    )}
                    {selectedReport === 'routes' && routesData && (
                      <RoutesPreview data={routesData} />
                    )}
                    {selectedReport === 'users' && usersData && (
                      <UsersPreview data={usersData} />
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Componentes de vista previa

function AnalyticsPreview({ data }: { data: ReportData }) {
  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div>
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-500" />
          Indicadores Clave (KPIs)
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <KPICard label="Pasajeros Activos" value={data.kpis.active_passengers?.toLocaleString() || '0'} color="blue" />
          <KPICard label="Vehículos Activos" value={data.kpis.active_vehicles?.toString() || '0'} color="green" />
          <KPICard label="Ocupación %" value={`${data.kpis.avg_occupancy?.toFixed(1) || '0'}%`} color="purple" />
          <KPICard label="Demanda Predicha" value={data.kpis.predicted_demand?.toLocaleString() || '0'} color="amber" />
          <KPICard label="Sentimiento" value={data.kpis.sentiment_score?.toFixed(2) || '0'} color="pink" />
        </div>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-semibold text-gray-800 mb-3">📊 Rutas Más Usadas</h3>
          <div className="bg-gray-50 rounded-lg p-4">
            {data.metricas.rutasMasUsadas.map((ruta, i) => (
              <div key={i} className="flex justify-between items-center py-2 border-b last:border-0">
                <span className="text-gray-700">{ruta.ruta}</span>
                <span className="font-semibold text-blue-600">{ruta.viajes.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-semibold text-gray-800 mb-3">⏰ Horas Pico</h3>
          <div className="bg-gray-50 rounded-lg p-4">
            {data.metricas.horasPico.map((hora, i) => (
              <div key={i} className="flex justify-between items-center py-2 border-b last:border-0">
                <span className="text-gray-700">{hora.hora}</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${(hora.demanda / 800) * 100}%` }}
                    />
                  </div>
                  <span className="font-semibold text-amber-600">{hora.demanda}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sentimientos */}
      <div>
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <PieChart className="w-5 h-5 text-pink-500" />
          Análisis de Sentimientos
        </h3>
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-green-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{data.sentimientos.resumen.positivos}%</div>
            <div className="text-sm text-green-700">Positivos</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-gray-600">{data.sentimientos.resumen.neutrales}%</div>
            <div className="text-sm text-gray-700">Neutrales</div>
          </div>
          <div className="bg-red-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{data.sentimientos.resumen.negativos}%</div>
            <div className="text-sm text-red-700">Negativos</div>
          </div>
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{data.sentimientos.resumen.scorePromedio.toFixed(2)}</div>
            <div className="text-sm text-blue-700">Score Promedio</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function TransactionsPreview({ data }: { data: TransactionReport[] }) {
  const totalRecargas = data.filter(t => t.tipo === 'RECARGA').reduce((sum, t) => sum + t.monto, 0)
  const totalPasajes = data.filter(t => t.tipo === 'PASAJE').reduce((sum, t) => sum + t.monto, 0)

  return (
    <div className="space-y-4">
      {/* Resumen */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-green-50 rounded-lg p-4">
          <div className="text-sm text-green-700">Total Recargas</div>
          <div className="text-xl font-bold text-green-600">Bs. {totalRecargas.toLocaleString()}</div>
        </div>
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="text-sm text-blue-700">Total Pasajes</div>
          <div className="text-xl font-bold text-blue-600">Bs. {totalPasajes.toLocaleString()}</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-4">
          <div className="text-sm text-purple-700">Total Transacciones</div>
          <div className="text-xl font-bold text-purple-600">{data.length}</div>
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-3 font-medium">ID</th>
              <th className="text-left p-3 font-medium">Fecha</th>
              <th className="text-left p-3 font-medium">Tipo</th>
              <th className="text-right p-3 font-medium">Monto</th>
              <th className="text-left p-3 font-medium">Tarjeta</th>
            </tr>
          </thead>
          <tbody>
            {data.slice(0, 10).map((t, i) => (
              <tr key={i} className="border-b hover:bg-gray-50">
                <td className="p-3 font-mono text-xs">{t.id}</td>
                <td className="p-3">{new Date(t.fecha).toLocaleDateString('es-ES')}</td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    t.tipo === 'RECARGA' ? 'bg-green-100 text-green-700' : 
                    t.tipo === 'PASAJE' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {t.tipo}
                  </span>
                </td>
                <td className="p-3 text-right font-medium">Bs. {t.monto.toLocaleString()}</td>
                <td className="p-3 text-gray-600">{t.tarjetaId}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.length > 10 && (
          <div className="text-center text-sm text-gray-500 py-3">
            ... y {data.length - 10} transacciones más
          </div>
        )}
      </div>
    </div>
  )
}

function VehiclesPreview({ data }: { data: VehicleReport[] }) {
  const activos = data.filter(v => v.estado === 'ACTIVO').length

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-green-50 rounded-lg p-4">
          <div className="text-sm text-green-700">Vehículos Activos</div>
          <div className="text-xl font-bold text-green-600">{activos}</div>
        </div>
        <div className="bg-red-50 rounded-lg p-4">
          <div className="text-sm text-red-700">Inactivos</div>
          <div className="text-xl font-bold text-red-600">{data.length - activos}</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-4">
          <div className="text-sm text-purple-700">Total Flota</div>
          <div className="text-xl font-bold text-purple-600">{data.length}</div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-3 font-medium">Placa</th>
              <th className="text-left p-3 font-medium">Modelo</th>
              <th className="text-center p-3 font-medium">Capacidad</th>
              <th className="text-center p-3 font-medium">Estado</th>
              <th className="text-left p-3 font-medium">Ruta</th>
              <th className="text-right p-3 font-medium">Viajes</th>
              <th className="text-right p-3 font-medium">Ocupación</th>
            </tr>
          </thead>
          <tbody>
            {data.map((v, i) => (
              <tr key={i} className="border-b hover:bg-gray-50">
                <td className="p-3 font-mono font-medium">{v.placa}</td>
                <td className="p-3">{v.modelo}</td>
                <td className="p-3 text-center">{v.capacidad}</td>
                <td className="p-3 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    v.estado === 'ACTIVO' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {v.estado}
                  </span>
                </td>
                <td className="p-3">{v.rutaAsignada}</td>
                <td className="p-3 text-right">{v.viajesRealizados}</td>
                <td className="p-3 text-right">{v.ocupacionPromedio}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function RoutesPreview({ data }: { data: RouteReport[] }) {
  const totalPasajeros = data.reduce((sum, r) => sum + r.pasajerosHoy, 0)
  const totalIngresos = data.reduce((sum, r) => sum + r.ingresosMes, 0)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-amber-50 rounded-lg p-4">
          <div className="text-sm text-amber-700">Total Rutas</div>
          <div className="text-xl font-bold text-amber-600">{data.length}</div>
        </div>
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="text-sm text-blue-700">Pasajeros Hoy</div>
          <div className="text-xl font-bold text-blue-600">{totalPasajeros.toLocaleString()}</div>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <div className="text-sm text-green-700">Ingresos del Mes</div>
          <div className="text-xl font-bold text-green-600">Bs. {totalIngresos.toLocaleString()}</div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-3 font-medium">Ruta</th>
              <th className="text-left p-3 font-medium">Origen</th>
              <th className="text-left p-3 font-medium">Destino</th>
              <th className="text-right p-3 font-medium">Km</th>
              <th className="text-right p-3 font-medium">Pasajeros/Día</th>
              <th className="text-right p-3 font-medium">Satisfacción</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r, i) => (
              <tr key={i} className="border-b hover:bg-gray-50">
                <td className="p-3 font-medium text-amber-700">{r.nombre}</td>
                <td className="p-3">{r.origen}</td>
                <td className="p-3">{r.destino}</td>
                <td className="p-3 text-right">{r.distanciaKm} km</td>
                <td className="p-3 text-right font-medium">{r.pasajerosHoy.toLocaleString()}</td>
                <td className="p-3 text-right">
                  <span className="flex items-center justify-end gap-1">
                    ⭐ {r.satisfaccionUsuario}/5
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function UsersPreview({ data }: { data: UserActivityReport[] }) {
  const segmentos = {
    Frecuente: data.filter(u => u.segmento === 'Frecuente').length,
    Regular: data.filter(u => u.segmento === 'Regular').length,
    Ocasional: data.filter(u => u.segmento === 'Ocasional').length,
    Nuevo: data.filter(u => u.segmento === 'Nuevo').length,
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-purple-50 rounded-lg p-4">
          <div className="text-sm text-purple-700">Frecuentes</div>
          <div className="text-xl font-bold text-purple-600">{segmentos.Frecuente}</div>
        </div>
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="text-sm text-blue-700">Regulares</div>
          <div className="text-xl font-bold text-blue-600">{segmentos.Regular}</div>
        </div>
        <div className="bg-amber-50 rounded-lg p-4">
          <div className="text-sm text-amber-700">Ocasionales</div>
          <div className="text-xl font-bold text-amber-600">{segmentos.Ocasional}</div>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <div className="text-sm text-green-700">Nuevos</div>
          <div className="text-xl font-bold text-green-600">{segmentos.Nuevo}</div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-3 font-medium">Nombre</th>
              <th className="text-left p-3 font-medium">Email</th>
              <th className="text-center p-3 font-medium">Viajes</th>
              <th className="text-right p-3 font-medium">Gasto Total</th>
              <th className="text-center p-3 font-medium">Segmento</th>
              <th className="text-center p-3 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody>
            {data.slice(0, 10).map((u, i) => (
              <tr key={i} className="border-b hover:bg-gray-50">
                <td className="p-3 font-medium">{u.nombreCompleto}</td>
                <td className="p-3 text-gray-600">{u.email}</td>
                <td className="p-3 text-center">{u.viajesRealizados}</td>
                <td className="p-3 text-right">Bs. {u.gastoTotal.toLocaleString()}</td>
                <td className="p-3 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    u.segmento === 'Frecuente' ? 'bg-purple-100 text-purple-700' :
                    u.segmento === 'Regular' ? 'bg-blue-100 text-blue-700' :
                    u.segmento === 'Ocasional' ? 'bg-amber-100 text-amber-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {u.segmento}
                  </span>
                </td>
                <td className="p-3 text-center">
                  {u.estado === 'ACTIVO' ? (
                    <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-500 mx-auto" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.length > 10 && (
          <div className="text-center text-sm text-gray-500 py-3">
            ... y {data.length - 10} usuarios más
          </div>
        )}
      </div>
    </div>
  )
}

function KPICard({ label, value, color }: { label: string; value: string; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    amber: 'bg-amber-50 text-amber-600 border-amber-200',
    pink: 'bg-pink-50 text-pink-600 border-pink-200',
  }

  return (
    <div className={`rounded-lg p-3 border ${colorClasses[color]}`}>
      <div className="text-xs font-medium mb-1 opacity-80">{label}</div>
      <div className="text-lg font-bold">{value}</div>
    </div>
  )
}
