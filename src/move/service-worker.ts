/* Takes the place of the game's service worker at the old address: deletes the offline copy. It stays registered,
   because Firefox otherwise does not tell the game about the change, and answers nothing itself.
   A game that is still open reports a new version, and reloading it leads to the move. */
declare const self: ServiceWorkerGlobalScope;

self.addEventListener('install', () => {
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  const clean = async () => {
    for (const key of await caches.keys())
      if (key.startsWith('cubicle-survivors-files-')) await caches.delete(key);
    await self.clients.claim();
  };
  e.waitUntil(clean());
});
