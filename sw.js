/* Cache offline. A lista de arquivos sai do próprio index.html, então
   scripts novos entram sozinhos. Com rede, vale sempre a versão publicada. */
importScripts('js/version.js');
const PREFIX = 'street-racing-', CACHE = PREFIX + SR.VERSION;

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const html = await (await fetch('index.html', { cache: 'no-cache' })).text();
  const files = [...html.matchAll(/(?:src|href)="([^":#]+)"/g)].map(m => m[1]);
  await cache.addAll(['./', 'index.html', ...files].map(f => new Request(f, { cache: 'no-cache' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  if (new URL(e.request.url).search) return;        // consulta de versão: direto na rede
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, { cache: 'no-cache' });
      if (res.ok) await cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      return await cache.match(e.request, { ignoreSearch: true }) || Response.error();
    }
  })());
});
