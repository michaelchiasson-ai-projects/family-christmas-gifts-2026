// Offline cache for Mom's Recipe Box (only this site's own files)
const CACHE = 'recipebox-v17';
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./scenes/sm/spaghetti.jpg", "./scenes/sm/chopping.jpg", "./scenes/sm/dumplings.jpg", "./scenes/sm/cookies.jpg", "./scenes/sm/pancakes.jpg", "./scenes/sm/grilling.jpg", "./scenes/sm/applepie.jpg", "./scenes/sm/thanksgiving.jpg", "./scenes/sm/pizza.jpg", "./scenes/sm/market.jpg", "./scenes/sm/soup.jpg", "./scenes/sm/cake.jpg", "./scenes/sm/bread.jpg", "./scenes/sm/sushi.jpg", "./scenes/sm/mothersday.jpg", "./scenes/sm/halloween.jpg", "./scenes/sm/picnic.jpg", "./scenes/sm/herbs.jpg", "./scenes/sm/gingerbread.jpg"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match('./index.html'))));
});
