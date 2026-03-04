// Servicio de exportación de reportes en CSV y PDF

export interface ExportData {
  title: string;
  headers: string[];
  rows: (string | number)[][];
  metadata?: Record<string, string>;
}

class ExportService {
  // Exportar datos a CSV
  exportToCSV(data: ExportData, filename?: string): void {
    const { title, headers, rows, metadata } = data;
    
    let csvContent = '';
    
    // Agregar metadata si existe
    if (metadata) {
      Object.entries(metadata).forEach(([key, value]) => {
        csvContent += `# ${key}: ${value}\n`;
      });
      csvContent += '\n';
    }
    
    // Agregar headers
    csvContent += headers.join(',') + '\n';
    
    // Agregar filas
    rows.forEach(row => {
      const escapedRow = row.map(cell => {
        const str = String(cell);
        // Escapar comillas y envolver en comillas si contiene comas
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      });
      csvContent += escapedRow.join(',') + '\n';
    });
    
    // Crear y descargar archivo
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename || `${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Exportar datos a PDF (usando HTML to PDF conversion)
  async exportToPDF(data: ExportData, filename?: string): Promise<void> {
    const { title, headers, rows, metadata } = data;
    
    // Crear contenido HTML para el PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>${title}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              color: #333;
            }
            h1 {
              color: #2563eb;
              border-bottom: 2px solid #2563eb;
              padding-bottom: 10px;
            }
            .metadata {
              background: #f3f4f6;
              padding: 15px;
              border-radius: 8px;
              margin-bottom: 20px;
            }
            .metadata p {
              margin: 5px 0;
              font-size: 14px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }
            th {
              background: #2563eb;
              color: white;
              padding: 12px 8px;
              text-align: left;
              font-weight: bold;
            }
            td {
              padding: 10px 8px;
              border-bottom: 1px solid #e5e7eb;
            }
            tr:nth-child(even) {
              background: #f9fafb;
            }
            tr:hover {
              background: #f3f4f6;
            }
            .footer {
              margin-top: 30px;
              text-align: center;
              font-size: 12px;
              color: #6b7280;
            }
          </style>
        </head>
        <body>
          <h1>📊 ${title}</h1>
          
          ${metadata ? `
            <div class="metadata">
              ${Object.entries(metadata).map(([key, value]) => `<p><strong>${key}:</strong> ${value}</p>`).join('')}
            </div>
          ` : ''}
          
          <table>
            <thead>
              <tr>
                ${headers.map(h => `<th>${h}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${rows.map(row => `
                <tr>
                  ${row.map(cell => `<td>${cell}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div class="footer">
            <p>Generado por CityTransit Analytics - ${new Date().toLocaleString('es-BO')}</p>
            <p>© 2026 PayTransit - Sistema de Transporte Inteligente</p>
          </div>
        </body>
      </html>
    `;
    
    // Abrir ventana de impresión (alternativa a librería PDF)
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      
      // Esperar a que cargue y luego imprimir
      printWindow.onload = () => {
        printWindow.print();
      };
    }
  }

  // Exportar datos de sentimientos
  exportSentimentReport(data: {
    total: number;
    positivos: number;
    negativos: number;
    neutrales: number;
    satisfaccion: number;
    keywords: { palabra: string; frecuencia: number }[];
  }): void {
    const exportData: ExportData = {
      title: 'Reporte de Análisis de Sentimientos',
      headers: ['Métrica', 'Valor', 'Porcentaje'],
      rows: [
        ['Total Comentarios', data.total, '100%'],
        ['Positivos', data.positivos, `${((data.positivos / data.total) * 100).toFixed(1)}%`],
        ['Negativos', data.negativos, `${((data.negativos / data.total) * 100).toFixed(1)}%`],
        ['Neutrales', data.neutrales, `${((data.neutrales / data.total) * 100).toFixed(1)}%`],
        ['Satisfacción General', `${data.satisfaccion}%`, '-'],
      ],
      metadata: {
        'Fecha de Generación': new Date().toLocaleString('es-BO'),
        'Período': 'Últimos 90 días',
        'Sistema': 'CityTransit Analytics Service',
      }
    };
    
    this.exportToCSV(exportData, 'reporte_sentimientos.csv');
  }

  // Exportar datos de demanda
  exportDemandReport(predictions: { hora: string; pasajeros: number; confianza: number }[]): void {
    const exportData: ExportData = {
      title: 'Reporte de Predicción de Demanda',
      headers: ['Hora', 'Pasajeros Predichos', 'Nivel de Confianza'],
      rows: predictions.map(p => [p.hora, p.pasajeros, `${p.confianza}%`]),
      metadata: {
        'Fecha de Generación': new Date().toLocaleString('es-BO'),
        'Modelo': 'LSTM + Gradient Boosting',
        'Horizonte': '24 horas',
      }
    };
    
    this.exportToCSV(exportData, 'prediccion_demanda.csv');
  }

  // Exportar datos de ocupación
  exportOccupancyReport(vehicles: { placa: string; ocupacion: number; pasajeros: number; nivel: string }[]): void {
    const exportData: ExportData = {
      title: 'Reporte de Ocupación de Vehículos',
      headers: ['Placa', 'Ocupación (%)', 'Pasajeros', 'Nivel'],
      rows: vehicles.map(v => [v.placa, `${v.ocupacion}%`, v.pasajeros, v.nivel]),
      metadata: {
        'Fecha de Generación': new Date().toLocaleString('es-BO'),
        'Total Vehículos': vehicles.length.toString(),
        'Modelo': 'Computer Vision (YOLO)',
      }
    };
    
    this.exportToCSV(exportData, 'reporte_ocupacion.csv');
  }

  // Exportar datos de segmentación
  exportSegmentationReport(segments: { nombre: string; usuarios: number; frecuencia: number; gasto: number }[]): void {
    const exportData: ExportData = {
      title: 'Reporte de Segmentación de Usuarios',
      headers: ['Segmento', 'Usuarios', 'Frecuencia Promedio', 'Gasto Promedio (Bs)'],
      rows: segments.map(s => [s.nombre, s.usuarios, s.frecuencia.toFixed(1), s.gasto.toFixed(2)]),
      metadata: {
        'Fecha de Generación': new Date().toLocaleString('es-BO'),
        'Algoritmo': 'DBSCAN Clustering',
        'Total Clusters': segments.length.toString(),
      }
    };
    
    this.exportToCSV(exportData, 'segmentacion_usuarios.csv');
  }

  // Exportar alertas
  exportAlertsReport(alerts: { tipo: string; titulo: string; mensaje: string; fecha: string; estado: string }[]): void {
    const exportData: ExportData = {
      title: 'Reporte de Alertas del Sistema',
      headers: ['Tipo', 'Título', 'Mensaje', 'Fecha/Hora', 'Estado'],
      rows: alerts.map(a => [a.tipo, a.titulo, a.mensaje, a.fecha, a.estado]),
      metadata: {
        'Fecha de Generación': new Date().toLocaleString('es-BO'),
        'Total Alertas': alerts.length.toString(),
      }
    };
    
    this.exportToCSV(exportData, 'reporte_alertas.csv');
  }
}

export const exportService = new ExportService();
