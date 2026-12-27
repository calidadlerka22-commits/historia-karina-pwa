const CACHE_NAME = 'historia-karina-v11';
const NETWORK_TIMEOUT_MS = 5000;
const CORE = ['./', './index.html', './manifest.webmanifest', './supabase-config.js', './love.js', './romance.js', './extras.js', './romance.css', './apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-192.svg', './icons/icon-512.svg'];
async function fetchWithTimeout(request) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    if (request.destination === 'script' || request.destination === 'style' || request.destination === 'font') {
      event.respondWith(caches.open(CACHE_NAME).then(async cache => {
        const cached = await cache.match(request);
        try { const response = await fetchWithTimeout(request); if (response.ok || response.type === 'opaque') cache.put(request, response.clone()); return response; }
        catch { return cached || Response.error(); }
      }));
    }
    return;
  }
  event.respondWith((async () => {
    try {
      const response = await fetchWithTimeout(request);
      if (response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      return response;
    } catch {
      const cached = await caches.match(request);
      return cached || (request.mode === 'navigate' ? caches.match('./index.html') : Response.error());
    }
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(windows => {
    const existing = windows.find(win => win.url.startsWith(self.registration.scope));
    return existing ? existing.focus() : clients.openWindow(self.registration.scope);
  }));
});
