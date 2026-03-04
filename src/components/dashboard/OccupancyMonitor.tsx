'use client';

import { useEffect, useState } from 'react';
import { mlService, type OccupancyResult } from '@/services/ml-service';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Bus, Users, AlertTriangle, Camera, TrendingUp } from 'lucide-react';

const OCCUPANCY_COLORS = {
  VACIO: '#22c55e',
  BAJO: '#84cc16',
  MEDIO: '#eab308',
  ALTO: '#f97316',
  LLENO: '#ef4444',
  SOBRECARGADO: '#991b1b',
};

export default function OccupancyMonitor() {
  const [vehicles, setVehicles] = useState<(OccupancyResult & { vehiculoPlaca: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<number | null>(null);

  useEffect(() => {
    loadVehicles();
    const interval = setInterval(loadVehicles, 10 * 1000); // Cada 10 segundos
    return () => clearInterval(interval);
  }, []);

  const loadVehicles = async () => {
    try {
      setLoading(true);
      // Simular 6 vehículos
      const vehicleIds = [1, 2, 3, 4, 5, 6];
      const placas = ['ABC-123', 'DEF-456', 'GHI-789', 'JKL-012', 'MNO-345', 'PQR-678'];
      
      const results = await Promise.all(
        vehicleIds.map(async (id, index) => {
          const result = await mlService.analyzeOccupancy(id);
          return {
            ...result,
            vehiculoPlaca: placas[index],
          };
        })
      );
      
      setVehicles(results);
    } catch (err) {
      console.error('Error loading occupancy:', err);
    } finally {
      setLoading(false);
    }
  };

  const chartData = vehicles.map((v) => ({
    placa: v.vehiculoPlaca,
    ocupacion: Math.round(v.porcentajeOcupacion * 100),
    pasajeros: v.personasDetectadas,
    nivel: v.nivelOcupacion,
  }));

  const getOccupancyColor = (nivel: string) => {
    return OCCUPANCY_COLORS[nivel as keyof typeof OCCUPANCY_COLORS] || '#6b7280';
  };

  const overloadedVehicles = vehicles.filter(v => v.nivelOcupacion === 'SOBRECARGADO');
  const fullVehicles = vehicles.filter(v => v.nivelOcupacion === 'LLENO');
  const avgOccupancy = vehicles.length > 0
    ? vehicles.reduce((acc, v) => acc + v.porcentajeOcupacion, 0) / vehicles.length
    : 0;
  const needAdditional = vehicles.filter(v => v.requiereVehiculoAdicional).length;

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
        <div className="h-96 bg-gray-200 rounded"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header y KPIs */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Camera className="w-6 h-6 text-indigo-600" />
            Monitor de Ocupación (Computer Vision)
          </h2>
          <button
            onClick={loadVehicles}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            Actualizar
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Bus className="w-5 h-5 text-indigo-600" />
              <span className="text-sm text-gray-600">Vehículos</span>
            </div>
            <div className="text-3xl font-bold text-indigo-600">{vehicles.length}</div>
            <div className="text-xs text-gray-500 mt-1">En monitoreo</div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-600">Ocupación Promedio</span>
            </div>
            <div className="text-3xl font-bold text-blue-600">
              {Math.round(avgOccupancy * 100)}%
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span className="text-sm text-gray-600">Sobrecargados</span>
            </div>
            <div className="text-3xl font-bold text-red-600">{overloadedVehicles.length}</div>
            <div className="text-xs text-gray-500 mt-1">{fullVehicles.length} llenos</div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              <span className="text-sm text-gray-600">Requieren Apoyo</span>
            </div>
            <div className="text-3xl font-bold text-orange-600">{needAdditional}</div>
            <div className="text-xs text-gray-500 mt-1">Vehículos adicionales</div>
          </div>
        </div>

        {/* Alertas */}
        {overloadedVehicles.length > 0 && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-800">⚠️ Alerta de Sobrecarga</h3>
                <p className="text-red-700 text-sm mt-1">
                  {overloadedVehicles.length} vehículo(s) sobrecargado(s). Se recomienda enviar refuerzos.
                </p>
                <div className="flex gap-2 mt-2">
                  {overloadedVehicles.map((v, i) => (
                    <span key={i} className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                      {v.vehiculoPlaca}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Gráfico de barras */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Ocupación por Vehículo</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="placa" />
              <YAxis label={{ value: 'Ocupación %', angle: -90, position: 'insideLeft' }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                        <p className="font-bold text-gray-800">{data.placa}</p>
                        <p className="text-sm text-gray-600">
                          Pasajeros: <strong>{data.pasajeros}</strong>
                        </p>
                        <p className="text-sm text-gray-600">
                          Ocupación: <strong>{data.ocupacion}%</strong>
                        </p>
                        <p className="text-sm font-medium mt-1" style={{ color: getOccupancyColor(data.nivel) }}>
                          {data.nivel}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="ocupacion" radius={[8, 8, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getOccupancyColor(entry.nivel)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid de vehículos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vehicles.map((vehicle) => (
          <div
            key={vehicle.vehiculoId}
            className={`bg-white rounded-lg shadow-lg p-5 cursor-pointer transition hover:shadow-xl ${
              selectedVehicle === vehicle.vehiculoId ? 'ring-2 ring-indigo-500' : ''
            }`}
            onClick={() => setSelectedVehicle(vehicle.vehiculoId)}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bus className="w-6 h-6 text-gray-600" />
                <span className="font-bold text-lg">{vehicle.vehiculoPlaca}</span>
              </div>
              <span
                className="px-3 py-1 rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: getOccupancyColor(vehicle.nivelOcupacion) }}
              >
                {vehicle.nivelOcupacion}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Pasajeros</span>
                <span className="font-bold text-gray-800">
                  {vehicle.personasDetectadas} / {vehicle.capacidadMaxima}
                </span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(vehicle.porcentajeOcupacion * 100, 100)}%`,
                    backgroundColor: getOccupancyColor(vehicle.nivelOcupacion),
                  }}
                />
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Ocupación</span>
                <span className="font-bold" style={{ color: getOccupancyColor(vehicle.nivelOcupacion) }}>
                  {Math.round(vehicle.porcentajeOcupacion * 100)}%
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Confianza</span>
                <span className="font-medium text-gray-700">
<<<<<<< HEAD
                  {Math.round((vehicle.confianzaDeteccion ?? vehicle.confianza ?? 0.85) * 100)}%
=======
                  {Math.round(vehicle.confianzaDeteccion * 100)}%
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
                </span>
              </div>

              {vehicle.alertaSeguridad && (
                <div className="mt-3 p-2 bg-yellow-50 border-l-2 border-yellow-500 rounded text-xs">
                  <div className="flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-yellow-600" />
                    <span className="text-yellow-800 font-medium">{vehicle.alertaSeguridad}</span>
                  </div>
                </div>
              )}

              {vehicle.requiereVehiculoAdicional && (
                <div className="mt-2 p-2 bg-orange-50 border border-orange-300 rounded text-xs text-center">
                  <span className="text-orange-800 font-semibold">
                    🚨 Requiere vehículo adicional
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Información técnica */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Información del Sistema</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-indigo-50 rounded-lg p-4">
            <h4 className="font-semibold text-indigo-900 mb-2">Modelo</h4>
            <p className="text-indigo-700 text-sm">CNN (Simulado YOLO-style)</p>
            <p className="text-indigo-600 text-xs mt-1">Person Detection</p>
          </div>
          <div className="bg-indigo-50 rounded-lg p-4">
            <h4 className="font-semibold text-indigo-900 mb-2">Precisión</h4>
            <p className="text-indigo-700 text-sm">
<<<<<<< HEAD
              {Math.round((vehicles.reduce((acc, v) => acc + (v.confianzaDeteccion ?? v.confianza ?? 0.85), 0) / vehicles.length) * 100)}%
=======
              {Math.round((vehicles.reduce((acc, v) => acc + v.confianzaDeteccion, 0) / vehicles.length) * 100)}%
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
            </p>
            <p className="text-indigo-600 text-xs mt-1">Confianza promedio</p>
          </div>
          <div className="bg-indigo-50 rounded-lg p-4">
            <h4 className="font-semibold text-indigo-900 mb-2">Actualización</h4>
            <p className="text-indigo-700 text-sm">Cada 10 segundos</p>
            <p className="text-indigo-600 text-xs mt-1">Tiempo real</p>
          </div>
        </div>
      </div>
    </div>
  );
}
