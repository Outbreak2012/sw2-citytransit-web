/**
 * Servicio de Sincronización Offline para Transacciones
 * ======================================================
 * 
 * Permite realizar transacciones (pagos, recargas) sin conexión
 * y sincronizarlas automáticamente cuando se recupera la conectividad.
 * 
 * Características:
 * - Cola de transacciones en IndexedDB
 * - Sincronización automática al recuperar conexión
 * - Reintentos con backoff exponencial
 * - Resolución de conflictos
 * - Notificaciones de estado
 */

import { openDB, DBSchema, IDBPDatabase } from 'idb';

// === Tipos ===

export interface OfflineTransaction {
  id: string;
  type: 'PAYMENT' | 'RECHARGE' | 'TRANSFER';
  tarjetaId: number;
  amount: number;
  rutaId?: number;
  vehiculoId?: number;
  description?: string;
  createdAt: string;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  retryCount: number;
  lastError?: string;
  syncedAt?: string;
  serverTransactionId?: number;
  metadata?: Record<string, unknown>;
}

export interface SyncStatus {
  isOnline: boolean;
  pendingCount: number;
  syncingCount: number;
  failedCount: number;
  lastSyncAt: string | null;
  isSyncing: boolean;
}

export interface SyncResult {
  success: boolean;
  synced: number;
  failed: number;
  errors: Array<{ id: string; error: string }>;
}

// === IndexedDB Schema ===

interface OfflineDBSchema extends DBSchema {
  transactions: {
    key: string;
    value: OfflineTransaction;
    indexes: {
      'by-status': string;
      'by-created': string;
    };
  };
  syncLog: {
    key: string;
    value: {
      id: string;
      action: string;
      timestamp: string;
      details: string;
    };
  };
  settings: {
    key: string;
    value: {
      key: string;
      value: unknown;
    };
  };
}

// === Constantes ===

const DB_NAME = 'citytransit-offline';
const DB_VERSION = 1;
const MAX_RETRIES = 5;
const INITIAL_RETRY_DELAY = 1000; // 1 segundo
const MAX_QUEUE_SIZE = 1000;

// === Servicio Principal ===

class OfflineSyncService {
  private db: IDBPDatabase<OfflineDBSchema> | null = null;
  private isInitialized = false;
  private syncInProgress = false;
  private listeners: Set<(status: SyncStatus) => void> = new Set();
  private retryTimeouts: Map<string, NodeJS.Timeout> = new Map();

  constructor() {
    // Escuchar cambios de conectividad
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleOnline());
      window.addEventListener('offline', () => this.handleOffline());
    }
  }

  /**
   * Inicializar la base de datos IndexedDB
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      this.db = await openDB<OfflineDBSchema>(DB_NAME, DB_VERSION, {
        upgrade(db: IDBPDatabase<OfflineDBSchema>) {
          // Store de transacciones
          if (!db.objectStoreNames.contains('transactions')) {
            const txStore = db.createObjectStore('transactions', { keyPath: 'id' });
            txStore.createIndex('by-status', 'status');
            txStore.createIndex('by-created', 'createdAt');
          }

          // Store de logs
          if (!db.objectStoreNames.contains('syncLog')) {
            db.createObjectStore('syncLog', { keyPath: 'id' });
          }

          // Store de configuración
          if (!db.objectStoreNames.contains('settings')) {
            db.createObjectStore('settings', { keyPath: 'key' });
          }
        },
      });

      this.isInitialized = true;
      this.log('Servicio de sincronización offline inicializado');

      // Intentar sincronizar transacciones pendientes
      if (navigator.onLine) {
        this.syncPendingTransactions();
      }
    } catch (error) {
      console.error('Error inicializando IndexedDB:', error);
      throw error;
    }
  }

  /**
   * Agregar una transacción a la cola offline
   */
  async queueTransaction(
    type: OfflineTransaction['type'],
    tarjetaId: number,
    amount: number,
    options?: {
      rutaId?: number;
      vehiculoId?: number;
      description?: string;
      metadata?: Record<string, unknown>;
    }
  ): Promise<string> {
    await this.ensureInitialized();

    // Verificar límite de cola
    const pendingCount = await this.getPendingCount();
    if (pendingCount >= MAX_QUEUE_SIZE) {
      throw new Error('Cola de transacciones llena. Por favor sincroniza primero.');
    }

    const transaction: OfflineTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      tarjetaId,
      amount,
      rutaId: options?.rutaId,
      vehiculoId: options?.vehiculoId,
      description: options?.description,
      createdAt: new Date().toISOString(),
      status: 'pending',
      retryCount: 0,
      metadata: options?.metadata,
    };

    await this.db!.put('transactions', transaction);
    this.log(`Transacción ${transaction.id} agregada a la cola`);
    this.notifyListeners();

    // Si estamos online, intentar sincronizar inmediatamente
    if (navigator.onLine && !this.syncInProgress) {
      this.syncPendingTransactions();
    }

    return transaction.id;
  }

  /**
   * Registrar un pago offline
   */
  async registerPayment(
    tarjetaId: number,
    amount: number,
    rutaId: number,
    vehiculoId?: number
  ): Promise<string> {
    return this.queueTransaction('PAYMENT', tarjetaId, amount, {
      rutaId,
      vehiculoId,
      description: `Pago de pasaje - Ruta ${rutaId}`,
    });
  }

  /**
   * Registrar una recarga offline
   */
  async registerRecharge(
    tarjetaId: number,
    amount: number,
    method?: string
  ): Promise<string> {
    return this.queueTransaction('RECHARGE', tarjetaId, amount, {
      description: `Recarga de saldo - ${method || 'Efectivo'}`,
      metadata: { paymentMethod: method },
    });
  }

  /**
   * Sincronizar todas las transacciones pendientes
   */
  async syncPendingTransactions(): Promise<SyncResult> {
    if (this.syncInProgress) {
      return { success: false, synced: 0, failed: 0, errors: [{ id: 'sync', error: 'Ya hay una sincronización en progreso' }] };
    }

    if (!navigator.onLine) {
      return { success: false, synced: 0, failed: 0, errors: [{ id: 'network', error: 'Sin conexión a Internet' }] };
    }

    await this.ensureInitialized();
    this.syncInProgress = true;
    this.notifyListeners();

    const result: SyncResult = {
      success: true,
      synced: 0,
      failed: 0,
      errors: [],
    };

    try {
      // Obtener transacciones pendientes ordenadas por fecha
      const pending = await this.db!.getAllFromIndex('transactions', 'by-status', 'pending');
      
      this.log(`Iniciando sincronización de ${pending.length} transacciones`);

      for (const tx of pending) {
        try {
          // Marcar como sincronizando
          tx.status = 'syncing';
          await this.db!.put('transactions', tx);
          this.notifyListeners();

          // Intentar enviar al servidor
          const serverTxId = await this.sendToServer(tx);

          // Marcar como sincronizada
          tx.status = 'synced';
          tx.syncedAt = new Date().toISOString();
          tx.serverTransactionId = serverTxId;
          await this.db!.put('transactions', tx);

          result.synced++;
          this.log(`Transacción ${tx.id} sincronizada exitosamente`);
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
          
          tx.status = 'failed';
          tx.retryCount++;
          tx.lastError = errorMsg;
          await this.db!.put('transactions', tx);

          result.failed++;
          result.errors.push({ id: tx.id, error: errorMsg });

          // Programar reintento si no excede límite
          if (tx.retryCount < MAX_RETRIES) {
            this.scheduleRetry(tx);
          }

          this.log(`Error sincronizando ${tx.id}: ${errorMsg}`);
        }

        this.notifyListeners();
      }

      // Guardar timestamp de última sincronización
      await this.db!.put('settings', {
        key: 'lastSyncAt',
        value: new Date().toISOString(),
      });

      result.success = result.failed === 0;
    } finally {
      this.syncInProgress = false;
      this.notifyListeners();
    }

    return result;
  }

  /**
   * Enviar transacción al servidor
   */
  private async sendToServer(tx: OfflineTransaction): Promise<number> {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    let endpoint: string;
    let body: Record<string, unknown>;

    switch (tx.type) {
      case 'PAYMENT':
        endpoint = `${apiUrl}/pagos/offline`;
        body = {
          tarjetaId: tx.tarjetaId,
          monto: tx.amount,
          rutaId: tx.rutaId,
          vehiculoId: tx.vehiculoId,
          fechaLocal: tx.createdAt,
          offlineId: tx.id,
        };
        break;
      case 'RECHARGE':
        endpoint = `${apiUrl}/recargas/offline`;
        body = {
          tarjetaId: tx.tarjetaId,
          monto: tx.amount,
          metodo: tx.metadata?.paymentMethod || 'EFECTIVO',
          fechaLocal: tx.createdAt,
          offlineId: tx.id,
        };
        break;
      case 'TRANSFER':
        endpoint = `${apiUrl}/transferencias/offline`;
        body = {
          tarjetaOrigenId: tx.tarjetaId,
          monto: tx.amount,
          fechaLocal: tx.createdAt,
          offlineId: tx.id,
          ...tx.metadata,
        };
        break;
      default:
        throw new Error(`Tipo de transacción no soportado: ${tx.type}`);
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Error HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.transaccionId || data.id;
  }

  /**
   * Programar reintento con backoff exponencial
   */
  private scheduleRetry(tx: OfflineTransaction): void {
    const delay = INITIAL_RETRY_DELAY * Math.pow(2, tx.retryCount - 1);
    
    // Limpiar timeout anterior si existe
    const existingTimeout = this.retryTimeouts.get(tx.id);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }

    const timeout = setTimeout(async () => {
      if (navigator.onLine) {
        tx.status = 'pending';
        await this.db!.put('transactions', tx);
        this.syncPendingTransactions();
      }
      this.retryTimeouts.delete(tx.id);
    }, delay);

    this.retryTimeouts.set(tx.id, timeout);
    this.log(`Reintento programado para ${tx.id} en ${delay}ms`);
  }

  /**
   * Obtener estado actual de sincronización
   */
  async getStatus(): Promise<SyncStatus> {
    await this.ensureInitialized();

    const pending = await this.db!.countFromIndex('transactions', 'by-status', 'pending');
    const syncing = await this.db!.countFromIndex('transactions', 'by-status', 'syncing');
    const failed = await this.db!.countFromIndex('transactions', 'by-status', 'failed');
    
    const lastSyncSetting = await this.db!.get('settings', 'lastSyncAt');

    return {
      isOnline: navigator.onLine,
      pendingCount: pending,
      syncingCount: syncing,
      failedCount: failed,
      lastSyncAt: lastSyncSetting?.value as string | null,
      isSyncing: this.syncInProgress,
    };
  }

  /**
   * Obtener todas las transacciones pendientes
   */
  async getPendingTransactions(): Promise<OfflineTransaction[]> {
    await this.ensureInitialized();
    return this.db!.getAllFromIndex('transactions', 'by-status', 'pending');
  }

  /**
   * Obtener transacciones fallidas
   */
  async getFailedTransactions(): Promise<OfflineTransaction[]> {
    await this.ensureInitialized();
    return this.db!.getAllFromIndex('transactions', 'by-status', 'failed');
  }

  /**
   * Reintentar transacción fallida
   */
  async retryTransaction(id: string): Promise<void> {
    await this.ensureInitialized();
    const tx = await this.db!.get('transactions', id);
    
    if (!tx) {
      throw new Error('Transacción no encontrada');
    }

    tx.status = 'pending';
    tx.retryCount = 0;
    tx.lastError = undefined;
    await this.db!.put('transactions', tx);
    this.notifyListeners();

    if (navigator.onLine) {
      this.syncPendingTransactions();
    }
  }

  /**
   * Eliminar transacción de la cola
   */
  async removeTransaction(id: string): Promise<void> {
    await this.ensureInitialized();
    await this.db!.delete('transactions', id);
    this.log(`Transacción ${id} eliminada de la cola`);
    this.notifyListeners();
  }

  /**
   * Limpiar transacciones sincronizadas (más de 7 días)
   */
  async cleanupSyncedTransactions(): Promise<number> {
    await this.ensureInitialized();
    
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const allTx = await this.db!.getAll('transactions');
    let cleaned = 0;
    
    for (const tx of allTx) {
      if (tx.status === 'synced' && tx.syncedAt && new Date(tx.syncedAt) < sevenDaysAgo) {
        await this.db!.delete('transactions', tx.id);
        cleaned++;
      }
    }
    
    this.log(`${cleaned} transacciones antiguas limpiadas`);
    return cleaned;
  }

  /**
   * Suscribirse a cambios de estado
   */
  subscribe(callback: (status: SyncStatus) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  // === Métodos Privados ===

  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }
  }

  private async getPendingCount(): Promise<number> {
    if (!this.db) return 0;
    return this.db.countFromIndex('transactions', 'by-status', 'pending');
  }

  private handleOnline(): void {
    this.log('Conexión restaurada');
    this.notifyListeners();
    
    // Sincronizar pendientes
    setTimeout(() => {
      this.syncPendingTransactions();
    }, 1000);
  }

  private handleOffline(): void {
    this.log('Conexión perdida - modo offline activado');
    this.notifyListeners();
  }

  private async notifyListeners(): Promise<void> {
    const status = await this.getStatus();
    this.listeners.forEach((cb) => cb(status));
  }

  private log(message: string): void {
    console.log(`[OfflineSync] ${message}`);
    
    // Guardar en log de sincronización
    if (this.db) {
      this.db.put('syncLog', {
        id: `log_${Date.now()}`,
        action: 'INFO',
        timestamp: new Date().toISOString(),
        details: message,
      }).catch(() => {}); // Ignorar errores de logging
    }
  }
}

// === Instancia Global ===

export const offlineSyncService = new OfflineSyncService();

// === Hook para React ===

import { useState, useEffect, useCallback } from 'react';

export function useOfflineSync() {
  const [status, setStatus] = useState<SyncStatus>({
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    pendingCount: 0,
    syncingCount: 0,
    failedCount: 0,
    lastSyncAt: null,
    isSyncing: false,
  });

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    offlineSyncService.initialize().then(() => {
      setIsReady(true);
      offlineSyncService.getStatus().then(setStatus);
    });

    const unsubscribe = offlineSyncService.subscribe(setStatus);
    return unsubscribe;
  }, []);

  const queuePayment = useCallback(
    (tarjetaId: number, amount: number, rutaId: number, vehiculoId?: number) =>
      offlineSyncService.registerPayment(tarjetaId, amount, rutaId, vehiculoId),
    []
  );

  const queueRecharge = useCallback(
    (tarjetaId: number, amount: number, method?: string) =>
      offlineSyncService.registerRecharge(tarjetaId, amount, method),
    []
  );

  const syncNow = useCallback(() => offlineSyncService.syncPendingTransactions(), []);

  const retryFailed = useCallback(
    (id: string) => offlineSyncService.retryTransaction(id),
    []
  );

  const removeTx = useCallback(
    (id: string) => offlineSyncService.removeTransaction(id),
    []
  );

  const getPending = useCallback(
    () => offlineSyncService.getPendingTransactions(),
    []
  );

  const getFailed = useCallback(
    () => offlineSyncService.getFailedTransactions(),
    []
  );

  return {
    status,
    isReady,
    isOnline: status.isOnline,
    hasPending: status.pendingCount > 0,
    isSyncing: status.isSyncing,
    queuePayment,
    queueRecharge,
    syncNow,
    retryFailed,
    removeTx,
    getPending,
    getFailed,
  };
}

export default offlineSyncService;
