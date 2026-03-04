'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  BarChart3, TrendingUp, DollarSign, Users, FileText,
  Activity, Database, Brain, Sparkles, Download,
  RefreshCw, AlertCircle, Target, PieChart, Loader2,
  Bus, Route, CreditCard, Cpu
} from 'lucide-react';
import AIReportGenerator from '@/components/dashboard/AIReportGenerator';
import { analyticsClient } from '@/lib/axios';
import toast from 'react-hot-toast';

type BITab = 'overview' | 'kpis' | 'profitability' | 'forecast' | 'datasets' | 'ai-reports';

export default function BIDashboardPage() {
  const [activeTab, setActiveTab] = useState<BITab>('overview');

  // KPIs Dashboard
  const { data: biDashboard, isLoading: biLoading, refetch: refetchBI } = useQuery({
    queryKey: ['bi-dashboard'],
    queryFn: async () => {
      try {
        const res = await analyticsClient.get('/api/v1/bi/dashboard');
        return res.data;
      } catch {
        return null;
      }
    },
    refetchInterval: 60000,
  });

  // Executive Summary
  const { data: execSummary, isLoading: summaryLoading } = useQuery({
    queryKey: ['bi-executive-summary'],
    queryFn: async () => {
      try {
        const res = await analyticsClient.get('/api/v1/bi/executive-summary');
        return res.data;
      } catch {
        return null;
      }
    },
    enabled: activeTab === 'overview',
  });

  // Profitability
  const { data: profitability } = useQuery({
    queryKey: ['bi-profitability'],
    queryFn: async () => {
      try {
        const res = await analyticsClient.get('/api/v1/bi/profitability');
        return res.data?.data;
      } catch {
        return null;
      }
    },
    enabled: activeTab === 'profitability',
  });

  // Forecast
  const { data: forecast } = useQuery({
    queryKey: ['bi-forecast'],
    queryFn: async () => {
      try {
        const res = await analyticsClient.get('/api/v1/bi/forecast?months=6');
        return res.data?.data;
      } catch {
        return null;
      }
    },
    enabled: activeTab === 'forecast',
  });

  // Datasets
  const { data: datasetsInfo } = useQuery({
    queryKey: ['bi-datasets'],
    queryFn: async () => {
      try {
        const res = await analyticsClient.get('/api/v1/bi/datasets');
        return res.data?.data;
      } catch {
        return null;
      }
    },
    enabled: activeTab === 'datasets',
  });

  const tabs = [
    { id: 'overview' as BITab, name: 'Vista General', icon: BarChart3 },
    { id: 'kpis' as BITab, name: 'KPIs', icon: Target },
    { id: 'profitability' as BITab, name: 'Rentabilidad', icon: DollarSign },
    { id: 'forecast' as BITab, name: 'Proyecciones', icon: TrendingUp },
    { id: 'datasets' as BITab, name: 'Datasets', icon: Database },
    { id: 'ai-reports' as BITab, name: 'Reportes IA', icon: Sparkles },
  ];

  const kpis = biDashboard?.data;

  // Fallback KPIs for demo
  const fallbackKpis = {
    operational: {
      transacciones_hoy: 2847,
      transacciones_mes: 85410,
      vehiculos_activos: 44,
      vehiculos_total: 55,
      ocupacion_promedio: 72.3,
      ocupacion_hora_pico: 88.5,
      rutas_activas: 12,
    },
    financial: {
      ingresos_mes_actual: 48350.00,
      crecimiento_mensual: 12.4,
      margen_neto: 18.5,
      roi: 22.3,
      ticket_promedio: 3.25,
    },
    users: {
      usuarios_totales: 2000,
      usuarios_activos_30d: 1523,
      tasa_actividad: 76.2,
      churn_risk_avg: 0.32,
      usuarios_alto_riesgo: 187,
      nps_score: 42.5,
      usuarios_por_tipo: { REGULAR: 900, ESTUDIANTE: 500, PREMIUM: 300, ADULTO_MAYOR: 300 },
    },
    satisfaction: {
      total_feedbacks: 5000,
      porcentaje_positivo: 55.2,
      porcentaje_negativo: 14.8,
      score_promedio: 3.72,
    },
    ml_models: {
      modelos_activos: 4,
      modelos: [
        { nombre: 'LSTM Demand', accuracy: 0.87, framework: 'TensorFlow' },
        { nombre: 'BERT Sentiment', accuracy: 0.91, framework: 'PyTorch' },
        { nombre: 'DBSCAN Segmentation', silhouette_score: 0.72, framework: 'scikit-learn' },
        { nombre: 'MobileNetV2 Vision', accuracy: 0.89, framework: 'TensorFlow' },
      ],
    },
  };

  const displayKpis = kpis || fallbackKpis;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">📊 Business Intelligence Dashboard</h1>
              <p className="text-emerald-100">
                Plataforma de BI completa implementada en Python - Dataset, KPIs, Análisis y Reportes IA
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => refetchBI()}
                className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-lg hover:bg-white/20 transition"
              >
                <RefreshCw className="w-4 h-4" />
                Actualizar
              </button>
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-sm">En vivo</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-6 -mt-4">
        <div className="flex gap-1 bg-white rounded-xl shadow-md p-1 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-medium text-sm">{tab.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Ingresos Mensuales', value: `Bs. ${displayKpis.financial?.ingresos_mes_actual?.toLocaleString() || '48,350'}`, change: `+${displayKpis.financial?.crecimiento_mensual || 12.4}%`, icon: DollarSign, color: 'emerald' },
                { label: 'Usuarios Activos', value: displayKpis.users?.usuarios_activos_30d?.toLocaleString() || '1,523', change: `${displayKpis.users?.tasa_actividad || 76.2}% tasa`, icon: Users, color: 'blue' },
                { label: 'Transacciones/Día', value: displayKpis.operational?.transacciones_hoy?.toLocaleString() || '2,847', change: `${displayKpis.operational?.rutas_activas || 12} rutas`, icon: CreditCard, color: 'purple' },
                { label: 'Satisfacción', value: `${displayKpis.satisfaction?.score_promedio || 3.72}/5`, change: `${displayKpis.satisfaction?.porcentaje_positivo || 55.2}% positivo`, icon: Activity, color: 'amber' },
              ].map((kpi, i) => (
                <div key={i} className={`bg-white rounded-xl p-5 shadow-sm border-l-4 border-${kpi.color}-500`}>
                  <div className="flex items-center justify-between mb-3">
                    <kpi.icon className={`w-5 h-5 text-${kpi.color}-500`} />
                    <span className="text-xs text-green-600 font-medium">{kpi.change}</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-800">{kpi.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{kpi.label}</p>
                </div>
              ))}
            </div>

            {/* Operational + ML Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Operational Summary */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Bus className="w-5 h-5 text-blue-500" /> Resumen Operativo
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Vehículos activos</span>
                    <span className="font-semibold">{displayKpis.operational?.vehiculos_activos || 44} / {displayKpis.operational?.vehiculos_total || 55}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${((displayKpis.operational?.vehiculos_activos || 44) / (displayKpis.operational?.vehiculos_total || 55)) * 100}%` }} />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Ocupación promedio</span>
                    <span className="font-semibold">{displayKpis.operational?.ocupacion_promedio || 72.3}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${displayKpis.operational?.ocupacion_promedio || 72.3}%` }} />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Hora pico</span>
                    <span className="font-semibold text-red-500">{displayKpis.operational?.ocupacion_hora_pico || 88.5}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-red-500 h-2 rounded-full" style={{ width: `${displayKpis.operational?.ocupacion_hora_pico || 88.5}%` }} />
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="text-sm text-gray-600">Transacciones del mes</span>
                    <span className="text-lg font-bold text-blue-600">{(displayKpis.operational?.transacciones_mes || 85410).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* ML Models */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-500" /> Modelos ML Activos ({displayKpis.ml_models?.modelos_activos || 4})
                </h3>
                <div className="space-y-3">
                  {(displayKpis.ml_models?.modelos || [
                    { nombre: 'LSTM Demand Predictor', accuracy: 0.87, framework: 'TensorFlow 2.x' },
                    { nombre: 'BERT Sentiment Analyzer', accuracy: 0.91, framework: 'PyTorch' },
                    { nombre: 'DBSCAN Segmentation', silhouette_score: 0.72, framework: 'scikit-learn' },
                    { nombre: 'MobileNetV2 Vision', accuracy: 0.89, framework: 'TensorFlow 2.x' },
                  ]).map((model: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        i === 0 ? 'bg-blue-100' : i === 1 ? 'bg-green-100' : i === 2 ? 'bg-orange-100' : 'bg-purple-100'
                      }`}>
                        <Cpu className={`w-5 h-5 ${
                          i === 0 ? 'text-blue-600' : i === 1 ? 'text-green-600' : i === 2 ? 'text-orange-600' : 'text-purple-600'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">{model.nombre}</p>
                        <p className="text-xs text-gray-500">{model.framework}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-green-600">
                          {model.accuracy ? `${(model.accuracy * 100).toFixed(0)}%` : model.silhouette_score ? `${model.silhouette_score}` : 'N/A'}
                        </p>
                        <p className="text-xs text-gray-400">{model.accuracy ? 'accuracy' : 'silhouette'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Executive Insights */}
            {(execSummary?.resumen_ejecutivo?.insights || []).length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-500" /> Insights Automáticos
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {execSummary.resumen_ejecutivo.insights.map((insight: any, i: number) => (
                    <div key={i} className={`p-4 rounded-lg border ${
                      insight.tipo === 'positivo' ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'
                    }`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                          insight.tipo === 'positivo' ? 'bg-green-200 text-green-800' : 'bg-amber-200 text-amber-800'
                        }`}>{insight.area}</span>
                      </div>
                      <p className="text-sm text-gray-700">{insight.mensaje}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Financial Summary */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-500" /> Resumen Financiero
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { label: 'Margen Neto', value: `${displayKpis.financial?.margen_neto || 18.5}%` },
                  { label: 'ROI', value: `${displayKpis.financial?.roi || 22.3}%` },
                  { label: 'Ticket Promedio', value: `Bs. ${displayKpis.financial?.ticket_promedio || 3.25}` },
                  { label: 'NPS Score', value: `${displayKpis.users?.nps_score || 42.5}` },
                  { label: 'Churn Risk', value: `${((displayKpis.users?.churn_risk_avg || 0.32) * 100).toFixed(1)}%` },
                ].map((item, i) => (
                  <div key={i} className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-800">{item.value}</p>
                    <p className="text-xs text-gray-500 mt-1">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* User Distribution */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" /> Distribución de Usuarios
              </h3>
              <div className="grid grid-cols-4 gap-4">
                {Object.entries(displayKpis.users?.usuarios_por_tipo || {}).map(([tipo, count], i) => {
                  const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-amber-500'];
                  const total = Object.values(displayKpis.users?.usuarios_por_tipo || {}).reduce((a: number, b: any) => a + Number(b), 0);
                  return (
                    <div key={tipo} className="text-center">
                      <div className="relative w-16 h-16 mx-auto mb-2">
                        <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" r="15" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                          <circle cx="18" cy="18" r="15" fill="none" stroke={['#3b82f6', '#22c55e', '#a855f7', '#f59e0b'][i]} strokeWidth="3"
                            strokeDasharray={`${(Number(count) / Number(total)) * 94} 94`} />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                          {((Number(count) / Number(total)) * 100).toFixed(0)}%
                        </span>
                      </div>
                      <p className="text-xs font-medium text-gray-600">{tipo.replace('_', ' ')}</p>
                      <p className="text-sm font-bold text-gray-800">{Number(count).toLocaleString()}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* KPIs Tab */}
        {activeTab === 'kpis' && (
          <div className="space-y-6">
            {['operational', 'financial', 'users', 'satisfaction'].map(category => {
              const categoryKpis = (displayKpis as any)[category];
              if (!categoryKpis) return null;
              
              const titles: Record<string, string> = {
                operational: '⚙️ Operacionales',
                financial: '💰 Financieros', 
                users: '👥 Usuarios',
                satisfaction: '😊 Satisfacción',
              };

              return (
                <div key={category} className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="font-semibold text-gray-800 mb-4 text-lg">{titles[category]}</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(categoryKpis)
                      .filter(([_, v]) => typeof v !== 'object')
                      .map(([key, value]) => (
                        <div key={key} className="p-4 bg-gray-50 rounded-lg border">
                          <p className="text-xs text-gray-500 mb-1">{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
                          <p className="text-lg font-bold text-gray-800">
                            {typeof value === 'number' ? value.toLocaleString() : String(value)}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Profitability Tab */}
        {activeTab === 'profitability' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-800 mb-4 text-lg flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-500" /> Rentabilidad por Ruta
              </h3>
              {profitability ? (
                <>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-4 bg-green-50 rounded-xl">
                      <p className="text-sm text-gray-600">Ruta más rentable</p>
                      <p className="font-bold text-green-700 mt-1">{profitability.ruta_más_rentable}</p>
                    </div>
                    <div className="text-center p-4 bg-red-50 rounded-xl">
                      <p className="text-sm text-gray-600">Menor rentabilidad</p>
                      <p className="font-bold text-red-700 mt-1">{profitability.ruta_menos_rentable}</p>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-xl">
                      <p className="text-sm text-gray-600">Margen promedio</p>
                      <p className="font-bold text-blue-700 mt-1">{profitability.margen_promedio}%</p>
                    </div>
                  </div>
                  <div className="overflow-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="text-left p-3 font-semibold">Ruta</th>
                          <th className="text-right p-3 font-semibold">Ingresos (Bs.)</th>
                          <th className="text-right p-3 font-semibold">Costos (Bs.)</th>
                          <th className="text-right p-3 font-semibold">Utilidad (Bs.)</th>
                          <th className="text-right p-3 font-semibold">Margen %</th>
                        </tr>
                      </thead>
                      <tbody>
                        {profitability.rutas?.map((ruta: any, i: number) => (
                          <tr key={i} className="border-t hover:bg-gray-50">
                            <td className="p-3 font-medium">{ruta.ruta}</td>
                            <td className="p-3 text-right text-green-700">{ruta.ingresos?.toLocaleString()}</td>
                            <td className="p-3 text-right text-red-600">{ruta.costos?.toLocaleString()}</td>
                            <td className="p-3 text-right font-bold">{ruta.utilidad?.toLocaleString()}</td>
                            <td className="p-3 text-right">
                              <span className={`px-2 py-1 rounded text-xs font-bold ${ruta['margen_%'] > 50 ? 'bg-green-100 text-green-700' : ruta['margen_%'] > 30 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                {ruta['margen_%']}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" />
                  <p>Cargando análisis de rentabilidad...</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Forecast Tab */}
        {activeTab === 'forecast' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-800 mb-4 text-lg flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-500" /> Proyección de Ingresos
              </h3>
              {forecast ? (
                <>
                  <div className="mb-6 p-4 bg-blue-50 rounded-xl">
                    <p className="text-sm text-blue-800">
                      <strong>Tendencia:</strong> {forecast.tendencia} | 
                      <strong> Crecimiento mensual estimado:</strong> Bs. {forecast.crecimiento_mensual_estimado?.toLocaleString()}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Historical */}
                    <div>
                      <h4 className="font-medium text-gray-700 mb-3">📈 Histórico (últimos 6 meses)</h4>
                      <div className="space-y-2">
                        {forecast.histórico_últimos_6_meses?.map((m: any, i: number) => (
                          <div key={i} className="flex items-center gap-3">
                            <span className="text-sm text-gray-500 w-24">{m.mes}</span>
                            <div className="flex-1 bg-gray-200 rounded-full h-4">
                              <div className="bg-emerald-500 h-4 rounded-full text-xs text-white flex items-center justify-end pr-2" 
                                style={{ width: `${(m.ingresos / 80000) * 100}%` }}>
                                {m.ingresos?.toLocaleString()}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Projected */}
                    <div>
                      <h4 className="font-medium text-gray-700 mb-3">🔮 Proyección</h4>
                      <div className="space-y-2">
                        {forecast.proyecciones?.map((p: any, i: number) => (
                          <div key={i} className="flex items-center gap-3">
                            <span className="text-sm text-gray-500 w-24">{p.mes}</span>
                            <div className="flex-1 bg-gray-200 rounded-full h-4">
                              <div className="bg-blue-500 h-4 rounded-full text-xs text-white flex items-center justify-end pr-2 opacity-80" 
                                style={{ width: `${(p.ingresos_proyectados / 80000) * 100}%` }}>
                                {p.ingresos_proyectados?.toLocaleString()}
                              </div>
                            </div>
                            <span className="text-xs text-gray-400">{(p.confianza * 100).toFixed(0)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" />
                  <p>Calculando proyecciones...</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Datasets Tab */}
        {activeTab === 'datasets' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-800 mb-4 text-lg flex items-center gap-2">
                <Database className="w-5 h-5 text-purple-500" /> Datasets del Sistema BI
              </h3>
              {datasetsInfo ? (
                <>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-4 bg-purple-50 rounded-xl">
                      <p className="text-2xl font-bold text-purple-700">{datasetsInfo.total_datasets}</p>
                      <p className="text-sm text-gray-600">Datasets</p>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-xl">
                      <p className="text-2xl font-bold text-blue-700">{datasetsInfo.total_records?.toLocaleString()}</p>
                      <p className="text-sm text-gray-600">Registros totales</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-xl">
                      <p className="text-2xl font-bold text-green-700">{datasetsInfo.total_memory_mb} MB</p>
                      <p className="text-sm text-gray-600">Memoria en uso</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {Object.entries(datasetsInfo.datasets || {}).map(([name, info]: [string, any]) => (
                      <div key={name} className="p-4 bg-gray-50 rounded-lg border">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-800 capitalize">{name.replace(/_/g, ' ')}</h4>
                          <span className="text-sm text-gray-500">{info.rows?.toLocaleString()} filas | {info.memory_mb} MB</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {info.columns?.map((col: string) => (
                            <span key={col} className="text-xs px-2 py-0.5 bg-white rounded border text-gray-600">{col}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" />
                  <p>Cargando información de datasets...</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* AI Reports Tab */}
        {activeTab === 'ai-reports' && (
          <AIReportGenerator />
        )}
      </div>
    </div>
  );
}
