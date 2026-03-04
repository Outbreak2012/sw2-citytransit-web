'use client'

import { useState, useEffect } from 'react'
import { vehiculoService } from '@/services/vehiculoService'
import { Bus, Plus, RefreshCw, Search, Edit, Trash2, X } from 'lucide-react'

export default function VehiculosPage() {
  const [vehiculos, setVehiculos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingVehiculo, setEditingVehiculo] = useState<any>(null)
  const [formData, setFormData] = useState({
    placa: '',
    tipoVehiculo: 'BUS',
    modelo: '',
    capacidad: 40,
    dispositivoGpsId: '',
    estadoOperativo: 'OPERATIVO'
  })

  useEffect(() => {
    loadVehiculos()
  }, [])

  const loadVehiculos = async () => {
    try {
      setLoading(true)
      const data = await vehiculoService.listarVehiculos()
      setVehiculos(data)
    } catch (error) {
      console.error('Error loading vehiculos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (vehiculo?: any) => {
    if (vehiculo) {
      setEditingVehiculo(vehiculo)
      setFormData({
        placa: vehiculo.placa || '',
        tipoVehiculo: vehiculo.tipoVehiculo || 'BUS',
        modelo: vehiculo.modelo || '',
        capacidad: vehiculo.capacidad || 40,
        dispositivoGpsId: vehiculo.dispositivoGpsId || '',
        estadoOperativo: vehiculo.estadoOperativo || 'OPERATIVO'
      })
    } else {
      setEditingVehiculo(null)
      setFormData({
        placa: '',
        tipoVehiculo: 'BUS',
        modelo: '',
        capacidad: 40,
        dispositivoGpsId: '',
        estadoOperativo: 'OPERATIVO'
      })
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingVehiculo(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        placa: formData.placa,
        tipoVehiculo: formData.tipoVehiculo,
        modelo: formData.modelo,
        capacidad: Number(formData.capacidad),
        dispositivoGpsId: formData.dispositivoGpsId || undefined,
        estadoOperativo: formData.estadoOperativo
      }

      if (editingVehiculo) {
        await vehiculoService.actualizarVehiculo(editingVehiculo.vehiculoId, payload)
        alert('Vehículo actualizado exitosamente')
      } else {
        await vehiculoService.crearVehiculo(payload as any)
        alert('Vehículo creado exitosamente')
      }
      
      handleCloseModal()
      loadVehiculos()
    } catch (error: any) {
      console.error('Error:', error)
      alert(`Error al guardar vehículo: ${error.response?.data?.message || error.message}`)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Está seguro de eliminar este vehículo?')) return
    
    try {
      await vehiculoService.eliminarVehiculo(id)
      alert('Vehículo eliminado exitosamente')
      loadVehiculos()
    } catch (error: any) {
      console.error('Error:', error)
      alert(`Error al eliminar vehículo: ${error.response?.data?.message || error.message}`)
    }
  }

  const filteredVehiculos = vehiculos.filter((v: any) =>
    v.placa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.modelo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.tipoVehiculo?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Vehículos</h1>
          <p className="text-gray-600 mt-1">Administra la flota de vehículos</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo Vehículo
        </button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por placa, modelo o tipo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={loadVehiculos}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Actualizar
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">
            Cargando vehículos...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Placa</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Modelo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacidad</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">GPS</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredVehiculos.map((vehiculo: any) => (
                  <tr key={vehiculo.vehiculoId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Bus className="w-5 h-5 text-blue-600 mr-2" />
                        <span className="text-sm font-medium text-gray-900">{vehiculo.placa}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                        {vehiculo.tipoVehiculo}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{vehiculo.modelo}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{vehiculo.capacidad}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        vehiculo.estadoOperativo === 'OPERATIVO'
                          ? 'bg-green-100 text-green-800'
                          : vehiculo.estadoOperativo === 'MANTENIMIENTO'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {vehiculo.estadoOperativo}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {vehiculo.dispositivoGpsId || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleOpenModal(vehiculo)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        <Edit className="w-4 h-4 inline" />
                      </button>
                      <button
                        onClick={() => handleDelete(vehiculo.vehiculoId)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredVehiculos.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                <Bus className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>No se encontraron vehículos</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingVehiculo ? 'Editar Vehículo' : 'Nuevo Vehículo'}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Placa *
                </label>
                <input
                  type="text"
                  required
                  value={formData.placa}
                  onChange={(e) => setFormData({...formData, placa: e.target.value.toUpperCase()})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase"
                  placeholder="ABC123"
                  maxLength={6}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Vehículo *
                </label>
                <select
                  required
                  value={formData.tipoVehiculo}
                  onChange={(e) => setFormData({...formData, tipoVehiculo: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="BUS">BUS</option>
                  <option value="BUSETA">BUSETA</option>
                  <option value="TAXI">TAXI</option>
                  <option value="METRO">METRO</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Modelo *
                </label>
                <input
                  type="text"
                  required
                  value={formData.modelo}
                  onChange={(e) => setFormData({...formData, modelo: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Mercedes-Benz 2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacidad *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="200"
                  value={formData.capacidad}
                  onChange={(e) => setFormData({...formData, capacidad: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="40"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ID Dispositivo GPS
                </label>
                <input
                  type="text"
                  value={formData.dispositivoGpsId}
                  onChange={(e) => setFormData({...formData, dispositivoGpsId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="GPS-001"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado Operativo *
                </label>
                <select
                  required
                  value={formData.estadoOperativo}
                  onChange={(e) => setFormData({...formData, estadoOperativo: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="OPERATIVO">OPERATIVO</option>
                  <option value="MANTENIMIENTO">MANTENIMIENTO</option>
                  <option value="FUERA_DE_SERVICIO">FUERA DE SERVICIO</option>
                </select>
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
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingVehiculo ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
