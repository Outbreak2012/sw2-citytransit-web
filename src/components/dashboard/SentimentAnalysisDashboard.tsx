'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsService, type SentimentAnalysis } from '@/services/analytics-service';
<<<<<<< HEAD
import { exportService } from '@/services/export-service';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { MessageSquare, Smile, Frown, Meh, AlertCircle, ThumbsUp, Activity, Download, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
=======
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { MessageSquare, Smile, Frown, Meh, AlertCircle, ThumbsUp, Activity } from 'lucide-react';
>>>>>>> fabac0f2f74003604ab000659c087738b2354031

const SENTIMENT_COLORS = {
  positive: '#22c55e',
  negative: '#ef4444',
  neutral: '#f59e0b',
};

export default function SentimentAnalysisDashboard() {
  // Query para obtener análisis de sentimientos
<<<<<<< HEAD
  const { data: sentimentsRaw = [], isLoading: loading, error, refetch } = useQuery({
=======
  const { data: sentiments = [], isLoading: loading, error, refetch } = useQuery({
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
    queryKey: ['sentiment-analysis'],
    queryFn: () => analyticsService.getSentimentAnalysis(),
    refetchInterval: 5 * 60 * 1000, // Actualizar cada 5 minutos
    retry: 2,
  });

<<<<<<< HEAD
  // Asegurar que sentiments siempre sea un array
  const sentiments = Array.isArray(sentimentsRaw) ? sentimentsRaw : [];

=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
  // Query para obtener resumen de sentimientos
  const { data: summary } = useQuery({
    queryKey: ['sentiment-summary'],
    queryFn: () => analyticsService.getSentimentSummary(),
    refetchInterval: 5 * 60 * 1000,
  });

  // Datos para gráfico de sentimientos
  const sentimentData = [
    {
      name: 'Positivo',
      value: summary?.positivos || sentiments.filter(s => s.sentiment === 'positive').length,
      color: SENTIMENT_COLORS.positive,
    },
    {
      name: 'Negativo',
      value: summary?.negativos || sentiments.filter(s => s.sentiment === 'negative').length,
      color: SENTIMENT_COLORS.negative,
    },
    {
      name: 'Neutral',
      value: summary?.neutrales || sentiments.filter(s => s.sentiment === 'neutral').length,
      color: SENTIMENT_COLORS.neutral,
    },
  ];

  // Datos por fuente
  const sourceData = Object.entries(
    sentiments.reduce((acc, s) => {
      acc[s.source] = (acc[s.source] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Top keywords
  const keywordCounts = sentiments.reduce((acc, s) => {
<<<<<<< HEAD
    (s.keywords || []).forEach(keyword => {
=======
    s.keywords.forEach(keyword => {
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
      acc[keyword] = (acc[keyword] || 0) + 1;
    });
    return acc;
  }, {} as Record<string, number>);

  const topKeywords = Object.entries(keywordCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, value]) => ({ name, value }));

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return <Smile className="w-5 h-5 text-green-600" />;
      case 'negative':
        return <Frown className="w-5 h-5 text-red-600" />;
      case 'neutral':
        return <Meh className="w-5 h-5 text-yellow-600" />;
      default:
        return <MessageSquare className="w-5 h-5 text-gray-600" />;
    }
  };

  const getSentimentBadge = (sentiment: string) => {
    const colors = {
      positive: 'bg-green-100 text-green-800',
      negative: 'bg-red-100 text-red-800',
      neutral: 'bg-yellow-100 text-yellow-800',
    };
    return colors[sentiment as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  // Feedback negativo (simulado como urgente)
  const urgentFeedback = sentiments.filter(s => s.sentiment === 'negative' && s.score < -0.5);
  const avgScore = summary?.scorePromedio || 0;

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-6 h-6 text-green-600 animate-pulse" />
          <h2 className="text-2xl font-bold text-gray-800">Cargando análisis de sentimientos...</h2>
        </div>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 rounded animate-pulse" />
          ))}
          <div className="grid grid-cols-2 gap-4">
            <div className="h-64 bg-gray-200 rounded animate-pulse" />
            <div className="h-64 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 text-red-600 mb-4">
          <AlertCircle className="w-5 h-5" />
          <h2 className="text-xl font-bold">Error al cargar análisis de sentimientos</h2>
        </div>
        <p className="text-gray-600 mb-4">
          {error instanceof Error ? error.message : 'No se pudo conectar con el servicio de Analytics'}
        </p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header y KPIs */}
      <div className="bg-white rounded-lg shadow-lg p-6">
<<<<<<< HEAD
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-blue-600" />
            Análisis de Sentimientos (NLP)
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const total = (summary?.positivos || 0) + (summary?.neutrales || 0) + (summary?.negativos || 0);
                exportService.exportSentimentReport({
                  total,
                  positivos: summary?.positivos || 0,
                  negativos: summary?.negativos || 0,
                  neutrales: summary?.neutrales || 0,
                  satisfaccion: total > 0 ? Math.round(((summary?.positivos || 0) / total) * 100) : 0,
                  keywords: []
                });
                toast.success('¡Reporte CSV descargado!');
              }}
              className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
            <button
              onClick={async () => {
                const total = (summary?.positivos || 0) + (summary?.neutrales || 0) + (summary?.negativos || 0);
                await exportService.exportToPDF({
                  title: 'Reporte de Análisis de Sentimientos',
                  headers: ['Métrica', 'Valor', 'Porcentaje'],
                  rows: [
                    ['Total Comentarios', total, '100%'],
                    ['Positivos', summary?.positivos || 0, `${total > 0 ? ((summary?.positivos || 0) / total * 100).toFixed(1) : 0}%`],
                    ['Negativos', summary?.negativos || 0, `${total > 0 ? ((summary?.negativos || 0) / total * 100).toFixed(1) : 0}%`],
                    ['Neutrales', summary?.neutrales || 0, `${total > 0 ? ((summary?.neutrales || 0) / total * 100).toFixed(1) : 0}%`],
                  ],
                  metadata: {
                    'Fecha': new Date().toLocaleString('es-BO'),
                    'Sistema': 'CityTransit Analytics'
                  }
                });
                toast.success('¡PDF generado!');
              }}
              className="flex items-center gap-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
            >
              <FileText className="w-4 h-4" />
              PDF
            </button>
          </div>
        </div>
=======
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-6">
          <MessageSquare className="w-6 h-6 text-blue-600" />
          Análisis de Sentimientos (NLP)
        </h2>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-600">Total Comentarios</span>
            </div>
<<<<<<< HEAD
            <div className="text-3xl font-bold text-blue-600">
              {(summary?.positivos || 0) + (summary?.neutrales || 0) + (summary?.negativos || 0)}
            </div>
=======
            <div className="text-3xl font-bold text-blue-600">{sentiments.length}</div>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <ThumbsUp className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-600">Score Promedio</span>
            </div>
            <div className="text-3xl font-bold text-green-600">
              {avgScore.toFixed(2)}
            </div>
            <div className="text-xs text-gray-500 mt-1">-1 a +1</div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span className="text-sm text-gray-600">Urgentes</span>
            </div>
            <div className="text-3xl font-bold text-red-600">{urgentFeedback.length}</div>
            <div className="text-xs text-gray-500 mt-1">Prioridad 4-5</div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Smile className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-gray-600">Satisfacción</span>
            </div>
            <div className="text-3xl font-bold text-purple-600">
<<<<<<< HEAD
              {(() => {
                const total = (summary?.positivos || 0) + (summary?.neutrales || 0) + (summary?.negativos || 0);
                if (total === 0) return 0;
                return Math.round(((summary?.positivos || 0) / total) * 100);
              })()}%
=======
              {sentiments.length > 0 
                ? Math.round((sentiments.filter(s => s.sentiment === 'positive').length / sentiments.length) * 100)
                : 0}%
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            </div>
          </div>
        </div>

        {/* Información de actualización */}
        <div className="flex items-center justify-between text-sm text-gray-600 p-3 bg-blue-50 rounded-lg">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            <span>Actualización automática cada 5 minutos</span>
          </div>
          <button
            onClick={() => refetch()}
            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-xs"
          >
            Actualizar ahora
          </button>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribución de Sentimientos */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Distribución de Sentimientos</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Keywords */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Palabras Clave Más Frecuentes</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topKeywords}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" style={{ fontSize: '12px' }} angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fuentes de Feedback */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Fuentes de Feedback</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" style={{ fontSize: '12px' }} />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Feedback Negativo Urgente */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            Feedback Negativo (Score &lt; -0.5)
          </h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {urgentFeedback.length === 0 ? (
              <p className="text-gray-500 text-sm">No hay feedback negativo urgente</p>
            ) : (
              urgentFeedback.map((feedback, index) => (
                <div key={index} className="p-3 bg-red-50 border-l-4 border-red-500 rounded">
                  <div className="flex items-center gap-2 mb-1">
                    {getSentimentIcon(feedback.sentiment)}
                    <span className="font-semibold text-sm capitalize">{feedback.sentiment}</span>
                    <span className="text-xs text-gray-500">Score: {feedback.score.toFixed(2)}</span>
                  </div>
                  <p className="text-sm text-gray-700 mb-1">{feedback.text}</p>
                  <div className="flex flex-wrap gap-1">
                    {feedback.keywords.slice(0, 3).map((word, i) => (
                      <span key={i} className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs">
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Lista de comentarios recientes */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Comentarios Recientes</h3>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {sentiments.slice(0, 20).map((sentiment) => (
            <div key={sentiment.id} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getSentimentIcon(sentiment.sentiment)}
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getSentimentBadge(sentiment.sentiment)}`}>
                    {sentiment.sentiment}
                  </span>
                  <span className="text-xs text-gray-500">
                    Score: {sentiment.score.toFixed(2)}
                  </span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(sentiment.timestamp).toLocaleString('es-BO')}
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-2">{sentiment.text}</p>
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                <span>Fuente: {sentiment.source}</span>
                {sentiment.route_id && <span>• Ruta: {sentiment.route_id}</span>}
              </div>
              {sentiment.keywords.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {sentiment.keywords.map((word, i) => (
                    <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                      {word}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
