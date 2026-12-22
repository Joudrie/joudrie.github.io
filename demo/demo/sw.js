// Keeps a copy on the phone so the demo opens with no signal. Pages, styles and scripts are refreshed whenever there is a connection.
const C = 'demo-2';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fetch('files.json', { cache: 'no-store' }).then(r => r.json()).then(async L => { const c = await caches.open(C); await Promise.allSettled(L.map(f => c.add(f))); })); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k.startsWith('demo-') && k != C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method != 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const still = /\/(img|fonts|lib)\//.test(e.request.url);
  e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(e.request, { ignoreSearch: true }); if (still && hit) return hit;
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request.url.split('?')[0], r.clone()); return r; });
    if (!hit) return net; net.catch(() => 0); return Promise.race([net.catch(() => hit), new Promise(r => setTimeout(() => r(hit), 2500))]);
  })());
});
