// ══════════════════════════════════════════════════════════
//  TheNetSMM Service Worker — PWA offline support
// ══════════════════════════════════════════════════════════
const CACHE = 'tnsmm-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/login.html',
  '/signup.html',
  '/style.css',
  '/config.js',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(()=>{})
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  // Never cache API calls — always go to network
  if (req.url.includes('/api/')) return;
  // Only handle GET
  if (req.method !== 'GET') return;

  e.respondWith(
    caches.match(req).then(cached => {
      const networkFetch = fetch(req).then(resp => {
        if (resp.ok && resp.type !== 'opaque') {
          const respClone = resp.clone();
          caches.open(CACHE).then(c => c.put(req, respClone)).catch(()=>{});
        }
        return resp;
      }).catch(() => cached);   // offline → use cached
      return cached || networkFetch;
    })
  );
});
