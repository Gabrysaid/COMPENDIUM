// Descubre abre desde la copia guardada, sin esperar a la red. Al subir C se baja la versión nueva en segundo plano.
const C = 'descubre-v6', LETRAS = 'descubre-letras', BASE = ['./', 'descubre.js', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png'];
const esLetra = u => /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('descubre-') && x !== C && x !== LETRAS).map(x => caches.delete(x)))).then(() => self.clients.claim())));
async function saca(q, donde, op) { const c = await caches.open(donde), ya = await c.match(q, op); if (ya) return ya; const r = await fetch(q); if (r.ok) c.put(q, r.clone()).catch(() => {}); return r; }
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (esLetra(u)) return e.respondWith(saca(e.request.url, LETRAS));
  if (u.origin === location.origin) e.respondWith(saca(e.request, C, { ignoreSearch: true }));
});
