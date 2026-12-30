// Compendium abre siempre desde la copia guardada en el teléfono y no espera a la red.
// Cada versión nueva se baja completa en segundo plano (hay que subir el número de V) y local.js avisa cuando está lista.
const V = 'compendium-v81', LECTOR = 'compendium-lector-1', LETRAS = 'compendium-letras', MIAS = [V, LECTOR, LETRAS];
const BASE = ['./', 'index.html', 'app.html', 'local.js', 'nube.js', 'ia.js', 'google.js', 'descubre.js', 'perfil.js', 'comida.js', 'dibujo.js', 'ruleta.js', 'calendario-conector.txt', 'manifest.webmanifest', 'compendium-192.png', 'compendium-512.png'];
const PDF = ['pdf/pdf.min.js', 'pdf/pdf.worker.min.js', ...['FoxitDingbats.pfb', 'FoxitFixed.pfb', 'FoxitFixedBold.pfb', 'FoxitFixedBoldItalic.pfb', 'FoxitFixedItalic.pfb', 'FoxitSerif.pfb', 'FoxitSerifBold.pfb', 'FoxitSerifBoldItalic.pfb', 'FoxitSerifItalic.pfb', 'FoxitSymbol.pfb', 'LiberationSans-Bold.ttf', 'LiberationSans-BoldItalic.ttf', 'LiberationSans-Italic.ttf', 'LiberationSans-Regular.ttf'].map(f => 'pdf/fuentes/' + f)];
const esLetra = u => /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
self.addEventListener('install', e => e.waitUntil((async () => {
  await (await caches.open(V)).addAll(BASE.map(u => new Request(u, { cache: 'reload' })));
  // El lector de PDF casi nunca cambia: si ya está en el teléfono no se vuelve a bajar
  const c = await caches.open(LECTOR);
  await Promise.allSettled(PDF.map(async u => { if (await c.match(u)) return; const r = await caches.match(u); return r ? c.put(u, r) : c.add(u); }));
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const viejas = (await caches.keys()).filter(x => /^(rumbo|compendium)-/.test(x) && !MIAS.includes(x)), l = await caches.open(LETRAS);
  for (const k of viejas) { const c = await caches.open(k); for (const q of await c.keys()) if (esLetra(new URL(q.url)) && !await l.match(q.url)) await l.put(q.url, await c.match(q)); await caches.delete(k); }
  await self.clients.claim();
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : self.clients.openWindow('app.html#enfoque'))); });
// PDF que llegan desde Compartir: se apartan aquí y la app los pasa a la Biblioteca. No salen del teléfono
async function recibe(q) {
  let ok = 0;
  try {
    const l = (await q.formData()).getAll('pdf').filter(f => f && f.size), c = await caches.open('entrada-pdf');
    for (const f of l) { await c.put(`entrada/${Date.now()}-${ok}`, new Response(f, { headers: { 'content-type': f.type || 'application/pdf', 'x-nombre': encodeURIComponent(f.name || 'Documento.pdf') } })); ok++; }
  } catch {}
  return Response.redirect(new URL(`app.html?${ok ? 'recibido' : 'sinpdf'}#biblioteca`, self.registration.scope).href, 303);
}
// Lo guardado sale al instante; la red solo se usa para lo que falta
async function saca(q, donde, op) {
  const c = await caches.open(donde), ya = await c.match(q, op); if (ya) return ya;
  const r = await fetch(q); if (r.ok) c.put(q, r.clone()).catch(() => {}); return r;
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method === 'POST' && q.url === new URL('recibe', self.registration.scope).href) return e.respondWith(recibe(q));
  if (q.method !== 'GET') return;
  if (esLetra(u)) return e.respondWith(saca(q.url, LETRAS));
  // Descubre, Google, GitHub y la IA hablan directo con internet y no detienen a la app
  const p = new URL(self.registration.scope).pathname;
  if (u.origin !== location.origin || !u.pathname.startsWith(p) || u.pathname.startsWith(p + 'descubre/')) return;
  e.respondWith(saca(q, u.pathname.startsWith(p + 'pdf/') ? LECTOR : V, { ignoreSearch: true }));
});
