'use client'

import { useState, useEffect } from 'react'
import { rutaService } from '@/services/rutaService'
import { Map, Plus, RefreshCw, Search, Edit, Trash2, X, CheckCircle, XCircle } from 'lucide-react'

export default function RutasPage() {
  const [rutas, setRutas] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingRuta, setEditingRuta] = useState<any>(null)
  const [formData, setFormData] = useState({
    codigoRuta: '',
    nombre: '',
    descripcion: '',
    precioBase: 2500,
    activa: true,
    horarios: '',
    frecuencia: ''
  })

  useEffect(() => {
    loadRutas()
  }, [])

  const loadRutas = async () => {
    try {
      setLoading(true)
      const data = await rutaService.listarRutas()
      setRutas(data)
    } catch (error) {
      console.error('Error loading rutas:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (ruta?: any) => {
    if (ruta) {
      setEditingRuta(ruta)
      setFormData({
        codigoRuta: ruta.codigoRuta || '',
        nombre: ruta.nombre || '',
        descripcion: ruta.descripcion || '',
        precioBase: ruta.precioBase || 2500,
        activa: ruta.activa !== undefined ? ruta.activa : true,
        horarios: ruta.horarios || '',
        frecuencia: ruta.frecuencia || ''
      })
    } else {
      setEditingRuta(null)
      setFormData({
        codigoRuta: '',
        nombre: '',
        descripcion: '',
        precioBase: 2500,
        activa: true,
        horarios: '',
        frecuencia: ''
      })
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingRuta(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        codigoRuta: formData.codigoRuta,
        nombre: formData.nombre,
        descripcion: formData.descripcion || undefined,
        precioBase: Number(formData.precioBase),
        activa: formData.activa,
        horarios: formData.horarios || undefined,
        frecuencia: formData.frecuencia || undefined
      }

      if (editingRuta) {
        await rutaService.actualizarRuta(editingRuta.rutaId, payload)
        alert('Ruta actualizada exitosamente')
      } else {
        await rutaService.crearRuta(payload as any)
        alert('Ruta creada exitosamente')
      }
      
      handleCloseModal()
      loadRutas()
    } catch (error: any) {
      console.error('Error:', error)
      alert(`Error al guardar ruta: ${error.response?.data?.message || error.message}`)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Está seguro de eliminar esta ruta?')) return
    
    try {
      await rutaService.eliminarRuta(id)
      alert('Ruta eliminada exitosamente')
      loadRutas()
    } catch (error: any) {
      console.error('Error:', error)
      alert(`Error al eliminar ruta: ${error.response?.data?.message || error.message}`)
    }
  }

  const toggleActiva = async (ruta: any) => {
    try {
      await rutaService.activarDesactivar(ruta.rutaId, !ruta.activa)
      loadRutas()
    } catch (error: any) {
      console.error('Error:', error)
      alert(`Error al cambiar estado: ${error.response?.data?.message || error.message}`)
    }
  }

  const filteredRutas = rutas.filter((r: any) =>
    r.codigoRuta?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.nombre?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Rutas</h1>
          <p className="text-gray-600 mt-1">Administra las rutas de transporte</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nueva Ruta
        </button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por código o nombre..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={loadRutas}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Actualizar
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">
            Cargando rutas...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Código</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Precio Base</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRutas.map((ruta: any) => (
                  <tr key={ruta.rutaId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Map className="w-5 h-5 text-purple-600 mr-2" />
                        <span className="text-sm font-medium text-gray-900">{ruta.codigoRuta}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {ruta.nombre}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                      {ruta.descripcion || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${ruta.precioBase?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => toggleActiva(ruta)}
                        className={`flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${
                          ruta.activa
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                        } transition-colors`}
                      >
                        {ruta.activa ? (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            Activa
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3" />
                            Inactiva
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleOpenModal(ruta)}
                        className="text-purple-600 hover:text-purple-900 mr-3"
                      >
                        <Edit className="w-4 h-4 inline" />
                      </button>
                      <button
                        onClick={() => handleDelete(ruta.rutaId)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredRutas.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                <Map className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>No se encontraron rutas</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingRuta ? 'Editar Ruta' : 'Nueva Ruta'}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Código de Ruta *
                </label>
                <input
                  type="text"
                  required
                  value={formData.codigoRuta}
                  onChange={(e) => setFormData({...formData, codigoRuta: e.target.value.toUpperCase()})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent uppercase"
                  placeholder="R001"
                  maxLength={10}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre de la Ruta *
                </label>
                <input
                  type="text"
                  required
                  value={formData.nombre}
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Centro - Norte"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Ruta desde el centro hasta la zona norte"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Precio Base *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="100"
                  value={formData.precioBase}
                  onChange={(e) => setFormData({...formData, precioBase: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="2500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Horarios
                </label>
                <input
                  type="text"
                  value={formData.horarios}
                  onChange={(e) => setFormData({...formData, horarios: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="5:00 AM - 10:00 PM"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frecuencia
                </label>
                <input
                  type="text"
                  value={formData.frecuencia}
                  onChange={(e) => setFormData({...formData, frecuencia: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Cada 15 minutos"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="activa"
                  checked={formData.activa}
                  onChange={(e) => setFormData({...formData, activa: e.target.checked})}
                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                />
                <label htmlFor="activa" className="ml-2 text-sm text-gray-700">
                  Ruta activa
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  {editingRuta ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
