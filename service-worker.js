// 3S Angebotsmanager — Service Worker
// Sorgt dafür, dass die App auch ohne Internetverbindung startet.
// Cache-Version bei größeren Updates erhöhen (z. B. v2, v3 ...), damit
// Nutzer automatisch die neue Version erhalten.
const CACHE_NAME = '3s-angebotsmanager-v1';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Installation: alle wichtigen Dateien in den Cache legen
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

// Aktivierung: alte Cache-Versionen aufräumen
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Anfragen abfangen: zuerst Cache, dann Netzwerk als Fallback.
// "Cache-first" ist hier richtig, weil die App fast ausschließlich lokal
// (localStorage/Verschlüsselung) arbeitet und keine Live-Serverdaten lädt.
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).catch(() => {
        // Offline und nicht im Cache: zumindest die Startseite zurückgeben
        return caches.match('./index.html');
      });
    })
  );
});
