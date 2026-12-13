const CACHE_NAME = 'tono-v12';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=12',
  './app.js?v=11',
  './manifest.json',
  './icon.svg',
  './src/data.mjs',
  './src/engine.mjs',
  './src/i18n.mjs',
  './src/renderers.mjs',
  './src/tuner.mjs'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        ASSETS.map((url) =>
          fetch(new Request(url, { cache: 'reload' })).then((res) => {
            if (res && res.status === 200) return cache.put(url, res);
          })
        )
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((networkRes) => {
        const len = networkRes.headers.get('content-length');
        if (networkRes && networkRes.status === 200 && len !== '0') {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkRes;
      })
      .catch(() => caches.match(event.request))
  );
});
