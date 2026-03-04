// Componente de prueba para verificar la conexión con Analytics
// Puedes importar esto temporalmente en cualquier página para probar

import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/analytics-service';

export function AnalyticsConnectionTest() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['test-analytics'],
    queryFn: () => analyticsService.getRealtimeKPIs(),
    retry: 2,
  });

  return (
    <div className="fixed bottom-4 right-4 bg-white dark:bg-slate-800 shadow-lg rounded-lg p-4 max-w-md z-50">
      <h3 className="font-bold text-lg mb-2">🔌 Test de Conexión Analytics</h3>
      
      {isLoading && (
        <div className="flex items-center gap-2 text-blue-600">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <span>Conectando al servicio...</span>
        </div>
      )}

      {error && (
        <div className="text-red-600">
          <p className="font-semibold">❌ Error de conexión</p>
          <p className="text-sm mt-1">
            {error instanceof Error ? error.message : 'Error desconocido'}
          </p>
          <p className="text-xs mt-2 text-gray-600">
            Verifica que el servicio esté corriendo en: 
            <br />
            <code className="bg-gray-100 px-1 rounded">
              http://localhost:8001
            </code>
          </p>
        </div>
      )}

      {data && (
        <div className="text-green-600">
          <p className="font-semibold">✅ Conexión exitosa</p>
          <div className="mt-2 text-sm text-gray-700 dark:text-gray-300 space-y-1">
            <p>Pasajeros activos: <strong>{data.active_passengers}</strong></p>
            <p>Vehículos: <strong>{data.active_vehicles}</strong></p>
            <p>Ocupación: <strong>{(data.avg_occupancy * 100).toFixed(1)}%</strong></p>
            <p>Demanda predicha: <strong>{data.predicted_demand.toFixed(0)}</strong></p>
          </div>
        </div>
      )}
    </div>
  );
}
