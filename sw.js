// Offline cache for Little Noor
const CACHE = 'little-noor-v25';
const FILES = ['./', './index.html', './manifest.json', './icon.svg', './css/base.css', './css/sticker.css', './caravan.html', './caravan.json', './js/cv-solo.js', './css/caravan.css', './css/story.css',
  './js/core.js', './js/city.js', './js/city-plus.js', './js/hajj.js', './js/madrasa.js', './js/caravan.js', './js/cv-ride.js', './js/cv-trade.js', './js/cv-map.js', './js/story.js', './js/life.js', './js/serve.js','./js/quest.js', './js/boot.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
// Network first, so updates show up; fall back to the cache when offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-store' }).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
