'use client'

import { useState, useEffect } from 'react'
import { tarjetaService } from '@/services/tarjetaService'
import { usuarioService } from '@/services/usuarioService'
import { CreditCard, Plus, RefreshCw, Search, Edit, Trash2, X } from 'lucide-react'

export default function TarjetasPage() {
  const [tarjetas, setTarjetas] = useState<any[]>([])
  const [usuarios, setUsuarios] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingTarjeta, setEditingTarjeta] = useState<any>(null)
  const [formData, setFormData] = useState({
    numeroTarjeta: '',
    tipoTarjeta: 'ESTANDAR',
    saldo: 0,
    estado: 'ACTIVA',
    usuarioId: null as number | null
  });

  useEffect(() => {
    loadTarjetas()
    loadUsuarios()
  }, [])

  const loadTarjetas = async () => {
    try {
      setLoading(true)
      const data = await tarjetaService.listarTarjetas()
      setTarjetas(data)
    } catch (error) {
      console.error('Error loading tarjetas:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUsuarios = async () => {
    try {
      const data = await usuarioService.listarUsuarios()
      setUsuarios(data)
    } catch (error) {
      console.error('Error loading usuarios:', error)
    }
  }

  const handleOpenModal = (tarjeta?: any) => {
    if (tarjeta) {
      setEditingTarjeta(tarjeta)
      setFormData({
        numeroTarjeta: tarjeta.numeroTarjeta || '',
        tipoTarjeta: tarjeta.tipoTarjeta || 'ESTANDAR',
        saldo: tarjeta.saldo || 0,
        estado: tarjeta.estado || 'ACTIVA',
<<<<<<< HEAD
        usuarioId: tarjeta.usuario?.usuarioId || null
=======
        usuarioId: tarjeta.usuario?.usuarioId?.toString() || ''
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
      })
    } else {
      setEditingTarjeta(null)
      setFormData({
        numeroTarjeta: '',
        tipoTarjeta: 'ESTANDAR',
        saldo: 0,
        estado: 'ACTIVA',
<<<<<<< HEAD
        usuarioId: null
=======
        usuarioId: ''
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
      })
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingTarjeta(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        numeroTarjeta: formData.numeroTarjeta,
        tipoTarjeta: formData.tipoTarjeta,
        saldo: Number(formData.saldo),
        estado: formData.estado,
        usuario: formData.usuarioId ? { usuarioId: Number(formData.usuarioId) } : null
      }

      if (editingTarjeta) {
        await tarjetaService.actualizarTarjeta(editingTarjeta.tarjetaId, payload as any)
        alert('Tarjeta actualizada exitosamente')
      } else {
        await tarjetaService.crearTarjeta(payload as any)
        alert('Tarjeta creada exitosamente')
      }
      
      handleCloseModal()
      loadTarjetas()
    } catch (error: any) {
      console.error('Error:', error)
      alert(`Error al guardar tarjeta: ${error.response?.data?.message || error.message}`)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Está seguro de eliminar esta tarjeta?')) return
    
    try {
      await tarjetaService.eliminarTarjeta(id)
      alert('Tarjeta eliminada exitosamente')
      loadTarjetas()
    } catch (error: any) {
      console.error('Error:', error)
      alert(`Error al eliminar tarjeta: ${error.response?.data?.message || error.message}`)
    }
  }

  const filteredTarjetas = tarjetas.filter((t: any) =>
    t.numeroTarjeta?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.tipoTarjeta?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Tarjetas</h1>
          <p className="text-gray-600 mt-1">Administra las tarjetas del sistema</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nueva Tarjeta
        </button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por numero de tarjeta..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={loadTarjetas}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Actualizar
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">
            Cargando tarjetas...
          </div>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTarjetas.map((tarjeta: any) => (
                <div
                  key={tarjeta.tarjetaId}
                  className="relative bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-shadow"
                >
                  <div className="flex justify-between items-start mb-8">
                    <CreditCard className="w-10 h-10 opacity-80" />
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      tarjeta.estado === 'ACTIVA'
                        ? 'bg-green-500/30 text-white'
                        : 'bg-red-500/30 text-white'
                    }`}>
                      {tarjeta.estado}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm opacity-80">Numero de Tarjeta</p>
                      <p className="text-xl font-mono tracking-wider">
                        {tarjeta.numeroTarjeta || '.... .... .... ....'}
                      </p>
                    </div>

                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-sm opacity-80">Saldo</p>
                        <p className="text-2xl font-bold">
                          ${tarjeta.saldo?.toLocaleString() || '0'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm opacity-80">Tipo</p>
                        <p className="text-sm font-medium">
                          {tarjeta.tipoTarjeta || 'ESTANDAR'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="absolute top-4 right-4 flex gap-2">
                    <button 
                      onClick={() => handleOpenModal(tarjeta)}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => handleDelete(tarjeta.tarjetaId)}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredTarjetas.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                <CreditCard className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>No se encontraron tarjetas</p>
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
                {editingTarjeta ? 'Editar Tarjeta' : 'Nueva Tarjeta'}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Número de Tarjeta *
                </label>
                <input
                  type="text"
                  required
                  value={formData.numeroTarjeta}
                  onChange={(e) => setFormData({...formData, numeroTarjeta: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent font-mono"
                  placeholder="1234567890123456"
                  maxLength={16}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Tarjeta *
                </label>
                <select
                  required
                  value={formData.tipoTarjeta}
                  onChange={(e) => setFormData({...formData, tipoTarjeta: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="ESTANDAR">ESTÁNDAR</option>
                  <option value="ESTUDIANTE">ESTUDIANTE</option>
                  <option value="TERCERA_EDAD">TERCERA EDAD</option>
                  <option value="DISCAPACITADO">DISCAPACITADO</option>
                  <option value="CORPORATIVA">CORPORATIVA</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Saldo Inicial *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.saldo}
                  onChange={(e) => setFormData({...formData, saldo: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="10000.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado *
                </label>
                <select
                  required
                  value={formData.estado}
                  onChange={(e) => setFormData({...formData, estado: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="ACTIVA">ACTIVA</option>
                  <option value="BLOQUEADA">BLOQUEADA</option>
                  <option value="INACTIVA">INACTIVA</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Usuario (Opcional)
                </label>
                <select
<<<<<<< HEAD
                  value={formData.usuarioId ?? ''}
                  onChange={(e) => setFormData({...formData, usuarioId: e.target.value ? parseInt(e.target.value) : null})}
=======
                  value={formData.usuarioId}
                  onChange={(e) => setFormData({...formData, usuarioId: e.target.value})}
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Sin asignar</option>
                  {usuarios.map((usuario: any) => (
                    <option key={usuario.usuarioId} value={usuario.usuarioId}>
                      {usuario.nombreCompleto} ({usuario.email})
                    </option>
                  ))}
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
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  {editingTarjeta ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
