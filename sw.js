const CACHE_NAME = 'bhuvetra-os-v2';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/src/styles.css',
  '/src/app.js',
  '/src/data/glossary.json',
  '/src/data/india_units_and_terms.json',
  '/public/icons/icon-192.png',
  '/public/icons/icon-512.png',
  '/public/logo-horizontal.png',
  '/public/logo-primary.png',
  '/public/badge-verified.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request).catch(() => caches.match('/index.html')))
  );
});
