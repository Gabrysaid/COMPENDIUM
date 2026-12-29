// Compendium sin internet: primero la red, y si falla, la copia guardada.
const C = 'compendium-v68', BASE = ['./', 'index.html', 'app.html', 'local.js', 'nube.js', 'ia.js', 'google.js', 'descubre.js', 'perfil.js', 'dibujo.js', 'ruleta.js', 'calendario-conector.txt', 'manifest.webmanifest', 'compendium-192.png', 'compendium-512.png', 'pdf/pdf.min.js', 'pdf/pdf.worker.min.js', ...['FoxitDingbats.pfb', 'FoxitFixed.pfb', 'FoxitFixedBold.pfb', 'FoxitFixedBoldItalic.pfb', 'FoxitFixedItalic.pfb', 'FoxitSerif.pfb', 'FoxitSerifBold.pfb', 'FoxitSerifBoldItalic.pfb', 'FoxitSerifItalic.pfb', 'FoxitSymbol.pfb', 'LiberationSans-Bold.ttf', 'LiberationSans-BoldItalic.ttf', 'LiberationSans-Italic.ttf', 'LiberationSans-Regular.ttf'].map(f => 'pdf/fuentes/' + f)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^(rumbo|compendium)-/.test(x) && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : self.clients.openWindow('app.html#enfoque'))); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith('http') || /(^|\.)(api\.github\.com|googleapis\.com|accounts\.google\.com|wikipedia\.org|wikimedia\.org|nasa\.gov|bsky\.app)$/.test(new URL(e.request.url).hostname) && !e.request.url.includes('//fonts.')) return;
  if (/\/pdf\//.test(new URL(e.request.url).pathname)) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))); return; } // el lector no cambia: directo de la copia
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
