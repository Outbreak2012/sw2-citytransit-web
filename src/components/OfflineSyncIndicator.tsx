'use client';

/**
 * Componente de indicador de estado offline/online
 * Muestra el estado de sincronización y permite acciones manuales
 */

import React, { useState, useEffect } from 'react';
import { useOfflineSync, OfflineTransaction } from '@/services/offlineSync';
import { Wifi, WifiOff, RefreshCw, AlertCircle, CheckCircle, Clock, X } from 'lucide-react';

interface OfflineSyncIndicatorProps {
  showDetails?: boolean;
  position?: 'top-right' | 'bottom-right' | 'bottom-left';
  className?: string;
}

export function OfflineSyncIndicator({
  showDetails = true,
  position = 'bottom-right',
  className = '',
}: OfflineSyncIndicatorProps) {
  const {
    status,
    isReady,
    isOnline,
    hasPending,
    isSyncing,
    syncNow,
    getPending,
    getFailed,
    retryFailed,
    removeTx,
  } = useOfflineSync();

  const [isExpanded, setIsExpanded] = useState(false);
  const [pendingTx, setPendingTx] = useState<OfflineTransaction[]>([]);
  const [failedTx, setFailedTx] = useState<OfflineTransaction[]>([]);

  // Cargar transacciones cuando se expande
  useEffect(() => {
    if (isExpanded && isReady) {
      Promise.all([getPending(), getFailed()]).then(([pending, failed]) => {
        setPendingTx(pending);
        setFailedTx(failed);
      });
    }
  }, [isExpanded, isReady, status, getPending, getFailed]);

  if (!isReady) return null;

  const positionClasses = {
    'top-right': 'top-4 right-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
  };

  const totalPending = status.pendingCount + status.failedCount;
  const hasIssues = status.failedCount > 0;

  // Mostrar solo si hay algo relevante o está offline
  if (isOnline && !hasPending && !hasIssues && !isExpanded) {
    return null;
  }

  return (
    <div className={`fixed ${positionClasses[position]} z-50 ${className}`}>
      {/* Badge principal */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`
          flex items-center gap-2 px-4 py-2 rounded-full shadow-lg transition-all
          ${isOnline 
            ? hasIssues 
              ? 'bg-yellow-500 text-white' 
              : hasPending 
                ? 'bg-blue-500 text-white' 
                : 'bg-green-500 text-white'
            : 'bg-red-500 text-white'
          }
          hover:scale-105 active:scale-95
        `}
      >
        {isOnline ? (
          isSyncing ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : hasIssues ? (
            <AlertCircle className="w-4 h-4" />
          ) : hasPending ? (
            <Clock className="w-4 h-4" />
          ) : (
            <Wifi className="w-4 h-4" />
          )
        ) : (
          <WifiOff className="w-4 h-4" />
        )}

        <span className="text-sm font-medium">
          {isOnline 
            ? isSyncing 
              ? 'Sincronizando...' 
              : hasIssues 
                ? `${status.failedCount} fallidas` 
                : hasPending 
                  ? `${totalPending} pendientes` 
                  : 'En línea'
            : 'Sin conexión'
          }
        </span>

        {totalPending > 0 && (
          <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
            {totalPending}
          </span>
        )}
      </button>

      {/* Panel expandido */}
      {isExpanded && showDetails && (
        <div className="absolute bottom-full mb-2 right-0 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border dark:border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-3 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
              Estado de Sincronización
            </h3>
            <button
              onClick={() => setIsExpanded(false)}
              className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Contenido */}
          <div className="p-3 space-y-3 max-h-80 overflow-y-auto">
            {/* Estado de conexión */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">Conexión</span>
              <span className={`flex items-center gap-1 text-sm font-medium ${isOnline ? 'text-green-600' : 'text-red-600'}`}>
                {isOnline ? <CheckCircle className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                {isOnline ? 'En línea' : 'Sin conexión'}
              </span>
            </div>

            {/* Última sincronización */}
            {status.lastSyncAt && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">Última sync</span>
                <span className="text-sm text-gray-900 dark:text-white">
                  {new Date(status.lastSyncAt).toLocaleTimeString()}
                </span>
              </div>
            )}

            {/* Botón sincronizar */}
            {hasPending && isOnline && (
              <button
                onClick={syncNow}
                disabled={isSyncing}
                className="w-full flex items-center justify-center gap-2 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded-lg transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Sincronizando...' : 'Sincronizar ahora'}
              </button>
            )}

            {/* Transacciones pendientes */}
            {pendingTx.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">
                  Pendientes ({pendingTx.length})
                </h4>
                <div className="space-y-2">
                  {pendingTx.slice(0, 3).map((tx) => (
                    <TransactionItem key={tx.id} tx={tx} onRemove={removeTx} />
                  ))}
                  {pendingTx.length > 3 && (
                    <p className="text-xs text-gray-500 text-center">
                      +{pendingTx.length - 3} más
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Transacciones fallidas */}
            {failedTx.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-red-500 uppercase mb-2">
                  Fallidas ({failedTx.length})
                </h4>
                <div className="space-y-2">
                  {failedTx.slice(0, 3).map((tx) => (
                    <TransactionItem 
                      key={tx.id} 
                      tx={tx} 
                      onRetry={retryFailed} 
                      onRemove={removeTx}
                      showError 
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Sin pendientes */}
            {pendingTx.length === 0 && failedTx.length === 0 && (
              <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                <p className="text-sm">Todo sincronizado</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Componente de item de transacción
function TransactionItem({
  tx,
  onRetry,
  onRemove,
  showError = false,
}: {
  tx: OfflineTransaction;
  onRetry?: (id: string) => void;
  onRemove: (id: string) => void;
  showError?: boolean;
}) {
  const typeLabels = {
    PAYMENT: '💳 Pago',
    RECHARGE: '💰 Recarga',
    TRANSFER: '🔄 Transferencia',
  };

  const formatAmount = (amount: number) => `Bs. ${amount.toFixed(2)}`;

  return (
    <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {typeLabels[tx.type]}
          </span>
          <span className="text-sm text-gray-600 dark:text-gray-300">
            {formatAmount(tx.amount)}
          </span>
        </div>
        {showError && tx.lastError && (
          <p className="text-xs text-red-500 truncate">{tx.lastError}</p>
        )}
        <p className="text-xs text-gray-500">
          {new Date(tx.createdAt).toLocaleString()}
        </p>
      </div>
      
      <div className="flex items-center gap-1">
        {onRetry && tx.status === 'failed' && (
          <button
            onClick={() => onRetry(tx.id)}
            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
            title="Reintentar"
          >
            <RefreshCw className="w-4 h-4 text-blue-500" />
          </button>
        )}
        <button
          onClick={() => onRemove(tx.id)}
          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
          title="Eliminar"
        >
          <X className="w-4 h-4 text-red-500" />
        </button>
      </div>
    </div>
  );
}

export default OfflineSyncIndicator;
