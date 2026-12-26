/* Service Worker: macht das Spiel ohne Netz spielbar.
   Der Build (vite.config.js) setzt FILES und VERSION davor und legt die Datei neben index.html. */
/* global FILES, VERSION */
/* Unter derselben Adresse können weitere Projekte liegen, deshalb nur eigene Speicher anfassen */
/* An diesem Namen erkennt auch die Seite ihre Version, siehe src/pwa.js */
const PREFIX = 'cubicle-survivors-files-';
const CACHE = PREFIX + VERSION;
const PAGE = 'index.html';
const PATIENCE = 4000;

const cached = async (request) => (await caches.open(CACHE)).match(request, { ignoreSearch: true });

/* Seite zuerst aus dem Netz, damit neue Versionen sofort ankommen. Ohne oder mit sehr
   langsamem Netz aus dem Speicher, dessen Dateien immer zusammenpassen. */
async function page(request) {
  const fresh = fetch(request.url, { cache: 'no-cache' });
  const late = new Promise((_, reject) => setTimeout(reject, PATIENCE));
  try {
    const response = await Promise.race([fresh, late]);
    if (response.ok) return response;
  } catch (e) {}
  return (await cached(PAGE)) || fresh;
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))),
  );
});
self.addEventListener('activate', (e) => {
  const clean = async () => {
    for (const key of await caches.keys())
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  };
  e.waitUntil(clean());
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    request.mode === 'navigate'
      ? page(request)
      : cached(request).then((response) => response || fetch(request)),
  );
});
