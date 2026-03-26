const CACHE_NAME = 'amw-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/css/app.css',
  '/css/map.css',
  '/css/location.css',
  '/js/i18n.js',
  '/js/data.js',
  '/js/audio.js',
  '/js/map.js',
  '/js/routes.js',
  '/js/app.js',
  '/data/locations.json',
  '/icons/icon.svg',
  '/manifest.json'
];

// Install: cache core assets
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate: clean old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Fetch: cache-first for app assets, network-first for tiles and CDN
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // Network-first for map tiles and external CDN
  if (url.hostname !== location.hostname) {
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
          return res;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  // Cache-first for local assets
  e.respondWith(
    caches.match(e.request)
      .then(cached => cached || fetch(e.request))
  );
});
