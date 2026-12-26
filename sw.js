/* Хроники Павшего Королевства — offline application shell */
const CACHE = 'chronicles-kingdom-v3';
const ASSETS = [
  './', './index.html', './manifest.json', './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png',
  './assets/style.css', './assets/data.js', './assets/icons.js', './assets/engine.js', './assets/ui.js', './assets/main.js',
  './assets/img/title.jpg', './assets/img/village.jpg', './assets/img/forest.jpg', './assets/img/ruins.jpg',
  './assets/img/dungeon.jpg', './assets/img/fortress.jpg', './assets/img/hero.jpg', './assets/img/noble.jpg',
  './assets/img/portrait_elder.jpg', './assets/img/portrait_guard.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request, { ignoreSearch: true }).then((hit) => {
    if (hit) return hit;
    return fetch(event.request).then((response) => {
      if (response && response.ok && response.type === 'basic') {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
      }
      return response;
    }).catch(() => {
      if (event.request.mode === 'navigate') return caches.match('./index.html');
      return Promise.reject(new Error('Offline asset is not cached'));
    });
  }));
});
