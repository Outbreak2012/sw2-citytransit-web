import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { 
  ReportData, 
  TransactionReport, 
  VehicleReport, 
  RouteReport, 
  UserActivityReport 
} from './reportService'

// Extender jsPDF para autoTable
declare module 'jspdf' {
  interface jsPDF {
    lastAutoTable: { finalY: number }
  }
}

class ExportService {
  // ==================== EXPORTAR A PDF ====================

  exportAnalyticsReportToPDF(data: ReportData): void {
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    
    // Header
    doc.setFillColor(37, 99, 235) // blue-600
    doc.rect(0, 0, pageWidth, 40, 'F')
    
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(24)
    doc.setFont('helvetica', 'bold')
    doc.text('CityTransit', 14, 20)
    
    doc.setFontSize(12)
    doc.setFont('helvetica', 'normal')
    doc.text('Reporte Analítico Integral', 14, 30)
    
    doc.setFontSize(10)
    doc.text(`Generado: ${new Date(data.fechaGeneracion).toLocaleString('es-ES')}`, pageWidth - 14, 20, { align: 'right' })
    doc.text(`Período: ${data.periodo.inicio} - ${data.periodo.fin}`, pageWidth - 14, 30, { align: 'right' })
    
    let yPos = 50
    
    // KPIs Section
    doc.setTextColor(0, 0, 0)
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('Indicadores Clave de Rendimiento (KPIs)', 14, yPos)
    yPos += 10
    
    autoTable(doc, {
      startY: yPos,
      head: [['Indicador', 'Valor', 'Estado']],
      body: [
        ['Pasajeros Activos', data.kpis.active_passengers?.toLocaleString() || 'N/A', '✓ Normal'],
        ['Vehículos Activos', data.kpis.active_vehicles?.toString() || 'N/A', '✓ Normal'],
        ['Ocupación Promedio', `${data.kpis.avg_occupancy?.toFixed(1) || 'N/A'}%`, data.kpis.avg_occupancy > 80 ? '⚠ Alto' : '✓ Normal'],
        ['Demanda Predicha', data.kpis.predicted_demand?.toLocaleString() || 'N/A', '✓ Normal'],
        ['Score de Sentimiento', data.kpis.sentiment_score?.toFixed(2) || 'N/A', data.kpis.sentiment_score && data.kpis.sentiment_score > 0.7 ? '✓ Positivo' : '⚠ Revisar'],
      ],
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 10 }
    })
    
    yPos = doc.lastAutoTable.finalY + 15
    
    // Métricas Section
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('Métricas de Operación', 14, yPos)
    yPos += 10
    
    autoTable(doc, {
      startY: yPos,
      head: [['Métrica', 'Valor']],
      body: [
        ['Total de Pasajeros', data.metricas.totalPasajeros.toLocaleString()],
        ['Ingresos Totales', `Bs. ${data.metricas.ingresosTotales.toLocaleString()}`],
        ['Ocupación Promedio', `${data.metricas.ocupacionPromedio.toFixed(1)}%`],
      ],
      theme: 'striped',
      headStyles: { fillColor: [16, 185, 129] },
      styles: { fontSize: 10 }
    })
    
    yPos = doc.lastAutoTable.finalY + 15
    
    // Rutas más usadas
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('Rutas Más Utilizadas', 14, yPos)
    yPos += 10
    
    autoTable(doc, {
      startY: yPos,
      head: [['Ruta', 'Viajes Realizados']],
      body: data.metricas.rutasMasUsadas.map(r => [r.ruta, r.viajes.toLocaleString()]),
      theme: 'striped',
      headStyles: { fillColor: [139, 92, 246] },
      styles: { fontSize: 10 }
    })
    
    yPos = doc.lastAutoTable.finalY + 15
    
    // Horas pico
    if (yPos > 220) {
      doc.addPage()
      yPos = 20
    }
    
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('Horas Pico de Demanda', 14, yPos)
    yPos += 10
    
    autoTable(doc, {
      startY: yPos,
      head: [['Hora', 'Demanda Estimada']],
      body: data.metricas.horasPico.map(h => [h.hora, h.demanda.toLocaleString()]),
      theme: 'striped',
      headStyles: { fillColor: [245, 158, 11] },
      styles: { fontSize: 10 }
    })
    
    yPos = doc.lastAutoTable.finalY + 15
    
    // Sentimientos
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('Análisis de Sentimientos', 14, yPos)
    yPos += 10
    
    autoTable(doc, {
      startY: yPos,
      head: [['Tipo', 'Porcentaje']],
      body: [
        ['Positivos', `${data.sentimientos.resumen.positivos}%`],
        ['Neutrales', `${data.sentimientos.resumen.neutrales}%`],
        ['Negativos', `${data.sentimientos.resumen.negativos}%`],
        ['Score Promedio', data.sentimientos.resumen.scorePromedio.toFixed(2)],
      ],
      theme: 'striped',
      headStyles: { fillColor: [236, 72, 153] },
      styles: { fontSize: 10 }
    })
    
    // Footer
    const pageCount = doc.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(128, 128, 128)
      doc.text(
        `CityTransit - Sistema de Transporte Público | Página ${i} de ${pageCount}`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      )
    }
    
    doc.save(`CityTransit_Reporte_Analitico_${new Date().toISOString().split('T')[0]}.pdf`)
  }

  exportTransactionsToPDF(data: TransactionReport[]): void {
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    
    // Header
    doc.setFillColor(16, 185, 129) // green-500
    doc.rect(0, 0, pageWidth, 35, 'F')
    
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('Reporte de Transacciones', 14, 22)
    
    doc.setFontSize(10)
    doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, pageWidth - 14, 22, { align: 'right' })
    
    doc.setTextColor(0, 0, 0)
    
    autoTable(doc, {
      startY: 45,
      head: [['ID', 'Fecha', 'Tipo', 'Monto (Bs.)', 'Tarjeta', 'Ruta']],
      body: data.map(t => [
        t.id,
        new Date(t.fecha).toLocaleDateString('es-ES'),
        t.tipo,
        t.monto.toLocaleString(),
        t.tarjetaId,
        t.rutaId || '-'
      ]),
      theme: 'striped',
      headStyles: { fillColor: [16, 185, 129] },
      styles: { fontSize: 9 },
      alternateRowStyles: { fillColor: [240, 253, 244] }
    })
    
    // Resumen
    const totalRecargas = data.filter(t => t.tipo === 'RECARGA').reduce((sum, t) => sum + t.monto, 0)
    const totalPasajes = data.filter(t => t.tipo === 'PASAJE').reduce((sum, t) => sum + t.monto, 0)
    
    const yPos = doc.lastAutoTable.finalY + 10
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('Resumen:', 14, yPos)
    doc.setFont('helvetica', 'normal')
    doc.text(`Total Recargas: Bs. ${totalRecargas.toLocaleString()}`, 14, yPos + 8)
    doc.text(`Total Pasajes: Bs. ${totalPasajes.toLocaleString()}`, 14, yPos + 16)
    doc.text(`Total Transacciones: ${data.length}`, 14, yPos + 24)
    
    doc.save(`CityTransit_Transacciones_${new Date().toISOString().split('T')[0]}.pdf`)
  }

  exportVehiclesToPDF(data: VehicleReport[]): void {
    const doc = new jsPDF('landscape')
    const pageWidth = doc.internal.pageSize.getWidth()
    
    // Header
    doc.setFillColor(139, 92, 246) // purple-500
    doc.rect(0, 0, pageWidth, 35, 'F')
    
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('Reporte de Flota de Vehículos', 14, 22)
    
    doc.setFontSize(10)
    doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, pageWidth - 14, 22, { align: 'right' })
    
    autoTable(doc, {
      startY: 45,
      head: [['Placa', 'Modelo', 'Capacidad', 'Estado', 'Ruta', 'Km Total', 'Viajes', 'Ocupación %']],
      body: data.map(v => [
        v.placa,
        v.modelo,
        v.capacidad.toString(),
        v.estado,
        v.rutaAsignada,
        v.kilometrajeTotal.toLocaleString(),
        v.viajesRealizados.toString(),
        `${v.ocupacionPromedio}%`
      ]),
      theme: 'striped',
      headStyles: { fillColor: [139, 92, 246] },
      styles: { fontSize: 9 }
    })
    
    doc.save(`CityTransit_Vehiculos_${new Date().toISOString().split('T')[0]}.pdf`)
  }

  exportRoutesToPDF(data: RouteReport[]): void {
    const doc = new jsPDF('landscape')
    const pageWidth = doc.internal.pageSize.getWidth()
    
    // Header
    doc.setFillColor(245, 158, 11) // amber-500
    doc.rect(0, 0, pageWidth, 35, 'F')
    
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('Reporte de Rutas', 14, 22)
    
    doc.setFontSize(10)
    doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, pageWidth - 14, 22, { align: 'right' })
    
    autoTable(doc, {
      startY: 45,
      head: [['Ruta', 'Origen', 'Destino', 'Km', 'Tiempo (min)', 'Pasajeros Hoy', 'Ingresos Mes', 'Satisfacción']],
      body: data.map(r => [
        r.nombre,
        r.origen,
        r.destino,
        r.distanciaKm.toString(),
        r.tiempoPromedioMin.toString(),
        r.pasajerosHoy.toLocaleString(),
        `Bs. ${r.ingresosMes.toLocaleString()}`,
        `${r.satisfaccionUsuario}/5`
      ]),
      theme: 'striped',
      headStyles: { fillColor: [245, 158, 11] },
      styles: { fontSize: 9 }
    })
    
    doc.save(`CityTransit_Rutas_${new Date().toISOString().split('T')[0]}.pdf`)
  }

  exportUsersToPDF(data: UserActivityReport[]): void {
    const doc = new jsPDF('landscape')
    const pageWidth = doc.internal.pageSize.getWidth()
    
    // Header
    doc.setFillColor(59, 130, 246) // blue-500
    doc.rect(0, 0, pageWidth, 35, 'F')
    
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('Reporte de Usuarios', 14, 22)
    
    doc.setFontSize(10)
    doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, pageWidth - 14, 22, { align: 'right' })
    
    autoTable(doc, {
      startY: 45,
      head: [['Nombre', 'Email', 'Registro', 'Últ. Actividad', 'Viajes', 'Gasto Total', 'Segmento', 'Estado']],
      body: data.map(u => [
        u.nombreCompleto,
        u.email,
        u.fechaRegistro,
        u.ultimaActividad,
        u.viajesRealizados.toString(),
        `Bs. ${u.gastoTotal.toLocaleString()}`,
        u.segmento,
        u.estado
      ]),
      theme: 'striped',
      headStyles: { fillColor: [59, 130, 246] },
      styles: { fontSize: 8 }
    })
    
    doc.save(`CityTransit_Usuarios_${new Date().toISOString().split('T')[0]}.pdf`)
  }

  // ==================== EXPORTAR A EXCEL ====================

  exportAnalyticsReportToExcel(data: ReportData): void {
    const wb = XLSX.utils.book_new()
    
    // Hoja 1: KPIs
    const kpisData = [
      ['Indicador', 'Valor'],
      ['Pasajeros Activos', data.kpis.active_passengers || 0],
      ['Vehículos Activos', data.kpis.active_vehicles || 0],
      ['Ocupación Promedio (%)', data.kpis.avg_occupancy || 0],
      ['Demanda Predicha', data.kpis.predicted_demand || 0],
      ['Score de Sentimiento', data.kpis.sentiment_score || 0],
    ]
    const wsKPIs = XLSX.utils.aoa_to_sheet(kpisData)
    XLSX.utils.book_append_sheet(wb, wsKPIs, 'KPIs')
    
    // Hoja 2: Métricas
    const metricasData = [
      ['Métrica', 'Valor'],
      ['Total de Pasajeros', data.metricas.totalPasajeros],
      ['Ingresos Totales (Bs.)', data.metricas.ingresosTotales],
      ['Ocupación Promedio (%)', data.metricas.ocupacionPromedio],
    ]
    const wsMetricas = XLSX.utils.aoa_to_sheet(metricasData)
    XLSX.utils.book_append_sheet(wb, wsMetricas, 'Métricas')
    
    // Hoja 3: Rutas más usadas
    const rutasData = [
      ['Ruta', 'Viajes'],
      ...data.metricas.rutasMasUsadas.map(r => [r.ruta, r.viajes])
    ]
    const wsRutas = XLSX.utils.aoa_to_sheet(rutasData)
    XLSX.utils.book_append_sheet(wb, wsRutas, 'Rutas Populares')
    
    // Hoja 4: Horas pico
    const horasData = [
      ['Hora', 'Demanda'],
      ...data.metricas.horasPico.map(h => [h.hora, h.demanda])
    ]
    const wsHoras = XLSX.utils.aoa_to_sheet(horasData)
    XLSX.utils.book_append_sheet(wb, wsHoras, 'Horas Pico')
    
    // Hoja 5: Sentimientos
    const sentData = [
      ['Tipo', 'Porcentaje'],
      ['Positivos', data.sentimientos.resumen.positivos],
      ['Neutrales', data.sentimientos.resumen.neutrales],
      ['Negativos', data.sentimientos.resumen.negativos],
      ['Score Promedio', data.sentimientos.resumen.scorePromedio],
    ]
    const wsSent = XLSX.utils.aoa_to_sheet(sentData)
    XLSX.utils.book_append_sheet(wb, wsSent, 'Sentimientos')
    
    // Guardar
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 
      `CityTransit_Reporte_Analitico_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  exportTransactionsToExcel(data: TransactionReport[]): void {
    const wb = XLSX.utils.book_new()
    
    const wsData = data.map(t => ({
      'ID': t.id,
      'Fecha': new Date(t.fecha).toLocaleDateString('es-ES'),
      'Tipo': t.tipo,
      'Monto (Bs.)': t.monto,
      'Tarjeta': t.tarjetaId,
      'Ruta': t.rutaId || '-',
      'Vehículo': t.vehiculoId || '-',
      'Descripción': t.descripcion
    }))
    
    const ws = XLSX.utils.json_to_sheet(wsData)
    XLSX.utils.book_append_sheet(wb, ws, 'Transacciones')
    
    // Hoja de resumen
    const resumenData = [
      ['Resumen de Transacciones'],
      [''],
      ['Total Transacciones', data.length],
      ['Total Recargas (Bs.)', data.filter(t => t.tipo === 'RECARGA').reduce((sum, t) => sum + t.monto, 0)],
      ['Total Pasajes (Bs.)', data.filter(t => t.tipo === 'PASAJE').reduce((sum, t) => sum + t.monto, 0)],
    ]
    const wsResumen = XLSX.utils.aoa_to_sheet(resumenData)
    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen')
    
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 
      `CityTransit_Transacciones_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  exportVehiclesToExcel(data: VehicleReport[]): void {
    const wb = XLSX.utils.book_new()
    
    const wsData = data.map(v => ({
      'Placa': v.placa,
      'Modelo': v.modelo,
      'Capacidad': v.capacidad,
      'Estado': v.estado,
      'Ruta Asignada': v.rutaAsignada,
      'Kilometraje Total': v.kilometrajeTotal,
      'Último Mantenimiento': v.ultimoMantenimiento,
      'Viajes Realizados': v.viajesRealizados,
      'Ocupación Promedio (%)': v.ocupacionPromedio
    }))
    
    const ws = XLSX.utils.json_to_sheet(wsData)
    XLSX.utils.book_append_sheet(wb, ws, 'Vehículos')
    
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 
      `CityTransit_Vehiculos_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  exportRoutesToExcel(data: RouteReport[]): void {
    const wb = XLSX.utils.book_new()
    
    const wsData = data.map(r => ({
      'Nombre': r.nombre,
      'Origen': r.origen,
      'Destino': r.destino,
      'Distancia (Km)': r.distanciaKm,
      'Tiempo Promedio (min)': r.tiempoPromedioMin,
      'Pasajeros Hoy': r.pasajerosHoy,
      'Pasajeros Semana': r.pasajerosSemana,
      'Ingresos Mes (Bs.)': r.ingresosMes,
      'Ocupación Promedio (%)': r.ocupacionPromedio,
      'Satisfacción Usuario': r.satisfaccionUsuario
    }))
    
    const ws = XLSX.utils.json_to_sheet(wsData)
    XLSX.utils.book_append_sheet(wb, ws, 'Rutas')
    
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 
      `CityTransit_Rutas_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  exportUsersToExcel(data: UserActivityReport[]): void {
    const wb = XLSX.utils.book_new()
    
    const wsData = data.map(u => ({
      'Nombre': u.nombreCompleto,
      'Email': u.email,
      'Fecha Registro': u.fechaRegistro,
      'Última Actividad': u.ultimaActividad,
      'Viajes Realizados': u.viajesRealizados,
      'Gasto Total (Bs.)': u.gastoTotal,
      'Ruta Favorita': u.rutaFavorita,
      'Segmento': u.segmento,
      'Estado': u.estado
    }))
    
    const ws = XLSX.utils.json_to_sheet(wsData)
    XLSX.utils.book_append_sheet(wb, ws, 'Usuarios')
    
    // Hoja de segmentación
    const segmentos = ['Frecuente', 'Regular', 'Ocasional', 'Nuevo']
    const segmentData = segmentos.map(s => ({
      'Segmento': s,
      'Cantidad': data.filter(u => u.segmento === s).length
    }))
    const wsSeg = XLSX.utils.json_to_sheet(segmentData)
    XLSX.utils.book_append_sheet(wb, wsSeg, 'Por Segmento')
    
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 
      `CityTransit_Usuarios_${new Date().toISOString().split('T')[0]}.xlsx`)
  }
}

export const exportService = new ExportService()
