/**
 * Service Worker - Autogestión Portal Cliente
 * Estrategia: Cache First para assets estáticos, Network First para API
 * Versión: 1.0.0
 */

const CACHE_NAME = 'autogestion-v1.0.0';
const STATIC_CACHE = 'autogestion-static-v1.0.0';
const API_CACHE = 'autogestion-api-v1.0.0';
const OFFLINE_CACHE = 'autogestion-offline-v1.0.0';

// VAPID Public Key (generar con: npx web-push generate-vapid-keys)
const VAPID_PUBLIC_KEY = 'BGTKiwfzm3i4EpxVMo_s1P53vNaZWvn8zuu_REvW4BUp4BcJGZ3_f7KGP2ui58jnjnoCRm2VOI2FjsHlwGfGiYU';

// Assets estáticos a cachear inmediatamente
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
  '/favicon.ico',
  '/apple-touch-icon.png',
  '/css/styles.css',
  '/css/portal-ui.css',
  '/css/animations.css',
  '/css/redesign.css',
  '/css/refresh.css',
  '/css/panels-premium.css',
  '/css/polish.css',
  '/js/api.js',
  '/js/portal-api.js',
  '/js/animations.js',
  '/js/ui-kit.js',
  '/js/portal-ui.js',
  '/js/confirm-modal.js',
  '/design-system/tokens.css',
  '/design-system/components.js',
  '/design-system/index.js'
];

// Rutas de API que usan Network First
const API_ROUTES = [
  '/api/public/portal/',
  '/api/portal/'
];

// Páginas del portal para cachear
const PORTAL_PAGES = [
  '/portal/estado.html',
  '/portal/cotizaciones.html',
  '/portal/comprobantes.html',
  '/portal/historial.html',
  '/portal/mantenimiento.html',
  '/portal/encuesta.html',
  '/portal/ayuda.html',
  '/portal/soporte.html',
  '/portal/politicas.html',
  '/portal/cuenta.html'
];

// Install - Cachear assets estáticos
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('[SW] Cacheando assets estáticos');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('[SW] Assets estáticos cacheados');
        return self.skipWaiting();
      })
      .catch((err) => {
        console.error('[SW] Error en install:', err);
      })
  );
});

// Activate - Limpiar caches antiguos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => {
              return name !== STATIC_CACHE &&
                     name !== API_CACHE &&
                     name !== OFFLINE_CACHE;
            })
            .map((name) => {
              console.log('[SW] Eliminando cache antiguo:', name);
              return caches.delete(name);
            })
        );
      })
      .then(() => {
        console.log('[SW] Activado');
        return self.clients.claim();
      })
  );
});

// Fetch - Estrategias de cache
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Solo manejar requests del mismo origen
  if (url.origin !== location.origin) {
    return;
  }

  // API Routes - Network First con fallback a cache
  if (API_ROUTES.some(route => url.pathname.startsWith(route))) {
    event.respondWith(networkFirstStrategy(request, API_CACHE));
    return;
  }

  // Páginas del portal - Stale While Revalidate
  if (PORTAL_PAGES.some(page => url.pathname === page) || url.pathname === '/') {
    event.respondWith(staleWhileRevalidateStrategy(request, STATIC_CACHE));
    return;
  }

  // Assets estáticos - Cache First
  if (STATIC_ASSETS.some(asset => url.pathname === asset) ||
      url.pathname.startsWith('/css/') ||
      url.pathname.startsWith('/js/') ||
      url.pathname.startsWith('/design-system/') ||
      url.pathname.match(/\.(css|js|png|jpg|jpeg|gif|ico|svg|woff|woff2)$/)) {
    event.respondWith(cacheFirstStrategy(request, STATIC_CACHE));
    return;
  }

  // Default - Network First
  event.respondWith(networkFirstStrategy(request, STATIC_CACHE));
});

// Estrategia: Cache First (para assets estáticos)
async function cacheFirstStrategy(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    // Si falla y es una navegación, mostrar página offline
    if (request.mode === 'navigate') {
      return await showOfflinePage();
    }
    throw error;
  }
}

// Estrategia: Network First (para API)
async function networkFirstStrategy(request, cacheName) {
  const cache = await caches.open(cacheName);

  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) {
      return cached;
    }
    // Si es navegación y no hay cache, mostrar offline
    if (request.mode === 'navigate') {
      return await showOfflinePage();
    }
    // Para API, devolver respuesta de error offline
    return new Response(
      JSON.stringify({ error: 'Sin conexión', offline: true }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// Estrategia: Stale While Revalidate (para páginas)
async function staleWhileRevalidateStrategy(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  // Fetch en background para actualizar cache
  const fetchPromise = fetch(request)
    .then(response => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => cached); // Si falla, usar cache

  // Responder inmediatamente con cache si existe
  if (cached) {
    return cached;
  }

  // Si no hay cache, esperar al fetch
  return fetchPromise;
}

// Página offline
async function showOfflinePage() {
  const cache = await caches.open(OFFLINE_CACHE);
  let offlinePage = await cache.match('/offline.html');

  if (!offlinePage) {
    // Crear página offline simple si no existe
    const offlineHTML = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Sin Conexión - Autogestión</title>
        <link rel="manifest" href="/manifest.json">
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 1rem; }
          .container { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); max-width: 400px; width: 100%; text-align: center; }
          .icon { font-size: 4rem; margin-bottom: 1rem; }
          h1 { color: #1f2937; margin-bottom: 0.5rem; }
          p { color: #6b7280; margin-bottom: 1.5rem; }
          button { background: #6366f1; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; font-size: 1rem; font-weight: 600; cursor: pointer; }
          button:hover { background: #4f46e5; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="icon">📵</div>
          <h1>Sin Conexión</h1>
          <p>No hay conexión a internet. Algunas funciones pueden no estar disponibles.</p>
          <button onclick="window.location.reload()">Reintentar</button>
        </div>
      </body>
      </html>
    `;
    offlinePage = new Response(offlineHTML, {
      headers: { 'Content-Type': 'text/html' }
    });
    await cache.put('/offline.html', offlinePage.clone());
  }

  return offlinePage;
}

// Push Notifications
self.addEventListener('push', (event) => {
  if (!event.data) return;

  const data = event.data.json();
  const options = {
    body: data.body || 'Nueva notificación',
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    vibrate: [200, 100, 200],
    data: data.data || {},
    actions: data.actions || [],
    requireInteraction: data.requireInteraction || false,
    silent: data.silent || false
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Autogestión', options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action) {
    // Manejar acciones específicas
    console.log('[SW] Acción:', event.action);
  } else {
    // Click en la notificación - abrir app
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then((clients) => {
          // Si ya hay una ventana abierta, enfocarla
          for (const client of clients) {
            if (client.url.includes(self.location.origin) && 'focus' in client) {
              return client.focus();
            }
          }
          // Si no, abrir nueva
          return clients.openWindow('/');
        })
    );
  }
});

// Background Sync (para formularios offline)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-forms') {
    event.waitUntil(syncForms());
  }
});

// Push Notifications - Web Push API
self.addEventListener('push', (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();
    const options = {
      body: data.body || 'Nueva notificación',
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      vibrate: [200, 100, 200],
      data: data.data || {},
      actions: data.actions || [],
      requireInteraction: data.requireInteraction || false,
      silent: data.silent || false,
      tag: data.tag || 'default',
      renotify: data.renotify || false,
      timestamp: data.timestamp || Date.now()
    };

    event.waitUntil(
      self.registration.showNotification(data.title || 'Autogestión', options)
    );
  } catch (error) {
    console.error('[SW] Error procesando push:', error);
    // Fallback para datos no JSON
    event.waitUntil(
      self.registration.showNotification('Autogestión', {
        body: event.data.text() || 'Nueva notificación',
        icon: '/favicon.svg'
      })
    );
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const data = event.notification.data || {};
  
  if (event.action) {
    // Manejar acciones específicas
    console.log('[SW] Acción:', event.action, data);
    
    if (event.action === 'open') {
      event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
          .then((clients) => {
            for (const client of clients) {
              if (client.url.includes(self.location.origin) && 'focus' in client) {
                return client.focus();
              }
            }
            return clients.openWindow(data.url || '/');
          })
      );
    } else if (event.action === 'dismiss') {
      // Solo cerrar notificación
      return;
    }
  } else {
    // Click en la notificación - abrir app
    const url = data.url || '/';
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then((clients) => {
          for (const client of clients) {
            if (client.url.includes(self.location.origin) && 'focus' in client) {
              return client.focus();
            }
          }
          return clients.openWindow(url);
        })
    );
  }
});

self.addEventListener('notificationclose', (event) => {
  // Log para analytics si se desea
  console.log('[SW] Notificación cerrada:', event.notification.tag);
});

// Push Subscription Management
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  }
  if (event.data && event.data.type === 'SUBSCRIBE_PUSH') {
    event.waitUntil(subscribeToPush(event.data.applicationServerKey));
  }
  if (event.data && event.data.type === 'UNSUBSCRIBE_PUSH') {
    event.waitUntil(unsubscribeFromPush());
  }
  if (event.data && event.data.type === 'GET_SUBSCRIPTION') {
    event.waitUntil(getPushSubscription(event.ports[0]));
  }
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  }
  if (event.data && event.data.type === 'CHECK_ONLINE') {
    // Verificar conectividad
    fetch('/', { method: 'HEAD', cache: 'no-cache' })
      .then(() => event.ports[0].postMessage({ online: true }))
      .catch(() => event.ports[0].postMessage({ online: false }));
  }
});

async function subscribeToPush(applicationServerKey) {
  try {
    const subscription = await self.registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: applicationServerKey || urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });
    
    // Enviar suscripción al servidor
    await fetch('/api/portal/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(subscription.toJSON())
    }).catch(err => console.warn('[SW] Error enviando suscripción:', err));
    
    return subscription;
  } catch (error) {
    console.error('[SW] Error suscribiendo:', error);
    throw error;
  }
}

async function unsubscribeFromPush() {
  try {
    const subscription = await self.registration.pushManager.getSubscription();
    if (subscription) {
      await subscription.unsubscribe();
      
      // Notificar al servidor
      await fetch('/api/portal/push/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: subscription.endpoint })
      }).catch(err => console.warn('[SW] Error desuscribiendo:', err));
    }
  } catch (error) {
    console.error('[SW] Error desuscribiendo:', error);
  }
}

async function getPushSubscription(port) {
  try {
    const subscription = await self.registration.pushManager.getSubscription();
    port.postMessage({ subscription: subscription ? subscription.toJSON() : null });
  } catch (error) {
    console.error('[SW] Error obteniendo suscripción:', error);
    port.postMessage({ subscription: null, error: error.message });
  }
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// Background Sync (para formularios offline)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-forms') {
    event.waitUntil(syncForms());
  }
});

async function syncForms() {
  // Implementar sincronización de formularios guardados offline
  console.log('[SW] Sincronizando formularios offline...');
}

// Mensaje desde cliente
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  }
  if (event.data && event.data.type === 'CHECK_ONLINE') {
    // Verificar conectividad
    fetch('/', { method: 'HEAD', cache: 'no-cache' })
      .then(() => event.ports[0].postMessage({ online: true }))
      .catch(() => event.ports[0].postMessage({ online: false }));
  }
});

console.log('[SW] Service Worker cargado:', CACHE_NAME);