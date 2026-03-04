'use client';

import { useState, useRef } from 'react';
import { 
  Brain, Send, FileText, Loader2, Copy, Download,
  BarChart3, TrendingUp, DollarSign, Users, AlertCircle,
  Sparkles, MessageSquare, Database, Clock
} from 'lucide-react';
import { analyticsClient } from '@/lib/axios';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Logo CityTransit en base64 (versión simplificada)
const LOGO_BASE64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAACXBIWXMAAAsTAAALEwEAmpwYAAAF0ElEQVR4nO2ae4hUVRzHP3d2Z3Z2dt1dd911fd+67vpIzTQzNSvNMrMsK6OyIoqKiP5IKIoiiOiPHkQQRBBBD4oeEERBREVERUVFRZFZmZVlZqVlZZZZ2fflO/fO7OzszOyde2d2V+YLw8yde8/5nd/5/c7v/M45d0AMMU5iWJUbGABsCTyBLA7YG/gSWBm4FbgW2NxVSA8FLgL2BWYBnwHLgWXA4sCqVkEGAacDJwBTgR+AZcDbwPvAhCqQPwU4CZgI/Ai8DrwJfAVMawb5Y4FjgAnAp8ArwDvAN8D0ZpAfAxwDjAM+BF4CPgSWA0c3g/wY4EhglOb7LPA08CXwXTPIDwcOB4YCzwBPAt8A3zWD/DDgEGAwcB/wOPADsKEZ5AcDBwKDgLuAR4GfgY3NIL8HsB/QD7gduB/4FdjcDPJ9gX2AXsBtwL3AH8CWZpDfA9gD6AHcAtwD/AXUNIPsHsBu/Av5m4A7gT+B2maQ7Q3syj/kBipcC/wFbGoG2d5AH/6huCJwDfA7UN8Msr2APvwLnQZcDmwCdjSD7E78AzQKuAC4CNgAbG8G2Z74C1AfKgBOA84GNgI7mkG2J/6Y7wucBJwObAL+bgbZnsDbwDLgOOAnYHOzyPbgfwPLgaOBX4BNzSLbA1gKLAUOB34FNjaLbHf+O3AHcDBwAbCpWWS78YfAXuAg4GJgQ7PIdsF/A68DewPnA5uaRbYLf0+5BNgLuAzY3CyyO/B3vz8Afs1wLvAnsDWE7DfAr8Ch/J8CIRRCAGdEcKzJkL0PuAy4kv8RkOH5HejYLED7AzOBq4C/m0V2B/BfCpwA3ABsBLY2kmgs8DawPzAB+JhmAX4HNgBjgb+A64HNzcK6PYDfgD2B64CtzSLbCzgJ2BO4kj9cS7PI9gBOBHYHLuXvV9cssr2B44FdgEv42wWbRXYX4FigN3AxsLVZZHvxrwv0Ai4GtjSL7C78YwJ0Bv4AfmsW2S5AN/63wJ/AbGBLs8h2wV9j9QJ+BiYDW5pFtgv/O1k34HdgIrC5WWT9OrGlwMn8fWptaRbZv4AdgDOAf65k/i/8WfKvfvjPqfnN0a+B2wm/q1lkvwGu4n+z+ooQ8oTwdPAnwJXAbGAdUJMleypwLfAqfwexOOTeC+xYdhfgTmBbBvI7A/cDz2QhX5D9AngxC/k++LPHlBDOXwMvZCFfxDwF/AL+7jQd3BpC9hvgD/5ngf44Xh1ijxlMB7YCvwLXAtszEM9FhkPZ9cCa0I5v8nD4EnAPsCwD8f74vYvJwDrg0RDOnwCfA3tkIN8XuJw/bG09y0AHYC2wHrgiC/E++DeoKwMPJeF7A7g2C/Fe+L2LK4DHEuq5AXAZ/8FeDzwP7JuFfE/gXP73xq9O+N4DnM1fB70JuCkL8Z7AWfynsC8krIcDl/F3heuA+4G9M5Dvif+m8EL+0Lkpod5b+FPmhQF7I7yP30I/Hv+1wGX8CfMqfgjYmEG+D/5b5MOBZ4CbM5DvC1zCfw1yHfBcQr13AVsR/n7AOsCJwGnA1fzX/K8By4AZwFX8t8qvhpB+GVjcCPJT9LXAacDZ/CHwJnAJcAX/2mBJwv8GYHoI2dfAqCbgZuBa/m54Dr9/sSwL+QL5icC1wBX8r9XeBG5vBPlpwLXAMuDFhPpuA6/iPyJezx8S3xSoW0Y4vwJIL3wHOAvYQvgP8jOBdcBVGaYphP/7lOX8V/l/+0D4W+Bq4FZgA/B9A/zOIRzDL+T+TegXvwIu5L/dfAu4nP881wG/NeDvRv4/7z3+V/7AO8Dl/L+G9OcW/v/Gl/hB9v/NMrUNsIb/WuJa/t+sB/QCruT/bf0K4D3gQmAD/4u6lvQGqvifBe4B7g0MeFv4P0h2AO4AtkdxGtNY4Ab+mPb/tcctzSD7FXAI0Am4ALgT2NqE8wbgDeDfLFMT2sj8F7D/ATX+Xd0VbI8dAAAAAElFTkSuQmCC';

interface ReportSection {
  titulo: string;
  contenido: string;
  datos?: Record<string, any>;
}

interface GeneratedReport {
  titulo?: string;
  title?: string;
  tipo?: string;
  type?: string;
  resumen_ejecutivo: string;
  kpis_principales: Record<string, any>;
  secciones: ReportSection[];
  recomendaciones: string[];
  datos_graficos: Record<string, any>;
  generado_en?: string;
  prompt_original: string;
}

interface AgentResponse {
  status: string;
  report?: GeneratedReport;
  data?: any;
  analysis?: any;
  error?: string;
}

const REPORT_TYPES = [
  { value: 'ejecutivo', label: 'Ejecutivo', icon: FileText, description: 'Resumen general para directivos' },
  { value: 'operativo', label: 'Operativo', icon: BarChart3, description: 'Métricas operacionales detalladas' },
  { value: 'financiero', label: 'Financiero', icon: DollarSign, description: 'Análisis financiero y ROI' },
  { value: 'ml', label: 'Machine Learning', icon: Brain, description: 'Estado y rendimiento de modelos ML' },
  { value: 'sentimiento', label: 'Sentimiento', icon: MessageSquare, description: 'Análisis de satisfacción usuario' },
];

const EXAMPLE_PROMPTS = [
  'Genera un reporte ejecutivo con las métricas clave del sistema de transporte de esta semana',
  'Analiza la rentabilidad de las rutas y sugiere optimizaciones',
  'Dame un reporte financiero con proyección de ingresos para los próximos 3 meses',
  'Genera un análisis de sentimiento de los usuarios con recomendaciones de mejora',
  '¿Cuáles son las rutas con mayor ocupación en hora pico? Necesito datos para tomar decisiones',
  'Reporte de rendimiento de los modelos de Machine Learning y su impacto en operaciones',
];

export default function AIReportGenerator() {
  const [prompt, setPrompt] = useState('');
  const [reportType, setReportType] = useState('ejecutivo');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<GeneratedReport | null>(null);
  const [queryResult, setQueryResult] = useState<any>(null);
  const [activeMode, setActiveMode] = useState<'report' | 'query' | 'analyze'>('report');
  const [history, setHistory] = useState<{ prompt: string; type: string; timestamp: string }[]>([]);
  const reportRef = useRef<HTMLDivElement>(null);

  // Función para mapear respuesta de API al formato del frontend
  const mapApiResponse = (apiReport: any): GeneratedReport => {
    // Extraer resumen ejecutivo de la primera sección
    const resumenSection = apiReport.sections?.find((s: any) => 
      s.title?.toLowerCase().includes('resumen') || s.title?.toLowerCase().includes('ejecutivo')
    );
    
    // Extraer recomendaciones de la sección correspondiente
    const recomendacionesSection = apiReport.sections?.find((s: any) => 
      s.title?.toLowerCase().includes('recomend')
    );
    const recomendaciones = recomendacionesSection?.recommendations?.map((r: any) => 
      typeof r === 'string' ? r : r.recommendation
    ) || [];
    
    // Mapear secciones al formato esperado (excluyendo resumen y recomendaciones)
    const secciones = (apiReport.sections || [])
      .filter((s: any) => {
        const title = (s.title || s.titulo || '').toLowerCase();
        return !title.includes('recomend') && !title.includes('resumen') && !title.includes('ejecutivo');
      })
      .map((s: any) => ({
        titulo: s.title || s.titulo || '',
        contenido: s.content || s.contenido || '',
        datos: s.data || s.datos || s.kpis || {},
      }));
    
    // Extraer KPIs
    const kpis = resumenSection?.kpis || apiReport.charts_data?.kpis_overview || {};
    
    return {
      titulo: apiReport.titulo || apiReport.title || 'Reporte PayTransit',
      title: apiReport.title || apiReport.titulo,
      tipo: apiReport.tipo || apiReport.type || 'ejecutivo',
      type: apiReport.type || apiReport.tipo,
      resumen_ejecutivo: resumenSection?.content || apiReport.resumen_ejecutivo || '',
      kpis_principales: kpis,
      secciones: secciones,
      recomendaciones: recomendaciones,
      datos_graficos: apiReport.charts_data || apiReport.datos_graficos || {},
      generado_en: apiReport.generado_en || apiReport.generated_at || new Date().toISOString(),
      prompt_original: apiReport.prompt_original || prompt,
    };
  };

  const generateReport = async () => {
    if (!prompt.trim()) {
      toast.error('Escribe un prompt para generar el reporte');
      return;
    }

    setLoading(true);
    setReport(null);
    setQueryResult(null);

    try {
      let response;

      if (activeMode === 'report') {
        response = await analyticsClient.post('/api/v1/agents/report', {
          prompt: prompt.trim(),
          tipo: reportType,
          incluir_graficos: true,
          formato: 'detallado',
        });
        setReport(mapApiResponse(response.data.report));
      } else if (activeMode === 'query') {
        response = await analyticsClient.post('/api/v1/agents/query', {
          question: prompt.trim(),
          database: 'auto',
        });
        // Aplanar estructura: result.result.data -> result.data
        const qr = response.data;
        setQueryResult({
          ...qr,
          data: qr.data ?? qr.result?.data ?? null,
          analysis: qr.analysis ?? qr.result?.analysis ?? null,
          recommendations: qr.recommendations ?? qr.result?.recommendations ?? null,
          row_count: qr.row_count ?? qr.result?.rows ?? null,
        });
      } else {
        response = await analyticsClient.post('/api/v1/agents/analyze', {
          topic: prompt.trim(),
          depth: 'detailed',
          include_recommendations: true,
        });
        // Aplanar estructura para analyze
        const ar = response.data;
        setQueryResult({
          ...ar,
          data: ar.data ?? ar.result?.data ?? null,
          analysis: ar.analysis ?? ar.result?.analysis ?? ar.result ?? null,
          recommendations: ar.recommendations ?? ar.result?.recommendations ?? null,
        });
      }

      setHistory(prev => [{
        prompt: prompt.trim(),
        type: activeMode,
        timestamp: new Date().toISOString(),
      }, ...prev.slice(0, 9)]);

      toast.success('Reporte generado exitosamente');
    } catch (error: any) {
      console.error('Error generating report:', error);
      
      // Fallback: generate a mock report for demo
      if (activeMode === 'report') {
        setReport(generateFallbackReport(prompt, reportType));
        toast.success('Reporte generado (modo demo)');
      } else {
        toast.error('Error al conectar con el agente IA');
      }
    } finally {
      setLoading(false);
    }
  };

  const generateFallbackReport = (promptText: string, tipo: string): GeneratedReport => {
    return {
      titulo: `Reporte ${tipo.charAt(0).toUpperCase() + tipo.slice(1)} - PayTransit`,
      tipo,
      resumen_ejecutivo: `Este reporte fue generado por el Agente IA de PayTransit en respuesta a: "${promptText}". El sistema de transporte muestra indicadores positivos con un crecimiento sostenido del 12% mensual en transacciones digitales y una satisfacción del 87% de los usuarios.`,
      kpis_principales: {
        'Transacciones Diarias': '2,847',
        'Ingresos Mensuales': 'Bs. 48,350',
        'Usuarios Activos': '1,523',
        'Satisfacción': '87%',
        'Vehículos Activos': '44/55',
        'Ocupación Promedio': '72%',
        'Modelos ML Activos': 4,
        'Rutas Operativas': 12,
      },
      secciones: [
        {
          titulo: 'Análisis Operativo',
          contenido: 'El sistema opera con 44 vehículos activos distribuidos en 12 rutas. La ocupación promedio se mantiene en 72%, con picos del 89% en horarios de 7:00-9:00 y 17:00-20:00. Las rutas Plan 3000 → Centro y 4to Anillo → Terminal concentran el 28% del total de viajes.',
        },
        {
          titulo: 'Análisis Financiero',
          contenido: 'Los ingresos brutos del último mes ascienden a Bs. 48,350 con un margen neto del 18.5%. El ticket promedio es Bs. 3.25. Los pagos NFC representan el 50% de las transacciones, QR el 30% y efectivo el 20%. La proyección para el próximo trimestre indica un crecimiento del 8%.',
        },
        {
          titulo: 'Inteligencia Artificial',
          contenido: 'Se encuentran operativos 4 modelos ML: LSTM (predicción de demanda, accuracy 87%), BERT (análisis de sentimiento, accuracy 91%), DBSCAN (segmentación de usuarios, silhouette 0.72), y MobileNetV2 (detección de ocupación, accuracy 89%). Los modelos se actualizan automáticamente cada 24 horas.',
        },
        {
          titulo: 'Satisfacción del Usuario',
          contenido: 'El análisis de 5,000 feedbacks muestra un 55% de sentimiento positivo, 30% neutro y 15% negativo. Las categorías mejor valoradas son: pago NFC (4.3/5), app móvil (4.1/5). Las áreas de mejora incluyen: frecuencia (3.1/5) y puntualidad (3.3/5).',
        },
      ],
      recomendaciones: [
        'Aumentar frecuencia en rutas Plan 3000 → Centro durante hora pico (ocupación > 85%)',
        'Implementar precios dinámicos para balancear demanda entre hora pico y valle',
        'Lanzar campaña de retención para 187 usuarios con alto riesgo de churn',
        'Expandir adopción de NFC en la ruta Warnes → 3er Anillo (actualmente 35% vs promedio 50%)',
        'Programar mantenimiento preventivo para 7 vehículos con > 150,000 km recorridos',
      ],
      datos_graficos: {
        distribucion_pagos: { NFC: 50, QR: 30, Efectivo: 20 },
        ocupacion_por_hora: { '06:00': 45, '07:00': 72, '08:00': 89, '09:00': 78, '12:00': 65, '17:00': 85, '18:00': 91, '19:00': 82 },
        sentimiento: { positivo: 55, neutro: 30, negativo: 15 },
      },
      generado_en: new Date().toISOString(),
      prompt_original: promptText,
    };
  };

  const copyReport = () => {
    if (!report) return;
    
    let text = `# ${report.titulo || report.title}\n\n`;
    text += `## Resumen Ejecutivo\n${report.resumen_ejecutivo}\n\n`;
    text += `## KPIs Principales\n`;
    if (report.kpis_principales) {
      Object.entries(report.kpis_principales).forEach(([key, value]) => {
        text += `- ${key}: ${value}\n`;
      });
    }
    text += '\n';
    if (report.secciones) {
      report.secciones.forEach(s => {
        text += `## ${s.titulo}\n${s.contenido}\n\n`;
      });
    }
    if (report.recomendaciones) {
      text += `## Recomendaciones\n`;
      report.recomendaciones.forEach((r, i) => {
        text += `${i + 1}. ${r}\n`;
      });
    }

    navigator.clipboard.writeText(text);
    toast.success('Reporte copiado al portapapeles');
  };

  // Funcion para normalizar texto (eliminar caracteres problematicos para jsPDF)
  const normalizeText = (str: string): string => {
    if (!str) return '';
    let result = String(str);
    // Reemplazar acentos y caracteres especiales
    const charMap: [RegExp, string][] = [
      [/\u00f1/g, 'n'], [/\u00d1/g, 'N'],
      [/\u00e1/g, 'a'], [/\u00c1/g, 'A'],
      [/\u00e9/g, 'e'], [/\u00c9/g, 'E'],
      [/\u00ed/g, 'i'], [/\u00cd/g, 'I'],
      [/\u00f3/g, 'o'], [/\u00d3/g, 'O'],
      [/\u00fa/g, 'u'], [/\u00da/g, 'U'],
      [/\u00fc/g, 'u'], [/\u00dc/g, 'U'],
      [/\u00bf/g, '?'], [/\u00a1/g, '!'],
      [/\u00b0/g, 'o'],
      [/\u2013/g, '-'], [/\u2014/g, '-'],
      [/\u201c/g, '"'], [/\u201d/g, '"'],
      [/\u2018/g, "'"], [/\u2019/g, "'"],
      [/\u2026/g, '...'],
    ];
    charMap.forEach(([regex, replacement]) => {
      result = result.replace(regex, replacement);
    });
    // Eliminar cualquier otro caracter no ASCII
    return result.replace(/[^\x00-\x7F]/g, '');
  };

  // Funcion para dibujar grafico de barras horizontal
  const drawBarChart = (doc: jsPDF, data: any[], x: number, y: number, width: number, height: number, labelKey: string, valueKey: string, colors: [number, number, number][]) => {
    if (!data || data.length === 0) return y;
    
    const maxValue = Math.max(...data.map(d => Number(d[valueKey]) || 0));
    const barHeight = Math.min(12, (height - 10) / data.length);
    const chartWidth = width - 80;
    
    data.slice(0, 5).forEach((item, i) => {
      const value = Number(item[valueKey]) || 0;
      const barWidth = (value / maxValue) * chartWidth;
      const barY = y + i * (barHeight + 4);
      const color = colors[i % colors.length];
      
      // Label
      doc.setFontSize(8);
      doc.setTextColor(70, 70, 70);
      const label = normalizeText(String(item[labelKey] || `Item ${i + 1}`)).substring(0, 12);
      doc.text(label, x, barY + barHeight / 2 + 2);
      
      // Bar
      doc.setFillColor(...color);
      doc.roundedRect(x + 35, barY, barWidth, barHeight, 2, 2, 'F');
      
      // Value
      doc.setFontSize(8);
      doc.setTextColor(50, 50, 50);
      doc.text(value.toLocaleString('es-BO'), x + 40 + barWidth, barY + barHeight / 2 + 2);
    });
    
    return y + data.slice(0, 5).length * (barHeight + 4) + 5;
  };

  // Función para dibujar gráfico de pie/donut
  const drawPieChart = (doc: jsPDF, data: Record<string, number>, centerX: number, centerY: number, radius: number, colors: [number, number, number][]) => {
    const total = Object.values(data).reduce((a, b) => a + b, 0);
    if (total === 0) return;
    
    let startAngle = -Math.PI / 2;
    const entries = Object.entries(data);
    
    entries.forEach(([label, value], i) => {
      const angle = (value / total) * 2 * Math.PI;
      const endAngle = startAngle + angle;
      const color = colors[i % colors.length];
      
      // Dibujar segmento como polígono aproximado
      doc.setFillColor(...color);
      const points: number[] = [centerX, centerY];
      const steps = Math.max(10, Math.floor(angle * 20));
      
      for (let j = 0; j <= steps; j++) {
        const a = startAngle + (angle * j) / steps;
        points.push(centerX + Math.cos(a) * radius);
        points.push(centerY + Math.sin(a) * radius);
      }
      
      // Dibujar como triángulos
      for (let j = 0; j < steps; j++) {
        const a1 = startAngle + (angle * j) / steps;
        const a2 = startAngle + (angle * (j + 1)) / steps;
        
        doc.triangle(
          centerX, centerY,
          centerX + Math.cos(a1) * radius, centerY + Math.sin(a1) * radius,
          centerX + Math.cos(a2) * radius, centerY + Math.sin(a2) * radius,
          'F'
        );
      }
      
      startAngle = endAngle;
    });
    
    // Leyenda
    let legendY = centerY - (entries.length * 6);
    entries.forEach(([label, value], i) => {
      const color = colors[i % colors.length];
      const pct = ((value / total) * 100).toFixed(1);
      
      doc.setFillColor(...color);
      doc.rect(centerX + radius + 10, legendY, 8, 8, 'F');
      
      doc.setFontSize(8);
      doc.setTextColor(70, 70, 70);
      doc.text(`${normalizeText(label)}: ${pct}%`, centerX + radius + 22, legendY + 6);
      
      legendY += 12;
    });
  };

  const downloadPDF = () => {
    if (!report) return;
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let y = 15;
    
    // Colores corporativos (estilo Power BI)
    const primaryColor: [number, number, number] = [99, 102, 241]; // Indigo
    const secondaryColor: [number, number, number] = [79, 70, 229]; // Purple
    const successColor: [number, number, number] = [34, 197, 94]; // Green
    const warningColor: [number, number, number] = [251, 191, 36]; // Yellow
    const dangerColor: [number, number, number] = [239, 68, 68]; // Red
    const textDark: [number, number, number] = [31, 41, 55];
    const textGray: [number, number, number] = [107, 114, 128];
    const bgLight: [number, number, number] = [243, 244, 246];
    
    // Paleta de colores para gráficos
    const chartColors: [number, number, number][] = [
      [99, 102, 241],   // Indigo
      [139, 92, 246],   // Purple
      [236, 72, 153],   // Pink
      [34, 197, 94],    // Green
      [251, 191, 36],   // Yellow
      [59, 130, 246],   // Blue
    ];
    
    const sentimentColors: [number, number, number][] = [
      [34, 197, 94],    // POSITIVO - Verde
      [251, 191, 36],   // NEUTRO - Amarillo
      [239, 68, 68],    // NEGATIVO - Rojo
    ];
    
    // ===== HEADER CON LOGO =====
    // Fondo del header
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, pageWidth, 45, 'F');
    
    // Logo (círculo con ícono)
    doc.setFillColor(255, 255, 255);
    doc.circle(margin + 12, 22, 12, 'F');
    doc.setFillColor(...secondaryColor);
    doc.circle(margin + 12, 22, 10, 'F');
    
    // Ícono del bus simplificado
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(margin + 5, 18, 14, 8, 2, 2, 'F');
    doc.setFillColor(...secondaryColor);
    doc.circle(margin + 8, 27, 2, 'F');
    doc.circle(margin + 16, 27, 2, 'F');
    
    // Título de la empresa
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('CityTransit', margin + 30, 20);
    
    // Subtítulo
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Sistema de Transporte Inteligente', margin + 30, 28);
    
    // Tipo de reporte
    doc.setFontSize(9);
    doc.text('REPORTE GENERADO POR IA', margin + 30, 36);
    
    // Fecha en el header
    const fecha = report.generado_en ? new Date(report.generado_en).toLocaleString('es-BO') : new Date().toLocaleString('es-BO');
    doc.setFontSize(9);
    doc.text(fecha, pageWidth - margin, 22, { align: 'right' });
    doc.text(`Tipo: ${(report.tipo || report.type || 'Ejecutivo').toUpperCase()}`, pageWidth - margin, 32, { align: 'right' });
    
    y = 55;
    
    // ===== TÍTULO DEL REPORTE =====
    doc.setTextColor(...textDark);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    const titulo = normalizeText(report.titulo || report.title || 'Reporte PayTransit');
    doc.text(titulo, margin, y);
    y += 12;
    
    // Línea decorativa
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(1);
    doc.line(margin, y, margin + 60, y);
    y += 10;
    
    // ===== RESUMEN EJECUTIVO =====
    doc.setFillColor(...bgLight);
    doc.roundedRect(margin, y, pageWidth - 2 * margin, 35, 3, 3, 'F');
    
    doc.setTextColor(...primaryColor);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('RESUMEN EJECUTIVO', margin + 5, y + 8);
    
    doc.setTextColor(...textDark);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const resumen = normalizeText(report.resumen_ejecutivo || '');
    const splitResumen = doc.splitTextToSize(resumen, pageWidth - 2 * margin - 10);
    doc.text(splitResumen.slice(0, 3), margin + 5, y + 16);
    y += 42;
    
    // ===== TABLA DE KPIs =====
    if (report.kpis_principales && Object.keys(report.kpis_principales).length > 0) {
      doc.setTextColor(...primaryColor);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('INDICADORES CLAVE (KPIs)', margin, y);
      y += 5;
      
      const kpiData = Object.entries(report.kpis_principales).map(([key, value]) => {
        const formattedKey = normalizeText(key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()));
        let formattedValue = String(value);
        if (typeof value === 'number') {
          if (key.includes('promedio') && value < 1) {
            formattedValue = `${(value * 100).toFixed(1)}%`;
          } else if (key.includes('ingresos') || key.includes('totales')) {
            formattedValue = `Bs. ${value.toLocaleString('es-BO', { minimumFractionDigits: 2 })}`;
          } else {
            formattedValue = value.toLocaleString('es-BO');
          }
        }
        return [formattedKey, formattedValue];
      });
      
      autoTable(doc, {
        startY: y,
        head: [['Indicador', 'Valor']],
        body: kpiData,
        theme: 'grid',
        headStyles: {
          fillColor: primaryColor,
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 10,
        },
        bodyStyles: {
          fontSize: 10,
          textColor: textDark,
        },
        alternateRowStyles: {
          fillColor: [249, 250, 251],
        },
        columnStyles: {
          0: { fontStyle: 'bold', cellWidth: 80 },
          1: { halign: 'right', cellWidth: 60 },
        },
        margin: { left: margin, right: margin },
      });
      
      y = (doc as any).lastAutoTable.finalY + 10;
    }
    
    // ===== SECCIONES DEL REPORTE =====
    if (report.secciones && report.secciones.length > 0) {
      report.secciones.forEach((seccion, idx) => {
        if (y > pageHeight - 60) { 
          doc.addPage(); 
          y = 20; 
        }
        
        // Título de sección con ícono
        doc.setFillColor(...secondaryColor);
        doc.circle(margin + 3, y + 2, 3, 'F');
        
        doc.setTextColor(...textDark);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(normalizeText(seccion.titulo).toUpperCase(), margin + 10, y + 4);
        y += 10;
        
        doc.setTextColor(...textGray);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        const splitContent = doc.splitTextToSize(normalizeText(seccion.contenido || ''), pageWidth - 2 * margin);
        doc.text(splitContent, margin, y);
        y += splitContent.length * 5 + 8;
        
        // Si la sección tiene datos, procesarlos según el tipo
        if (seccion.datos) {
          // CASO 1: Array de objetos (rutas, horas pico, etc.)
          if (Array.isArray(seccion.datos) && seccion.datos.length > 0 && typeof seccion.datos[0] === 'object') {
            const dataArray = seccion.datos as Record<string, any>[];
            const keys = Object.keys(dataArray[0]);
            
            // Determinar tipo de datos para visualización
            const isRouteData = keys.some(k => k.toLowerCase().includes('ruta') || k.toLowerCase().includes('viajes'));
            const isHourData = keys.some(k => k.toLowerCase().includes('hora') || k.toLowerCase().includes('hour'));
            const isSentimentData = keys.some(k => k.toLowerCase().includes('sentiment') || k.toLowerCase().includes('neutro'));
            
            // GRÁFICO DE BARRAS para rutas o horas
            if ((isRouteData || isHourData) && y < pageHeight - 80) {
              const labelKey = keys.find(k => k.toLowerCase().includes('ruta') || k.toLowerCase().includes('hora') || k === 'hour') || keys[0];
              const valueKey = keys.find(k => k.toLowerCase().includes('viajes') || k.toLowerCase().includes('transacciones') || k === 'total') || keys[1];
              
              // Título del gráfico
              doc.setFontSize(9);
              doc.setTextColor(...primaryColor);
              doc.setFont('helvetica', 'bold');
              doc.text(isRouteData ? 'Viajes por Ruta' : 'Transacciones por Hora', margin + 5, y);
              y += 5;
              
              y = drawBarChart(doc, dataArray.slice(0, 5), margin + 5, y, pageWidth - 2 * margin - 10, 80, labelKey, valueKey, chartColors);
              y += 5;
            }
            
            // Tabla de datos
            const headers = keys.map(k => normalizeText(k.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())));
            const rows = dataArray.slice(0, 8).map(row => 
              keys.map(k => {
                const val = row[k];
                if (typeof val === 'number') {
                  if (k.toLowerCase().includes('ingreso') || k.toLowerCase().includes('total_amount')) {
                    return `Bs. ${val.toLocaleString('es-BO', { minimumFractionDigits: 2 })}`;
                  }
                  return val.toLocaleString('es-BO');
                }
                return normalizeText(String(val ?? ''));
              })
            );
            
            if (y > pageHeight - 60) { doc.addPage(); y = 20; }
            
            autoTable(doc, {
              startY: y,
              head: [headers],
              body: rows,
              theme: 'striped',
              headStyles: {
                fillColor: chartColors[idx % chartColors.length],
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: 8,
              },
              bodyStyles: {
                fontSize: 8,
                textColor: textDark,
              },
              alternateRowStyles: {
                fillColor: [249, 250, 251],
              },
              margin: { left: margin, right: margin },
              tableWidth: 'auto',
            });
            y = (doc as any).lastAutoTable.finalY + 10;
          }
          // CASO 2: Objeto con sentimientos (para gráfico de pie)
          else if (typeof seccion.datos === 'object' && !Array.isArray(seccion.datos)) {
            const dataObj = seccion.datos as Record<string, any>;
            const isSentiment = Object.keys(dataObj).some(k => 
              k.toLowerCase().includes('positiv') || k.toLowerCase().includes('negativ') || k.toLowerCase().includes('neutr')
            );
            
            if (isSentiment && y < pageHeight - 80) {
              // Extraer solo valores numéricos para el gráfico
              const sentimentData: Record<string, number> = {};
              Object.entries(dataObj).forEach(([k, v]) => {
                if (typeof v === 'number' && (k.toLowerCase().includes('positiv') || k.toLowerCase().includes('negativ') || k.toLowerCase().includes('neutr'))) {
                  const label = k.toLowerCase().includes('positiv') ? 'Positivo' : 
                               k.toLowerCase().includes('negativ') ? 'Negativo' : 'Neutro';
                  sentimentData[label] = v;
                }
              });
              
              if (Object.keys(sentimentData).length > 0) {
                doc.setFontSize(9);
                doc.setTextColor(...primaryColor);
                doc.setFont('helvetica', 'bold');
                doc.text('Distribución de Sentimientos', margin + 5, y);
                y += 8;
                
                drawPieChart(doc, sentimentData, margin + 40, y + 25, 20, sentimentColors);
                y += 60;
              }
            }
            
            // Tabla de datos clave-valor
            const dataEntries = Object.entries(dataObj).slice(0, 8).map(([k, v]) => {
              const formattedKey = normalizeText(k.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()));
              let formattedValue = String(v);
              if (typeof v === 'number') {
                if (k.toLowerCase().includes('promedio') && v < 1) {
                  formattedValue = `${(v * 100).toFixed(1)}%`;
                } else if (k.toLowerCase().includes('ingreso') || k.toLowerCase().includes('total')) {
                  formattedValue = `Bs. ${v.toLocaleString('es-BO', { minimumFractionDigits: 2 })}`;
                } else {
                  formattedValue = v.toLocaleString('es-BO');
                }
              }
              return [formattedKey, formattedValue];
            });
            
            if (dataEntries.length > 0) {
              autoTable(doc, {
                startY: y,
                body: dataEntries,
                theme: 'plain',
                bodyStyles: {
                  fontSize: 9,
                  textColor: textGray,
                },
                columnStyles: {
                  0: { fontStyle: 'bold', cellWidth: 70 },
                  1: { halign: 'right' },
                },
                margin: { left: margin + 10, right: margin },
              });
              y = (doc as any).lastAutoTable.finalY + 8;
            }
          }
        }
      });
    }
    
    // ===== RECOMENDACIONES =====
    if (report.recomendaciones && report.recomendaciones.length > 0) {
      if (y > pageHeight - 60) { doc.addPage(); y = 20; }
      
      doc.setTextColor(...primaryColor);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('RECOMENDACIONES', margin, y);
      y += 8;
      
      const recomendacionesData = report.recomendaciones.map((rec, i) => [`${i + 1}`, normalizeText(rec)]);
      
      autoTable(doc, {
        startY: y,
        body: recomendacionesData,
        theme: 'plain',
        bodyStyles: {
          fontSize: 10,
          textColor: textDark,
        },
        columnStyles: {
          0: { 
            fontStyle: 'bold', 
            cellWidth: 10, 
            textColor: primaryColor,
          },
          1: { cellWidth: pageWidth - 2 * margin - 15 },
        },
        margin: { left: margin, right: margin },
      });
      
      y = (doc as any).lastAutoTable.finalY + 10;
    }
    
    // ===== FOOTER EN TODAS LAS PÁGINAS =====
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      
      // Línea del footer
      doc.setDrawColor(...bgLight);
      doc.setLineWidth(0.5);
      doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);
      
      // Texto del footer
      doc.setFontSize(8);
      doc.setTextColor(...textGray);
      doc.text('CityTransit - Sistema de Transporte Inteligente', margin, pageHeight - 8);
      doc.text(`Generado por IA | Página ${i} de ${pageCount}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
    }
    
    // Descargar
    const filename = `reporte_${(report.tipo || report.type || 'general').toLowerCase()}_${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(filename);
    toast.success('PDF profesional descargado exitosamente');
  };

  // ===== PDF para Consulta / Análisis =====
  const downloadQueryPDF = () => {
    if (!queryResult) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let y = 15;

    // Paleta de colores (igual que downloadPDF)
    const primaryColor: [number, number, number] = [99, 102, 241];
    const secondaryColor: [number, number, number] = [79, 70, 229];
    const successColor: [number, number, number] = [34, 197, 94];
    const warningColor: [number, number, number] = [251, 191, 36];
    const dangerColor: [number, number, number] = [239, 68, 68];
    const textDark: [number, number, number] = [31, 41, 55];
    const textGray: [number, number, number] = [107, 114, 128];
    const bgLight: [number, number, number] = [243, 244, 246];

    const checkPage = (needed = 30) => {
      if (y > pageHeight - needed) { doc.addPage(); y = 20; }
    };

    // ===== HEADER =====
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, pageWidth, 45, 'F');

    doc.setFillColor(255, 255, 255);
    doc.circle(margin + 12, 22, 12, 'F');
    doc.setFillColor(...secondaryColor);
    doc.circle(margin + 12, 22, 10, 'F');
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(margin + 5, 18, 14, 8, 2, 2, 'F');
    doc.setFillColor(...secondaryColor);
    doc.circle(margin + 8, 27, 2, 'F');
    doc.circle(margin + 16, 27, 2, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('CityTransit', margin + 30, 20);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Sistema de Transporte Inteligente', margin + 30, 28);

    const modeLabel = queryResult.agent?.includes('DataAgent') || activeMode === 'query'
      ? 'CONSULTA DE DATOS'
      : 'ANALISIS INTELIGENTE';
    doc.setFontSize(9);
    doc.text(modeLabel, margin + 30, 36);

    const fecha = new Date().toLocaleString('es-BO');
    doc.text(fecha, pageWidth - margin, 22, { align: 'right' });
    doc.text(`Agente: ${queryResult.agent || 'AI Agent'}`, pageWidth - margin, 32, { align: 'right' });

    y = 55;

    // ===== PREGUNTA / TEMA =====
    const question = normalizeText(queryResult.question || queryResult.topic || prompt || '');
    if (question) {
      doc.setFillColor(...bgLight);
      doc.roundedRect(margin, y, pageWidth - 2 * margin, 22, 3, 3, 'F');
      doc.setDrawColor(...primaryColor);
      doc.setLineWidth(3);
      doc.line(margin, y, margin, y + 22);
      doc.setLineWidth(0.5);

      doc.setFontSize(8);
      doc.setTextColor(...textGray);
      doc.setFont('helvetica', 'bold');
      doc.text('CONSULTA', margin + 6, y + 7);
      doc.setFontSize(11);
      doc.setTextColor(...textDark);
      doc.setFont('helvetica', 'normal');
      const splitQ = doc.splitTextToSize(question, pageWidth - 2 * margin - 12);
      doc.text(splitQ[0], margin + 6, y + 16);
      y += 30;
    }

    // ===== AGENTE & BD =====
    if (queryResult.agent || queryResult.database) {
      doc.setFillColor(238, 235, 255);
      doc.roundedRect(margin, y, pageWidth - 2 * margin, 14, 2, 2, 'F');
      doc.setFontSize(9);
      doc.setTextColor(...primaryColor);
      doc.setFont('helvetica', 'bold');
      doc.text(`Procesado por: ${queryResult.agent || 'AI Agent'}`, margin + 5, y + 9);
      if (queryResult.database) {
        doc.setFont('helvetica', 'normal');
        doc.text(`  |  Base de datos: ${queryResult.database}`, margin + 65, y + 9);
      }
      y += 20;
    }

    // ===== SQL GENERADO =====
    if (queryResult.sql_generated && !queryResult.sql_generated.includes('No se pudo')) {
      checkPage(35);
      doc.setFontSize(10);
      doc.setTextColor(...primaryColor);
      doc.setFont('helvetica', 'bold');
      doc.text('SQL GENERADO', margin, y);
      y += 5;

      doc.setFillColor(17, 24, 39);
      doc.roundedRect(margin, y, pageWidth - 2 * margin, 18, 2, 2, 'F');
      doc.setFontSize(8);
      doc.setTextColor(74, 222, 128);
      doc.setFont('courier', 'normal');
      const sqlLines = doc.splitTextToSize(normalizeText(queryResult.sql_generated), pageWidth - 2 * margin - 8);
      doc.text(sqlLines[0], margin + 4, y + 12);
      y += 24;
    }

    // ===== TABLA DE DATOS =====
    if (queryResult.data) {
      checkPage(40);
      doc.setFontSize(10);
      doc.setTextColor(...primaryColor);
      doc.setFont('helvetica', 'bold');
      doc.text('DATOS OBTENIDOS', margin, y);
      y += 5;

      if (Array.isArray(queryResult.data) && queryResult.data.length > 0 && typeof queryResult.data[0] === 'object') {
        const keys = Object.keys(queryResult.data[0]);
        const headers = keys.map(k => normalizeText(k.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())));
        const rows = queryResult.data.slice(0, 15).map((row: Record<string, any>) =>
          keys.map(k => {
            const v = row[k];
            if (typeof v === 'number') return v.toLocaleString('es-BO');
            return normalizeText(String(v ?? ''));
          })
        );
        autoTable(doc, {
          startY: y,
          head: [headers],
          body: rows,
          theme: 'striped',
          headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
          bodyStyles: { fontSize: 8, textColor: textDark },
          alternateRowStyles: { fillColor: [249, 250, 251] },
          margin: { left: margin, right: margin },
        });
        y = (doc as any).lastAutoTable.finalY + 10;
      } else if (typeof queryResult.data === 'object' && !Array.isArray(queryResult.data)) {
        const entries = Object.entries(queryResult.data).slice(0, 10).map(([k, v]) => [
          normalizeText(k.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())),
          normalizeText(String(v ?? '')),
        ]);
        autoTable(doc, {
          startY: y,
          head: [['Indicador', 'Valor']],
          body: entries,
          theme: 'grid',
          headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
          bodyStyles: { fontSize: 9, textColor: textDark },
          columnStyles: { 0: { fontStyle: 'bold', cellWidth: 90 }, 1: { halign: 'right' } },
          margin: { left: margin, right: margin },
        });
        y = (doc as any).lastAutoTable.finalY + 10;
      }
    }

    // ===== ANÁLISIS =====
    if (queryResult.analysis) {
      checkPage(40);
      doc.setFontSize(10);
      doc.setTextColor(...primaryColor);
      doc.setFont('helvetica', 'bold');
      doc.text('ANALISIS', margin, y);
      y += 6;

      const analysis = queryResult.analysis;

      if (typeof analysis === 'string') {
        doc.setFillColor(...bgLight);
        doc.roundedRect(margin, y, pageWidth - 2 * margin, 30, 2, 2, 'F');
        doc.setFontSize(9);
        doc.setTextColor(...textDark);
        doc.setFont('helvetica', 'normal');
        const lines = doc.splitTextToSize(normalizeText(analysis), pageWidth - 2 * margin - 8);
        doc.text(lines.slice(0, 5), margin + 4, y + 7);
        y += 36;
      } else {
        // Summary
        if (analysis.summary) {
          doc.setFillColor(...bgLight);
          doc.roundedRect(margin, y, pageWidth - 2 * margin, 22, 2, 2, 'F');
          doc.setFontSize(8);
          doc.setTextColor(...textGray);
          doc.setFont('helvetica', 'bold');
          doc.text('Resumen', margin + 4, y + 7);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(...textDark);
          const sumLines = doc.splitTextToSize(normalizeText(analysis.summary), pageWidth - 2 * margin - 8);
          doc.text(sumLines.slice(0, 2), margin + 4, y + 14);
          y += 28;
        }

        // Key findings como tabla
        if (analysis.key_findings?.length > 0) {
          checkPage(30);
          doc.setFontSize(9);
          doc.setTextColor(...primaryColor);
          doc.setFont('helvetica', 'bold');
          doc.text('Hallazgos Clave', margin, y);
          y += 4;
          const findingsData = analysis.key_findings.map((f: string, i: number) => [`${i + 1}`, normalizeText(f)]);
          autoTable(doc, {
            startY: y,
            body: findingsData,
            theme: 'plain',
            bodyStyles: { fontSize: 8, textColor: textDark },
            columnStyles: { 0: { fontStyle: 'bold', cellWidth: 8, textColor: primaryColor }, 1: { cellWidth: pageWidth - 2 * margin - 15 } },
            margin: { left: margin, right: margin },
          });
          y = (doc as any).lastAutoTable.finalY + 8;
        }

        // Oportunidades
        if (analysis.opportunities?.length > 0) {
          checkPage(30);
          const oppData = analysis.opportunities.map((o: any) => [
            normalizeText(typeof o === 'string' ? o : o.opportunity || ''),
            normalizeText(typeof o === 'object' ? (o.potential || '') : ''),
          ]);
          autoTable(doc, {
            startY: y,
            head: [['Oportunidades', 'Potencial']],
            body: oppData,
            theme: 'striped',
            headStyles: { fillColor: successColor, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
            bodyStyles: { fontSize: 8, textColor: textDark },
            margin: { left: margin, right: margin },
          });
          y = (doc as any).lastAutoTable.finalY + 8;
        }

        // Riesgos
        if (analysis.risks?.length > 0) {
          checkPage(25);
          const riskData = analysis.risks.map((r: any) => [normalizeText(typeof r === 'string' ? r : JSON.stringify(r))]);
          autoTable(doc, {
            startY: y,
            head: [['Riesgos Identificados']],
            body: riskData,
            theme: 'striped',
            headStyles: { fillColor: dangerColor, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
            bodyStyles: { fontSize: 8, textColor: textDark },
            margin: { left: margin, right: margin },
          });
          y = (doc as any).lastAutoTable.finalY + 8;
        }
      }
    }

    // ===== RECOMENDACIONES =====
    if (queryResult.recommendations?.length > 0) {
      checkPage(40);
      doc.setFontSize(10);
      doc.setTextColor(...primaryColor);
      doc.setFont('helvetica', 'bold');
      doc.text('RECOMENDACIONES', margin, y);
      y += 5;
      const recData = queryResult.recommendations.map((r: string, i: number) => [`${i + 1}`, normalizeText(r)]);
      autoTable(doc, {
        startY: y,
        body: recData,
        theme: 'plain',
        bodyStyles: { fontSize: 9, textColor: textDark },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 10, textColor: primaryColor }, 1: { cellWidth: pageWidth - 2 * margin - 15 } },
        margin: { left: margin, right: margin },
      });
      y = (doc as any).lastAutoTable.finalY + 10;
    }

    // ===== FOOTER =====
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setDrawColor(...bgLight);
      doc.setLineWidth(0.5);
      doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);
      doc.setFontSize(8);
      doc.setTextColor(...textGray);
      doc.text('CityTransit - Sistema de Transporte Inteligente', margin, pageHeight - 8);
      doc.text(`Generado por IA | Pagina ${i} de ${pageCount}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
    }

    const modeSlug = activeMode === 'query' ? 'consulta' : 'analisis';
    doc.save(`${modeSlug}_${new Date().toISOString().slice(0, 10)}.pdf`);
    toast.success('PDF descargado exitosamente');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-white/20 rounded-lg">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold">Generador de Reportes con IA</h2>
        </div>
        <p className="text-purple-100">
          Escribe un prompt en lenguaje natural y el agente de IA generará reportes conectados a las bases de datos en tiempo real.
          Utiliza 3 agentes especializados: DataAgent, ReportAgent y AnalysisAgent.
        </p>
      </div>

      {/* Mode Selector */}
      <div className="flex gap-2 bg-white rounded-xl p-1 shadow">
        {[
          { id: 'report' as const, label: 'Generar Reporte', icon: FileText },
          { id: 'query' as const, label: 'Consultar Datos', icon: Database },
          { id: 'analyze' as const, label: 'Analizar Tema', icon: Brain },
        ].map(mode => (
          <button
            key={mode.id}
            onClick={() => setActiveMode(mode.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg transition-all ${
              activeMode === mode.id
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <mode.icon className="w-4 h-4" />
            <span className="font-medium text-sm">{mode.label}</span>
          </button>
        ))}
      </div>

      {/* Report Type Selector (only for report mode) */}
      {activeMode === 'report' && (
        <div className="grid grid-cols-5 gap-3">
          {REPORT_TYPES.map(type => (
            <button
              key={type.value}
              onClick={() => setReportType(type.value)}
              className={`p-3 rounded-xl border-2 transition-all text-center ${
                reportType === type.value
                  ? 'border-purple-500 bg-purple-50 shadow-md'
                  : 'border-gray-200 hover:border-purple-300 bg-white'
              }`}
            >
              <type.icon className={`w-5 h-5 mx-auto mb-1 ${reportType === type.value ? 'text-purple-600' : 'text-gray-400'}`} />
              <span className={`text-xs font-medium ${reportType === type.value ? 'text-purple-700' : 'text-gray-600'}`}>
                {type.label}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Prompt Input */}
      <div className="bg-white rounded-xl shadow-sm border p-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {activeMode === 'report' ? '📝 Describe el reporte que necesitas:' :
           activeMode === 'query' ? '🔍 Escribe tu consulta en lenguaje natural:' :
           '🧠 ¿Qué tema quieres analizar?'}
        </label>
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              activeMode === 'report'
                ? 'Ej: Genera un reporte ejecutivo con las métricas de transporte de esta semana...'
                : activeMode === 'query'
                ? 'Ej: ¿Cuántas transacciones hubo hoy? ¿Cuál es la ruta más usada?'
                : 'Ej: Analiza la satisfacción de los usuarios y sugiere mejoras'
            }
            className="w-full p-4 pr-16 border rounded-xl resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-800"
            rows={3}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                generateReport();
              }
            }}
          />
          <button
            onClick={generateReport}
            disabled={loading || !prompt.trim()}
            className="absolute right-3 bottom-3 p-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>

        {/* Example Prompts */}
        <div className="mt-3">
          <p className="text-xs text-gray-500 mb-2">Prompts de ejemplo:</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_PROMPTS.slice(0, 4).map((example, i) => (
              <button
                key={i}
                onClick={() => setPrompt(example)}
                className="text-xs px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full hover:bg-purple-100 hover:text-purple-700 transition-colors"
              >
                {example.length > 60 ? example.substring(0, 60) + '...' : example}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-xl shadow-sm border p-8 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <Brain className="w-12 h-12 text-purple-600 animate-pulse" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-ping" />
            </div>
            <div>
              <p className="font-semibold text-gray-800">El agente IA está trabajando...</p>
              <p className="text-sm text-gray-500 mt-1">
                Consultando bases de datos en tiempo real y generando el reporte
              </p>
            </div>
            <div className="flex gap-6 text-xs text-gray-400">
              <span className="flex items-center gap-1"><Database className="w-3 h-3" /> ClickHouse</span>
              <span className="flex items-center gap-1"><Database className="w-3 h-3" /> MongoDB</span>
              <span className="flex items-center gap-1"><Database className="w-3 h-3" /> PostgreSQL</span>
            </div>
          </div>
        </div>
      )}

      {/* Generated Report Display */}
      {report && !loading && (
        <div ref={reportRef} className="bg-white rounded-xl shadow-sm border overflow-hidden">
          {/* Report Header */}
          <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-6 text-white">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold">{report.titulo || report.title}</h3>
                <p className="text-gray-300 text-sm mt-1">
                  Tipo: {report.tipo || report.type} | Generado: {report.generado_en ? new Date(report.generado_en).toLocaleString('es-BO') : new Date().toLocaleString('es-BO')}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={copyReport} className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition">
                  <Copy className="w-4 h-4" />
                </button>
                <button onClick={downloadPDF} className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Executive Summary */}
          <div className="p-6 border-b bg-blue-50">
            <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4" /> Resumen Ejecutivo
            </h4>
            <p className="text-gray-700 leading-relaxed">{report.resumen_ejecutivo}</p>
          </div>

          {/* KPIs Grid */}
          {report.kpis_principales && Object.keys(report.kpis_principales).length > 0 && (
            <div className="p-6 border-b">
              <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4" /> KPIs Principales
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(report.kpis_principales).map(([key, value]) => (
                  <div key={key} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 text-center">
                    <p className="text-xs text-gray-500 mb-1">{key}</p>
                    <p className="text-lg font-bold text-gray-800">{String(value)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sections */}
          {report.secciones && report.secciones.length > 0 && (
            <div className="p-6 border-b space-y-6">
              {report.secciones.map((section, i) => (
                <div key={i} className="border-l-4 border-purple-400 pl-4">
                  <h4 className="font-semibold text-gray-800 mb-2">{section.titulo}</h4>
                  <p className="text-gray-600 leading-relaxed text-sm">{section.contenido}</p>
                </div>
              ))}
            </div>
          )}

          {/* Chart Data Preview */}
          {report.datos_graficos && Object.keys(report.datos_graficos).length > 0 && (
            <div className="p-6 border-b bg-gray-50">
              <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" /> Datos para Gráficos
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.entries(report.datos_graficos).map(([key, data]) => (
                  <div key={key} className="bg-white rounded-lg p-4 shadow-sm">
                    <h5 className="text-sm font-medium text-gray-700 mb-3 capitalize">{key.replace(/_/g, ' ')}</h5>
                    <div className="space-y-2">
                      {Object.entries(data as Record<string, number>).map(([label, value]) => (
                        <div key={label} className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-purple-500 h-2 rounded-full"
                              style={{ width: `${Math.min(100, (Number(value) / Math.max(...Object.values(data as Record<string, number>).map(Number))) * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-600 w-20 text-right">{label}: {String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {report.recomendaciones && report.recomendaciones.length > 0 && (
            <div className="p-6">
              <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500" /> Recomendaciones del Agente IA
              </h4>
              <div className="space-y-3">
                {report.recomendaciones.map((rec, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-100"
                  >
                    <span className="flex-shrink-0 w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </span>
                    <p className="text-sm text-gray-700">{rec}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-3 border-t text-xs text-gray-400 flex justify-between">
            <span>Generado por: AI Agent System - PayTransit</span>
            <span>Fuentes: ClickHouse + MongoDB + PostgreSQL (tiempo real)</span>
          </div>
        </div>
      )}

      {/* Query/Analysis Result */}
      {queryResult && !loading && (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-4">
            <h4 className="font-bold text-white text-lg flex items-center gap-2">
              {activeMode === 'query' ? (
                <>
                  <Database className="w-5 h-5" />
                  Resultado de Consulta
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5" />
                  Análisis Inteligente
                </>
              )}
            </h4>
            {queryResult.question && (
              <p className="text-blue-100 text-sm mt-1">"{queryResult.question}"</p>
            )}
          </div>

          <div className="p-6 space-y-6">
            {/* Agent Info */}
            {queryResult.agent && (
              <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg border border-purple-100">
                <div className="p-2 bg-purple-500 rounded-lg">
                  <Brain className="w-4 h-4 text-white" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-purple-700">Agente: {queryResult.agent}</span>
                  {queryResult.database && (
                    <span className="text-xs text-purple-500 ml-2">• Base de datos: {queryResult.database}</span>
                  )}
                </div>
              </div>
            )}

            {/* SQL Generado */}
            {queryResult.sql_generated && !queryResult.sql_generated.includes('No se pudo') && (
              <div>
                <h5 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <FileText className="w-4 h-4" /> SQL Generado
                </h5>
                <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto text-sm">
                  {queryResult.sql_generated}
                </pre>
              </div>
            )}

            {/* Mensaje de Error o Fallback */}
            {(queryResult.sql_generated?.includes('No se pudo') || queryResult.nl2sql_method === 'fallback') && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-amber-700">Consulta con datos de ejemplo</p>
                    <p className="text-sm text-amber-600 mt-1">
                      No se pudo generar SQL específico para esta consulta. Se muestran datos demostrativos del sistema.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Datos Resultantes */}
            {queryResult.data && (
              <div>
                <h5 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" /> Datos Obtenidos
                </h5>
                {Array.isArray(queryResult.data) ? (
                  queryResult.data.length > 0 ? (
                    <div className="overflow-auto rounded-lg border">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            {Object.keys(queryResult.data[0]).map((key) => (
                              <th key={key} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                {key.replace(/_/g, ' ')}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                          {queryResult.data.slice(0, 10).map((row: Record<string, any>, idx: number) => (
                            <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                              {Object.values(row).map((value: any, i) => (
                                <td key={i} className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                                  {typeof value === 'number' ? value.toLocaleString('es-BO') : String(value)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {queryResult.data.length > 10 && (
                        <div className="bg-gray-50 px-4 py-2 text-xs text-gray-500 text-center border-t">
                          Mostrando 10 de {queryResult.data.length} registros
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm italic">No se encontraron datos</p>
                  )
                ) : typeof queryResult.data === 'object' ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.entries(queryResult.data).map(([key, value]) => (
                      <div key={key} className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-lg border">
                        <p className="text-xs text-gray-500 uppercase tracking-wide">{key.replace(/_/g, ' ')}</p>
                        <p className="text-lg font-bold text-gray-800 mt-1">
                          {typeof value === 'number' ? value.toLocaleString('es-BO') : String(value)}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-700">{String(queryResult.data)}</p>
                )}
              </div>
            )}

            {/* Análisis o Interpretación */}
            {queryResult.analysis && (
              <div className="space-y-4">
                <h5 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> Análisis
                </h5>

                {typeof queryResult.analysis === 'string' ? (
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <p className="text-sm text-gray-700 leading-relaxed">{queryResult.analysis}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Summary */}
                    {queryResult.analysis.summary && (
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                        <p className="text-xs font-semibold text-blue-600 uppercase mb-1">Resumen</p>
                        <p className="text-sm text-gray-700 leading-relaxed">{queryResult.analysis.summary}</p>
                      </div>
                    )}

                    {/* Key Findings */}
                    {queryResult.analysis.key_findings && queryResult.analysis.key_findings.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-600 uppercase mb-2">Hallazgos Clave</p>
                        <div className="space-y-2">
                          {queryResult.analysis.key_findings.map((finding: string, i: number) => (
                            <div key={i} className="flex items-start gap-3 p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                              <span className="flex-shrink-0 w-5 h-5 bg-indigo-500 text-white rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</span>
                              <p className="text-sm text-gray-700">{finding}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Opportunities */}
                    {queryResult.analysis.opportunities && queryResult.analysis.opportunities.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-600 uppercase mb-2">Oportunidades</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {queryResult.analysis.opportunities.map((opp: any, i: number) => (
                            <div key={i} className="p-3 bg-green-50 rounded-lg border border-green-100">
                              <p className="text-sm font-medium text-gray-700">{typeof opp === 'string' ? opp : opp.opportunity}</p>
                              {opp.potential && (
                                <span className="mt-1 inline-block text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">{opp.potential}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Risks */}
                    {queryResult.analysis.risks && queryResult.analysis.risks.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-600 uppercase mb-2">Riesgos</p>
                        <div className="space-y-2">
                          {queryResult.analysis.risks.map((risk: any, i: number) => (
                            <div key={i} className="flex items-start gap-2 p-3 bg-red-50 rounded-lg border border-red-100">
                              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                              <p className="text-sm text-gray-700">{typeof risk === 'string' ? risk : JSON.stringify(risk)}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Trends */}
                    {queryResult.analysis.trends && queryResult.analysis.trends.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-600 uppercase mb-2">Tendencias</p>
                        <div className="space-y-2">
                          {queryResult.analysis.trends.map((trend: any, i: number) => (
                            <div key={i} className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg border border-amber-100">
                              <TrendingUp className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                              <p className="text-sm text-gray-700">{typeof trend === 'string' ? trend : JSON.stringify(trend)}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Otros campos no contemplados */}
                    {Object.entries(queryResult.analysis)
                      .filter(([k]) => !['summary','key_findings','opportunities','risks','trends'].includes(k))
                      .filter(([, v]) => v && (typeof v === 'string' || (Array.isArray(v) && v.length > 0)))
                      .map(([key, value]) => (
                        <div key={key} className="bg-gray-50 p-3 rounded-lg border">
                          <p className="text-xs font-semibold text-gray-600 uppercase mb-1">{key.replace(/_/g, ' ')}</p>
                          <p className="text-sm text-gray-700">{typeof value === 'string' ? value : JSON.stringify(value)}</p>
                        </div>
                      ))
                    }
                  </div>
                )}
              </div>
            )}

            {/* Recomendaciones */}
            {queryResult.recommendations && Array.isArray(queryResult.recommendations) && (
              <div>
                <h5 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> Recomendaciones
                </h5>
                <div className="space-y-2">
                  {queryResult.recommendations.map((rec: string, i: number) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
                      <span className="flex-shrink-0 w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                        {i + 1}
                      </span>
                      <p className="text-sm text-gray-700">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Metadata */}
            {(queryResult.execution_time || queryResult.row_count !== undefined) && (
              <div className="flex items-center gap-4 text-xs text-gray-400 pt-4 border-t">
                {queryResult.execution_time && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {queryResult.execution_time}ms
                  </span>
                )}
                {queryResult.row_count !== undefined && (
                  <span className="flex items-center gap-1">
                    <Database className="w-3 h-3" /> {queryResult.row_count} registros
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-3 border-t text-xs text-gray-400 flex justify-between items-center">
            <span>Procesado por: {queryResult.agent || 'AI Agent System'}</span>
            <div className="flex items-center gap-3">
              <span>Base de datos: {queryResult.database || 'Auto-detectada'}</span>
              <button
                onClick={downloadQueryPDF}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                Descargar PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <h4 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4" /> Historial de consultas
          </h4>
          <div className="space-y-2">
            {history.map((item, i) => (
              <button
                key={i}
                onClick={() => {
                  setPrompt(item.prompt);
                  setActiveMode(item.type as any);
                }}
                className="w-full text-left p-2 rounded-lg hover:bg-gray-50 transition flex items-center gap-3 text-sm"
              >
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  item.type === 'report' ? 'bg-purple-100 text-purple-700' :
                  item.type === 'query' ? 'bg-blue-100 text-blue-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {item.type}
                </span>
                <span className="text-gray-600 flex-1 truncate">{item.prompt}</span>
                <span className="text-xs text-gray-400">{new Date(item.timestamp).toLocaleTimeString('es-BO')}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
