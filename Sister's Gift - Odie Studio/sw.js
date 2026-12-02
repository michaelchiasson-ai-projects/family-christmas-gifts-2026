// Offline cache for Odie Studio
const CACHE = 'odie-v18';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png'].concat(["./photos/odie-01.jpg", "./photos/odie-02.jpg", "./photos/odie-03.jpg", "./photos/odie-04.jpg", "./photos/odie-05.jpg", "./photos/odie-06.jpg", "./photos/odie-07.jpg", "./photos/odie-08.jpg", "./photos/odie-09.jpg", "./photos/odie-10.jpg", "./photos/odie-11.jpg", "./photos/odie-12.jpg", "./photos/odie-13.jpg", "./photos/odie-14.jpg", "./photos/odie-15.jpg", "./photos/odie-16.jpg", "./photos/odie-17.jpg", "./photos/odie-18.jpg"]);
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Network first so updates arrive when online; cache when offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(m => m || caches.match('./index.html'))));
});
