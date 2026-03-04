'use client'

import { useState } from 'react'
import { 
  FileText, Search, Filter, Download, Calendar, User,
  Shield, Settings, Database, LogIn, LogOut, Edit,
  Trash, Eye, AlertTriangle, CheckCircle, XCircle, FileSpreadsheet
} from 'lucide-react'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

interface AuditLog {
  id: string
  timestamp: Date
  usuario: string
  accion: string
  modulo: string
  descripcion: string
  ip: string
  resultado: 'success' | 'warning' | 'error'
}

const mockLogs: AuditLog[] = [
  {
    id: '1',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    usuario: 'admin@citytransit.com',
    accion: 'LOGIN',
    modulo: 'Autenticación',
    descripcion: 'Inicio de sesión exitoso',
    ip: '192.168.1.100',
    resultado: 'success'
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    usuario: 'operador@citytransit.com',
    accion: 'CREATE',
    modulo: 'Rutas',
    descripcion: 'Nueva ruta creada: Ruta Centro-Norte',
    ip: '192.168.1.101',
    resultado: 'success'
  },
  {
    id: '3',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    usuario: 'admin@citytransit.com',
    accion: 'UPDATE',
    modulo: 'Tarifas',
    descripcion: 'Actualización de tarifa base a $2.50',
    ip: '192.168.1.100',
    resultado: 'success'
  },
  {
    id: '4',
    timestamp: new Date(Date.now() - 1000 * 60 * 45),
    usuario: 'system',
    accion: 'BACKUP',
    modulo: 'Sistema',
    descripcion: 'Backup automático completado',
    ip: '127.0.0.1',
    resultado: 'success'
  },
  {
    id: '5',
    timestamp: new Date(Date.now() - 1000 * 60 * 60),
    usuario: 'operador2@citytransit.com',
    accion: 'DELETE',
    modulo: 'Vehículos',
    descripcion: 'Intento de eliminar vehículo en servicio',
    ip: '192.168.1.102',
    resultado: 'error'
  },
  {
    id: '6',
    timestamp: new Date(Date.now() - 1000 * 60 * 90),
    usuario: 'admin@citytransit.com',
    accion: 'CONFIG',
    modulo: 'Configuración',
    descripcion: 'Cambio en configuración de notificaciones',
    ip: '192.168.1.100',
    resultado: 'success'
  },
  {
    id: '7',
    timestamp: new Date(Date.now() - 1000 * 60 * 120),
    usuario: 'desconocido',
    accion: 'LOGIN',
    modulo: 'Autenticación',
    descripcion: 'Intento de acceso fallido (3 intentos)',
    ip: '203.45.67.89',
    resultado: 'warning'
  },
  {
    id: '8',
    timestamp: new Date(Date.now() - 1000 * 60 * 150),
    usuario: 'conductor@citytransit.com',
    accion: 'VIEW',
    modulo: 'Reportes',
    descripcion: 'Visualización de reporte de rendimiento',
    ip: '192.168.1.105',
    resultado: 'success'
  },
  {
    id: '9',
    timestamp: new Date(Date.now() - 1000 * 60 * 180),
    usuario: 'admin@citytransit.com',
    accion: 'UPDATE',
    modulo: 'Usuarios',
    descripcion: 'Cambio de rol: operador a supervisor',
    ip: '192.168.1.100',
    resultado: 'success'
  },
  {
    id: '10',
    timestamp: new Date(Date.now() - 1000 * 60 * 200),
    usuario: 'system',
    accion: 'MAINTENANCE',
    modulo: 'Sistema',
    descripcion: 'Limpieza de cache completada',
    ip: '127.0.0.1',
    resultado: 'success'
  }
]

export default function AuditoriaPage() {
  const [logs] = useState<AuditLog[]>(mockLogs)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterModulo, setFilterModulo] = useState('all')
  const [filterResultado, setFilterResultado] = useState('all')
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | null>(null)

  // Funciones de exportación
  const exportToPDF = () => {
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    
    // Header
    doc.setFillColor(99, 102, 241) // indigo-500
    doc.rect(0, 0, pageWidth, 35, 'F')
    
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('Registro de Auditoría - CityTransit', 14, 22)
    
    doc.setFontSize(10)
    doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, pageWidth - 14, 22, { align: 'right' })
    
    // Tabla
    autoTable(doc, {
      startY: 45,
      head: [['Fecha/Hora', 'Usuario', 'Acción', 'Módulo', 'Descripción', 'IP', 'Resultado']],
      body: filteredLogs.map(log => [
        formatDate(log.timestamp),
        log.usuario,
        log.accion,
        log.modulo,
        log.descripcion,
        log.ip,
        log.resultado.toUpperCase()
      ]),
      theme: 'striped',
      headStyles: { fillColor: [99, 102, 241] },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 28 },
        1: { cellWidth: 35 },
        2: { cellWidth: 18 },
        3: { cellWidth: 22 },
        4: { cellWidth: 45 },
        5: { cellWidth: 25 },
        6: { cellWidth: 18 }
      }
    })
    
    // Resumen
    const yPos = (doc as any).lastAutoTable.finalY + 10
    doc.setTextColor(0, 0, 0)
    doc.setFontSize(10)
    doc.text(`Total de eventos: ${filteredLogs.length}`, 14, yPos)
    doc.text(`Exitosos: ${filteredLogs.filter(l => l.resultado === 'success').length}`, 14, yPos + 6)
    doc.text(`Advertencias: ${filteredLogs.filter(l => l.resultado === 'warning').length}`, 14, yPos + 12)
    doc.text(`Errores: ${filteredLogs.filter(l => l.resultado === 'error').length}`, 14, yPos + 18)
    
    doc.save(`CityTransit_Auditoria_${new Date().toISOString().split('T')[0]}.pdf`)
    toast.success('📄 Logs exportados a PDF')
  }

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new()
    
    const wsData = filteredLogs.map(log => ({
      'Fecha/Hora': formatDate(log.timestamp),
      'Usuario': log.usuario,
      'Acción': log.accion,
      'Módulo': log.modulo,
      'Descripción': log.descripcion,
      'IP': log.ip,
      'Resultado': log.resultado.toUpperCase()
    }))
    
    const ws = XLSX.utils.json_to_sheet(wsData)
    XLSX.utils.book_append_sheet(wb, ws, 'Auditoría')
    
    // Hoja de resumen
    const resumenData = [
      ['Resumen de Auditoría'],
      [''],
      ['Total Eventos', filteredLogs.length],
      ['Exitosos', filteredLogs.filter(l => l.resultado === 'success').length],
      ['Advertencias', filteredLogs.filter(l => l.resultado === 'warning').length],
      ['Errores', filteredLogs.filter(l => l.resultado === 'error').length],
      [''],
      ['Generado:', new Date().toLocaleString('es-ES')]
    ]
    const wsResumen = XLSX.utils.aoa_to_sheet(resumenData)
    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen')
    
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 
      `CityTransit_Auditoria_${new Date().toISOString().split('T')[0]}.xlsx`)
    toast.success('📊 Logs exportados a Excel')
  }

  const handleExport = (format: 'pdf' | 'excel') => {
    setExportFormat(format)
    if (format === 'pdf') {
      exportToPDF()
    } else {
      exportToExcel()
    }
    setExportFormat(null)
  }

  const getActionIcon = (accion: string) => {
    switch (accion) {
      case 'LOGIN':
        return <LogIn className="w-4 h-4" />
      case 'LOGOUT':
        return <LogOut className="w-4 h-4" />
      case 'CREATE':
        return <Edit className="w-4 h-4" />
      case 'UPDATE':
        return <Settings className="w-4 h-4" />
      case 'DELETE':
        return <Trash className="w-4 h-4" />
      case 'VIEW':
        return <Eye className="w-4 h-4" />
      case 'CONFIG':
        return <Settings className="w-4 h-4" />
      case 'BACKUP':
        return <Database className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const getResultadoStyle = (resultado: string) => {
    switch (resultado) {
      case 'success':
        return {
          bg: 'bg-success-100 dark:bg-success-900/30',
          text: 'text-success-700 dark:text-success-300',
          icon: <CheckCircle className="w-4 h-4" />
        }
      case 'warning':
        return {
          bg: 'bg-warning-100 dark:bg-warning-900/30',
          text: 'text-warning-700 dark:text-warning-300',
          icon: <AlertTriangle className="w-4 h-4" />
        }
      case 'error':
        return {
          bg: 'bg-danger-100 dark:bg-danger-900/30',
          text: 'text-danger-700 dark:text-danger-300',
          icon: <XCircle className="w-4 h-4" />
        }
      default:
        return {
          bg: 'bg-neutral-100 dark:bg-neutral-900/30',
          text: 'text-neutral-700 dark:text-neutral-300',
          icon: <FileText className="w-4 h-4" />
        }
    }
  }

  const filteredLogs = logs.filter(log => {
    const matchSearch = 
      log.usuario.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.accion.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchModulo = filterModulo === 'all' || log.modulo === filterModulo
    const matchResultado = filterResultado === 'all' || log.resultado === filterResultado

    return matchSearch && matchModulo && matchResultado
  })

  const modulos = [...new Set(logs.map(l => l.modulo))]

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-50">Auditoría del Sistema</h1>
          <p className="text-neutral-600 dark:text-neutral-400 mt-1">Registro de actividades y eventos</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleExport('excel')}
            className="flex items-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-all duration-200 shadow-md"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Excel
          </button>
          <button 
            onClick={() => handleExport('pdf')}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-200 shadow-md"
          >
            <Download className="w-4 h-4" />
            PDF
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card-pastel">
          <div className="p-4 flex items-center gap-4">
            <div className="bg-primary-100 dark:bg-primary-900/30 p-3 rounded-xl">
              <FileText className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">{logs.length}</p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">Total Eventos</p>
            </div>
          </div>
        </div>

        <div className="card-pastel">
          <div className="p-4 flex items-center gap-4">
            <div className="bg-success-100 dark:bg-success-900/30 p-3 rounded-xl">
              <CheckCircle className="w-6 h-6 text-success-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
                {logs.filter(l => l.resultado === 'success').length}
              </p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">Exitosos</p>
            </div>
          </div>
        </div>

        <div className="card-pastel">
          <div className="p-4 flex items-center gap-4">
            <div className="bg-warning-100 dark:bg-warning-900/30 p-3 rounded-xl">
              <AlertTriangle className="w-6 h-6 text-warning-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
                {logs.filter(l => l.resultado === 'warning').length}
              </p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">Advertencias</p>
            </div>
          </div>
        </div>

        <div className="card-pastel">
          <div className="p-4 flex items-center gap-4">
            <div className="bg-danger-100 dark:bg-danger-900/30 p-3 rounded-xl">
              <XCircle className="w-6 h-6 text-danger-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
                {logs.filter(l => l.resultado === 'error').length}
              </p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">Errores</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card-pastel">
        <div className="p-4 flex flex-wrap gap-4">
          <div className="flex-1 min-w-[250px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Buscar por usuario, acción o descripción..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-neutral-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-neutral-500" />
            <select
              value={filterModulo}
              onChange={(e) => setFilterModulo(e.target.value)}
              className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">Todos los módulos</option>
              {modulos.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <select
            value={filterResultado}
            onChange={(e) => setFilterResultado(e.target.value)}
            className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">Todos los resultados</option>
            <option value="success">Exitosos</option>
            <option value="warning">Advertencias</option>
            <option value="error">Errores</option>
          </select>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-neutral-500" />
            <input
              type="date"
              className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="card-pastel">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50 mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Registro de Eventos ({filteredLogs.length})
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-slate-600">
                  <th className="text-left p-3 font-semibold text-neutral-700 dark:text-neutral-300">Fecha/Hora</th>
                  <th className="text-left p-3 font-semibold text-neutral-700 dark:text-neutral-300">Usuario</th>
                  <th className="text-left p-3 font-semibold text-neutral-700 dark:text-neutral-300">Acción</th>
                  <th className="text-left p-3 font-semibold text-neutral-700 dark:text-neutral-300">Módulo</th>
                  <th className="text-left p-3 font-semibold text-neutral-700 dark:text-neutral-300">Descripción</th>
                  <th className="text-left p-3 font-semibold text-neutral-700 dark:text-neutral-300">IP</th>
                  <th className="text-left p-3 font-semibold text-neutral-700 dark:text-neutral-300">Resultado</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => {
                  const resultadoStyle = getResultadoStyle(log.resultado)
                  return (
                    <tr 
                      key={log.id}
                      className="border-b border-neutral-100 dark:border-slate-700 hover:bg-neutral-50 dark:hover:bg-slate-700/50 transition-colors"
                    >
                      <td className="p-3">
                        <span className="text-sm text-neutral-600 dark:text-neutral-400">
                          {formatDate(log.timestamp)}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-neutral-400" />
                          <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                            {log.usuario}
                          </span>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2 text-neutral-700 dark:text-neutral-300">
                          {getActionIcon(log.accion)}
                          <span className="text-sm font-medium">{log.accion}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-1 text-xs font-medium bg-neutral-100 dark:bg-slate-600 text-neutral-700 dark:text-neutral-300 rounded-lg">
                          {log.modulo}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="text-sm text-neutral-600 dark:text-neutral-400">
                          {log.descripcion}
                        </span>
                      </td>
                      <td className="p-3">
                        <code className="text-xs bg-neutral-100 dark:bg-slate-600 px-2 py-1 rounded text-neutral-700 dark:text-neutral-300">
                          {log.ip}
                        </code>
                      </td>
                      <td className="p-3">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${resultadoStyle.bg} ${resultadoStyle.text}`}>
                          {resultadoStyle.icon}
                          {log.resultado.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {filteredLogs.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-neutral-300 dark:text-neutral-600 mx-auto mb-4" />
              <p className="text-neutral-500 dark:text-neutral-400">No se encontraron eventos con los filtros aplicados</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
