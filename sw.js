// Correction : une requête de navigation ne peut pas être recréée avec des options ; on refait la requête à partir de son adresse.
// Pages (chiffrées) : on demande d'abord la version en ligne ; si le réseau est absent ou trop lent (8 s), on montre la copie gardée sur l'appareil.
const CACHE = 'lectures-v7';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const cle = r.mode === 'navigate' ? new URL(r.url).pathname.replace(/\/$/, '/index.html') : r;
    const vieux = await c.match(cle, {ignoreSearch: true});
    const neuf = fetch(r.mode === 'navigate' ? r.url.split('#')[0] : r.url, {cache: 'no-cache', credentials: 'same-origin'}).then(rep => { if (rep.ok) c.put(cle, rep.clone()); return rep; });
    if (!vieux) return neuf;
    e.waitUntil(neuf.catch(() => {}));
    const delai = new Promise(ok => setTimeout(() => ok(null), 8000));
    const rep = await Promise.race([neuf.catch(() => null), delai]);
    return rep || vieux;
  }));
});
