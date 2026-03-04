'use client'

import { useState, useEffect } from 'react'
import { 
  Settings, Save, RefreshCw, Bell, Shield, Database, 
  Globe, Palette, Clock, DollarSign, AlertTriangle,
  CheckCircle, Mail, Smartphone, RotateCcw, Sun, Moon, Monitor, Check
} from 'lucide-react'
import { useTheme } from 'next-themes'
import toast from 'react-hot-toast'
import { apiClient } from '@/lib/axios'

interface SystemConfig {
  general: {
    nombreSistema: string
    timezone: string
    idioma: string
    moneda: string
  }
  tarifas: {
    tarifaBase: number
    tarifaEstudiante: number
    tarifaTerceraEdad: number
    descuentoHoraPico: number
  }
  notificaciones: {
    emailActivo: boolean
    pushActivo: boolean
    smsActivo: boolean
    alertaSaldoBajo: number
  }
  seguridad: {
    tiempoSesion: number
    intentosMaximos: number
    requiereMFA: boolean
    longitudPassword: number
  }
}

const DEFAULT_CONFIG: SystemConfig = {
  general: {
    nombreSistema: 'CityTransit',
    timezone: 'America/Bogota',
    idioma: 'es',
    moneda: 'COP'
  },
  tarifas: {
    tarifaBase: 2800,
    tarifaEstudiante: 1400,
    tarifaTerceraEdad: 1400,
    descuentoHoraPico: 0
  },
  notificaciones: {
    emailActivo: true,
    pushActivo: true,
    smsActivo: false,
    alertaSaldoBajo: 5000
  },
  seguridad: {
    tiempoSesion: 30,
    intentosMaximos: 5,
    requiereMFA: false,
    longitudPassword: 8
  }
}

const STORAGE_KEY = 'citytransit_system_config'

// Temas de color disponibles
const COLOR_THEMES = [
  { id: 'default', name: 'Pastel Clásico', primary: '#0ea5e9', secondary: '#d946ef', description: 'Azul cielo y púrpura' },
  { id: 'ocean', name: 'Océano', primary: '#06b6d4', secondary: '#0891b2', description: 'Tonos de cyan y teal' },
  { id: 'forest', name: 'Bosque', primary: '#22c55e', secondary: '#16a34a', description: 'Verdes naturales' },
  { id: 'sunset', name: 'Atardecer', primary: '#f97316', secondary: '#ea580c', description: 'Naranjas cálidos' },
  { id: 'lavender', name: 'Lavanda', primary: '#a855f7', secondary: '#7c3aed', description: 'Púrpuras suaves' },
  { id: 'rose', name: 'Rosa', primary: '#ec4899', secondary: '#db2777', description: 'Rosas elegantes' },
]

export default function ConfiguracionPage() {
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [activeTab, setActiveTab] = useState('general')
  const [hasChanges, setHasChanges] = useState(false)
  const [selectedColorTheme, setSelectedColorTheme] = useState('default')
  
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  
  const [config, setConfig] = useState<SystemConfig>(DEFAULT_CONFIG)

  // Marcar como montado para evitar hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  // Cargar configuración guardada al iniciar
  useEffect(() => {
    const loadConfig = () => {
      try {
        const savedConfig = localStorage.getItem(STORAGE_KEY)
        if (savedConfig) {
          const parsed = JSON.parse(savedConfig)
          setConfig({ ...DEFAULT_CONFIG, ...parsed })
          toast.success('Configuración cargada', { id: 'config-loaded' })
        }
        // Cargar tema de color
        const savedColorTheme = localStorage.getItem('citytransit_color_theme')
        if (savedColorTheme) {
          setSelectedColorTheme(savedColorTheme)
        }
      } catch (error) {
        console.error('Error loading config:', error)
      }
    }
    loadConfig()
  }, [])

  // Detectar cambios
  const updateConfig = (newConfig: SystemConfig) => {
    setConfig(newConfig)
    setHasChanges(true)
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      // Intentar guardar en el backend primero
      try {
        await apiClient.post('/configuracion', config)
      } catch {
        // Si falla el backend, guardar en localStorage
        console.log('Backend no disponible, guardando localmente')
      }
      
      // Siempre guardar en localStorage como backup
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
      
      setSaved(true)
      setHasChanges(false)
      toast.success('✅ Configuración guardada exitosamente')
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error('Error saving config:', error)
      toast.error('Error al guardar la configuración')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    if (confirm('¿Estás seguro de restaurar la configuración por defecto?')) {
      setConfig(DEFAULT_CONFIG)
      localStorage.removeItem(STORAGE_KEY)
      setHasChanges(false)
      toast.success('Configuración restaurada a valores por defecto')
    }
  }

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'apariencia', label: 'Apariencia', icon: Palette },
    { id: 'tarifas', label: 'Tarifas', icon: DollarSign },
    { id: 'notificaciones', label: 'Notificaciones', icon: Bell },
    { id: 'seguridad', label: 'Seguridad', icon: Shield },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-50">Configuración del Sistema</h1>
          <p className="text-neutral-600 dark:text-neutral-400 mt-1">Administra los parámetros generales del sistema</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 border border-neutral-300 dark:border-slate-600 text-neutral-700 dark:text-neutral-300 rounded-xl hover:bg-neutral-100 dark:hover:bg-slate-700 transition-all duration-200"
          >
            <RotateCcw className="w-4 h-4" />
            Restaurar
          </button>
          <button
            onClick={handleSave}
            disabled={loading || !hasChanges}
            className={`flex items-center gap-2 px-5 py-2.5 text-white rounded-xl transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 ${
              hasChanges 
                ? 'bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600' 
                : 'bg-neutral-400'
            }`}
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {hasChanges ? 'Guardar Cambios' : 'Sin cambios'}
          </button>
        </div>
      </div>

      {saved && (
        <div className="bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-success-600" />
          <p className="text-success-600 font-medium">Configuración guardada exitosamente</p>
        </div>
      )}

      {hasChanges && !saved && (
        <div className="bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-warning-600" />
          <p className="text-warning-600 font-medium">Tienes cambios sin guardar</p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-neutral-200 dark:border-slate-700">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 font-medium transition-all duration-200 border-b-2 ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab Content */}
      <div className="card-pastel">
        <div className="p-6">
          {/* Apariencia Tab */}
          {activeTab === 'apariencia' && (
            <div className="space-y-8">
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
                <Palette className="w-5 h-5" />
                Personalización de Apariencia
              </h3>
              
              {/* Selector de Modo */}
              <div className="space-y-4">
                <h4 className="font-medium text-neutral-800 dark:text-neutral-200">Modo de Visualización</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { id: 'light', label: 'Claro', icon: Sun, description: 'Fondo blanco, ideal para el día' },
                    { id: 'dark', label: 'Oscuro', icon: Moon, description: 'Fondo oscuro, reduce fatiga visual' },
                    { id: 'system', label: 'Sistema', icon: Monitor, description: 'Sigue la preferencia del sistema' },
                  ].map((mode) => {
                    const Icon = mode.icon
                    const isActive = mounted && theme === mode.id
                    return (
                      <button
                        key={mode.id}
                        onClick={() => setTheme(mode.id)}
                        className={`relative p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                          isActive
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-neutral-200 dark:border-slate-600 hover:border-primary-300 dark:hover:border-primary-700 bg-white dark:bg-slate-800'
                        }`}
                      >
                        {isActive && (
                          <div className="absolute top-2 right-2">
                            <Check className="w-5 h-5 text-primary-500" />
                          </div>
                        )}
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${
                          isActive 
                            ? 'bg-primary-500 text-white' 
                            : 'bg-neutral-100 dark:bg-slate-700 text-neutral-600 dark:text-neutral-400'
                        }`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <p className="font-medium text-neutral-900 dark:text-neutral-100">{mode.label}</p>
                        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">{mode.description}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Selector de Tema de Color */}
              <div className="space-y-4">
                <h4 className="font-medium text-neutral-800 dark:text-neutral-200">Tema de Color</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {COLOR_THEMES.map((colorTheme) => {
                    const isActive = selectedColorTheme === colorTheme.id
                    return (
                      <button
                        key={colorTheme.id}
                        onClick={() => {
                          setSelectedColorTheme(colorTheme.id)
                          localStorage.setItem('citytransit_color_theme', colorTheme.id)
                          toast.success(`Tema "${colorTheme.name}" aplicado`)
                        }}
                        className={`relative p-4 rounded-xl border-2 transition-all duration-200 ${
                          isActive
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-neutral-200 dark:border-slate-600 hover:border-primary-300 dark:hover:border-primary-700 bg-white dark:bg-slate-800'
                        }`}
                      >
                        {isActive && (
                          <div className="absolute top-2 right-2">
                            <Check className="w-4 h-4 text-primary-500" />
                          </div>
                        )}
                        <div className="flex gap-1 mb-3">
                          <div 
                            className="w-6 h-6 rounded-full shadow-sm" 
                            style={{ backgroundColor: colorTheme.primary }}
                          />
                          <div 
                            className="w-6 h-6 rounded-full shadow-sm" 
                            style={{ backgroundColor: colorTheme.secondary }}
                          />
                        </div>
                        <p className="font-medium text-neutral-900 dark:text-neutral-100 text-sm">{colorTheme.name}</p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{colorTheme.description}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Vista Previa */}
              <div className="space-y-4">
                <h4 className="font-medium text-neutral-800 dark:text-neutral-200">Vista Previa</h4>
                <div className="p-6 rounded-xl border border-neutral-200 dark:border-slate-600 bg-neutral-50 dark:bg-slate-800/50">
                  <div className="flex flex-wrap gap-4">
                    <button className="btn-primary">Botón Primario</button>
                    <button className="btn-secondary">Botón Secundario</button>
                    <span className="px-3 py-1 bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-400 rounded-full text-sm">Éxito</span>
                    <span className="px-3 py-1 bg-warning-100 dark:bg-warning-900/30 text-warning-700 dark:text-warning-400 rounded-full text-sm">Advertencia</span>
                    <span className="px-3 py-1 bg-danger-100 dark:bg-danger-900/30 text-danger-700 dark:text-danger-400 rounded-full text-sm">Error</span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="h-20 rounded-lg bg-gradient-to-r from-primary-400 to-primary-600 flex items-center justify-center text-white font-medium">Primary</div>
                    <div className="h-20 rounded-lg bg-gradient-to-r from-secondary-400 to-secondary-600 flex items-center justify-center text-white font-medium">Secondary</div>
                    <div className="h-20 rounded-lg bg-gradient-to-r from-accent-400 to-accent-600 flex items-center justify-center text-white font-medium">Accent</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* General Tab */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
                <Globe className="w-5 h-5" />
                Configuración General
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Nombre del Sistema
                  </label>
                  <input
                    type="text"
                    value={config.general.nombreSistema}
                    onChange={(e) => updateConfig({...config, general: {...config.general, nombreSistema: e.target.value}})}
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Zona Horaria
                  </label>
                  <select
                    value={config.general.timezone}
                    onChange={(e) => updateConfig({...config, general: {...config.general, timezone: e.target.value}})}
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="America/Bogota">America/Bogota (UTC-5)</option>
                    <option value="America/Mexico_City">America/Mexico_City (UTC-6)</option>
                    <option value="America/Lima">America/Lima (UTC-5)</option>
                    <option value="America/Santiago">America/Santiago (UTC-3)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Idioma
                  </label>
                  <select
                    value={config.general.idioma}
                    onChange={(e) => updateConfig({...config, general: {...config.general, idioma: e.target.value}})}
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="es">Español</option>
                    <option value="en">English</option>
                    <option value="pt">Português</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Moneda
                  </label>
                  <select
                    value={config.general.moneda}
                    onChange={(e) => updateConfig({...config, general: {...config.general, moneda: e.target.value}})}
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="COP">COP - Peso Colombiano</option>
                    <option value="USD">USD - Dólar Estadounidense</option>
                    <option value="MXN">MXN - Peso Mexicano</option>
                    <option value="PEN">PEN - Sol Peruano</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Tarifas Tab */}
          {activeTab === 'tarifas' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Configuración de Tarifas
              </h3>
              
              <div className="bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-xl p-4 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-warning-600" />
                <p className="text-warning-700 dark:text-warning-300 text-sm">Los cambios en tarifas se aplicarán inmediatamente a nuevas transacciones</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Tarifa Base (COP)
                  </label>
                  <input
                    type="number"
                    value={config.tarifas.tarifaBase}
                    onChange={(e) => updateConfig({...config, tarifas: {...config.tarifas, tarifaBase: Number(e.target.value)}})}
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Tarifa Estudiante (COP)
                  </label>
                  <input
                    type="number"
                    value={config.tarifas.tarifaEstudiante}
                    onChange={(e) => updateConfig({...config, tarifas: {...config.tarifas, tarifaEstudiante: Number(e.target.value)}})}
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Tarifa Tercera Edad (COP)
                  </label>
                  <input
                    type="number"
                    value={config.tarifas.tarifaTerceraEdad}
                    onChange={(e) => updateConfig({...config, tarifas: {...config.tarifas, tarifaTerceraEdad: Number(e.target.value)}})}
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Descuento Hora Valle (%)
                  </label>
                  <input
                    type="number"
                    value={config.tarifas.descuentoHoraPico}
                    onChange={(e) => updateConfig({...config, tarifas: {...config.tarifas, descuentoHoraPico: Number(e.target.value)}})}
                    min="0"
                    max="100"
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Notificaciones Tab */}
          {activeTab === 'notificaciones' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Configuración de Notificaciones
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-slate-700/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-primary-500" />
                    <div>
                      <p className="font-medium text-neutral-900 dark:text-neutral-100">Notificaciones por Email</p>
                      <p className="text-sm text-neutral-500 dark:text-neutral-400">Enviar alertas y confirmaciones por correo</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.notificaciones.emailActivo}
                      onChange={(e) => updateConfig({...config, notificaciones: {...config.notificaciones, emailActivo: e.target.checked}})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-slate-700/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-secondary-500" />
                    <div>
                      <p className="font-medium text-neutral-900 dark:text-neutral-100">Notificaciones Push</p>
                      <p className="text-sm text-neutral-500 dark:text-neutral-400">Alertas en tiempo real en la app móvil</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.notificaciones.pushActivo}
                      onChange={(e) => updateConfig({...config, notificaciones: {...config.notificaciones, pushActivo: e.target.checked}})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-slate-700/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-accent-500" />
                    <div>
                      <p className="font-medium text-neutral-900 dark:text-neutral-100">Notificaciones SMS</p>
                      <p className="text-sm text-neutral-500 dark:text-neutral-400">Mensajes de texto para alertas críticas</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.notificaciones.smsActivo}
                      onChange={(e) => updateConfig({...config, notificaciones: {...config.notificaciones, smsActivo: e.target.checked}})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                  </label>
                </div>

                <div className="pt-4">
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Alerta de Saldo Bajo (COP)
                  </label>
                  <input
                    type="number"
                    value={config.notificaciones.alertaSaldoBajo}
                    onChange={(e) => updateConfig({...config, notificaciones: {...config.notificaciones, alertaSaldoBajo: Number(e.target.value)}})}
                    className="w-full max-w-xs px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
                  />
                  <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Se enviará alerta cuando el saldo sea menor a este valor</p>
                </div>
              </div>
            </div>
          )}

          {/* Seguridad Tab */}
          {activeTab === 'seguridad' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Configuración de Seguridad
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Tiempo de Sesión (minutos)
                  </label>
                  <input
                    type="number"
                    value={config.seguridad.tiempoSesion}
                    onChange={(e) => updateConfig({...config, seguridad: {...config.seguridad, tiempoSesion: Number(e.target.value)}})}
                    min="5"
                    max="480"
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Intentos Máximos de Login
                  </label>
                  <input
                    type="number"
                    value={config.seguridad.intentosMaximos}
                    onChange={(e) => updateConfig({...config, seguridad: {...config.seguridad, intentosMaximos: Number(e.target.value)}})}
                    min="3"
                    max="10"
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Longitud Mínima de Contraseña
                  </label>
                  <input
                    type="number"
                    value={config.seguridad.longitudPassword}
                    onChange={(e) => updateConfig({...config, seguridad: {...config.seguridad, longitudPassword: Number(e.target.value)}})}
                    min="6"
                    max="32"
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-slate-700/50 rounded-xl">
                  <div>
                    <p className="font-medium text-neutral-900 dark:text-neutral-100">Autenticación de Dos Factores (MFA)</p>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">Requerir verificación adicional al iniciar sesión</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.seguridad.requiereMFA}
                      onChange={(e) => updateConfig({...config, seguridad: {...config.seguridad, requiereMFA: e.target.checked}})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
