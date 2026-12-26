// Serves the page itself and the imported files from this device. Nothing is requested once both are stored.
const SHELL = 'shell-1', DATA = 'data', FILES = ['./', 'icon.png', 'manifest.webmanifest'];
const base = new URL('./', location.href).href;
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('shell-') && k !== SHELL) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(base)) return;
  const url = u.origin + u.pathname;
  e.respondWith((async () => {
    if (url.startsWith(base + 'app/')) {
      const hit = await (await caches.open(DATA)).match(url === base + 'app/' ? url + 'index.html' : url);
      return hit || new Response('not found', { status: 404 });
    }
    return (await (await caches.open(SHELL)).match(url === base + 'index.html' ? base : url)) || fetch(e.request);
  })());
});
