// Garde les pages (chiffrées) sur l'appareil : ouverture immédiate, mise à jour en arrière-plan.
const CACHE = 'lectures-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const cle = r.mode === 'navigate' ? new URL(r.url).pathname.replace(/\/$/, '/index.html') : r;
    const vieux = await c.match(cle, {ignoreSearch: true});
    const neuf = fetch(r, {cache: 'no-cache'}).then(rep => { if (rep.ok) c.put(cle, rep.clone()); return rep; });
    if (vieux) { e.waitUntil(neuf.catch(() => {})); return vieux; }
    return neuf;
  }));
});
