const CACHE_NAME = 'citytransit-v1';
const STATIC_CACHE = 'citytransit-static-v1';
const DYNAMIC_CACHE = 'citytransit-dynamic-v1';

// Recursos estáticos para cachear
const STATIC_ASSETS = [
  '/',
  '/dashboard',
  '/login',
  '/offline',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// Instalar el Service Worker
self.addEventListener('install', (event) => {
  console.log('[SW] Installing Service Worker...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('[SW] Pre-caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => self.skipWaiting())
  );
});

// Activar y limpiar caches antiguos
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating Service Worker...');
  
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== STATIC_CACHE && key !== DYNAMIC_CACHE)
          .map((key) => {
            console.log('[SW] Removing old cache:', key);
            return caches.delete(key);
          })
      );
    }).then(() => self.clients.claim())
  );
});

// Estrategia de fetch: Network First con fallback a Cache
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Ignorar requests que no son HTTP/HTTPS
  if (!request.url.startsWith('http')) return;

  // Ignorar API calls (usar network only)
  if (url.pathname.startsWith('/api') || 
      url.hostname.includes('localhost:8080') ||
      url.hostname.includes('localhost:8000')) {
    return;
  }

  // Ignorar GraphQL
  if (url.pathname.includes('graphql')) {
    return;
  }

  event.respondWith(
    // Network First Strategy
    fetch(request)
      .then((response) => {
        // Si la respuesta es válida, cachearla
        if (response.status === 200) {
          const responseClone = response.clone();
          caches.open(DYNAMIC_CACHE)
            .then((cache) => cache.put(request, responseClone));
        }
        return response;
      })
      .catch(() => {
        // Si falla la red, buscar en cache
        return caches.match(request)
          .then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            
            // Si es una navegación, mostrar página offline
            if (request.mode === 'navigate') {
              return caches.match('/offline');
            }
            
            return new Response('Offline', { status: 503 });
          });
      })
  );
});

// Manejar mensajes desde la app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Sincronización en segundo plano
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync:', event.tag);
  
  if (event.tag === 'sync-data') {
    event.waitUntil(syncData());
  }
});

async function syncData() {
  // Sincronizar datos pendientes cuando hay conexión
  console.log('[SW] Syncing pending data...');
  
  try {
    const pendingData = await getFromIndexedDB('pending-sync');
    
    if (pendingData && pendingData.length > 0) {
      for (const item of pendingData) {
        await fetch(item.url, {
          method: item.method,
          headers: item.headers,
          body: JSON.stringify(item.body)
        });
      }
      
      await clearIndexedDB('pending-sync');
      console.log('[SW] Sync completed successfully');
    }
  } catch (error) {
    console.error('[SW] Sync failed:', error);
  }
}

// Push notifications
self.addEventListener('push', (event) => {
  console.log('[SW] Push notification received');
  
  let data = { title: 'CityTransit', body: 'Nueva notificación' };
  
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: data.url || '/',
    actions: [
      { action: 'open', title: 'Abrir', icon: '/icons/open-icon.png' },
      { action: 'close', title: 'Cerrar', icon: '/icons/close-icon.png' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Click en notificación
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'open' || !event.action) {
    event.waitUntil(
      clients.openWindow(event.notification.data || '/')
    );
  }
});

// Helpers para IndexedDB (stub)
async function getFromIndexedDB(storeName) {
  return [];
}

async function clearIndexedDB(storeName) {
  return true;
}
