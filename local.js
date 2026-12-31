// Guarda los datos de Compendium en este dispositivo (localStorage).
{
  const K = 'rumbo-datos', oyen = new Set();
  const lee = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } };
  let D = lee();
  const avisa = () => oyen.forEach(f => f());
  const guarda = N => { localStorage.setItem(K, JSON.stringify(N)); D = N; avisa(); };
  const cambios = new Set(), alCambiar = () => cambios.forEach(f => f());
  const cambia = f => { const N = structuredClone(D); f(N); guarda(N); alCambiar(); };
  const META = { fromCache: false, hasPendingWrites: false };
  const foto = (c, i) => { const x = D[c]?.[i]; return { id: i, exists: !!x, data: () => x && structuredClone(x), metadata: META }; };
  const sus = f => { oyen.add(f); queueMicrotask(f); return () => oyen.delete(f); };
  const doc = (c, i) => ({
    id: i,
    async set(o) { cambia(N => { (N[c] ??= {})[i] = o; }); },
    async update(o) { if (!D[c]?.[i]) throw { code: 'invalid_argument' }; cambia(N => Object.assign(N[c][i], o)); },
    async delete() { cambia(N => { if (N[c]) delete N[c][i]; }); },
    onSnapshot: f => sus(() => f(foto(c, i))),
  });
  const coleccion = (c, campo, dir = 'asc', max = 1000) => ({
    doc: i => doc(c, i || Date.now().toString(36) + Math.random().toString(36).slice(2, 8)),
    orderBy: (k, d) => coleccion(c, k, d, max),
    limit: n => coleccion(c, campo, dir, n),
    onSnapshot: f => sus(() => {
      const ids = Object.keys(D[c] || {});
      if (campo) ids.sort((a, b) => (D[c][a][campo] - D[c][b][campo]) * (dir === 'desc' ? -1 : 1));
      const docs = ids.slice(0, max).map(i => foto(c, i));
      f({ docs, size: docs.length, empty: !docs.length, metadata: META });
    }),
  });
  const db = { collection: c => coleccion(c), doc: p => doc(...p.split('/')) };
  window.claude = { use: async n => (n === 'db' ? db : null) };
  addEventListener('storage', e => { if (e.key === K) { D = lee(); avisa(); } });

  // Copia de seguridad
  const TABLAS = ['movimientos', 'config', 'habitos', 'rutinas', 'sesiones', 'comidas', 'enfoques', 'diario', 'racha', 'cuentas', 'eventos', 'notas', 'compras', 'productos', 'alimentos'];
  const FECHA = /^\d{4}-\d\d-\d\d$/, obj = x => x && typeof x === 'object' && !Array.isArray(x), n = x => Number.isFinite(x);
  const med = l => l === undefined || Array.isArray(l) && l.every(m => obj(m) && /^[a-z0-9]{8,40}$/.test(m.id) && ['foto', 'audio', 'video'].includes(m.t) && /^[\w.+/-]{3,60}$/.test(m.m) && n(m.s) && n(m.d));
  const OK = {
    movimientos: x => ['gasto', 'ingreso'].includes(x.tipo) && n(x.monto) && FECHA.test(x.dia),
    config: x => Array.isArray(x.planes),
    habitos: x => typeof x.nombre === 'string' && Array.isArray(x.dias) && Array.isArray(x.hechos) && x.hechos.every(d => FECHA.test(d)),
    rutinas: x => typeof x.nombre === 'string' && Array.isArray(x.ejercicios),
    sesiones: x => FECHA.test(x.dia) && n(x.min) && Array.isArray(x.ej) && x.ej.every(e => Array.isArray(e.sets)),
    diario: x => typeof x.texto === 'string' && Number.isInteger(x.animo) && x.animo >= 1 && x.animo <= 5 && n(x.ts) && Array.isArray(x.sent) && Array.isArray(x.ctx) && FECHA.test(x.dia) && med(x.fotos),
    racha: x => FECHA.test(x.dia) && Array.isArray(x.no) && typeof x.activa === 'boolean',
    cuentas: x => typeof x.nombre === 'string' && ['efectivo', 'debito', 'inversion', 'credito'].includes(x.tipo) && n(x.saldo) && n(x.desde),
    eventos: x => typeof x.titulo === 'string' && FECHA.test(x.dia) && /^(\d\d:\d\d)?$/.test(x.ini) && /^(\d\d:\d\d)?$/.test(x.fin) && Array.isArray(x.dias) && Array.isArray(x.menos),
    notas: x => typeof x.titulo === 'string' && typeof x.texto === 'string' && n(x.ts) && n(x.mod) && med(x.med),
    compras: x => typeof x.nombre === 'string' && n(x.cant) && (x.precio == null || n(x.precio)) && typeof x.ok === 'boolean' && n(x.ts),
    productos: x => typeof x.nombre === 'string' && (x.precio == null || n(x.precio)) && n(x.veces) && n(x.ult),
    enfoques: x => typeof x.tarea === 'string' && n(x.min) && FECHA.test(x.dia),
    alimentos: x => typeof x.nombre === 'string' && typeof x.u === 'string' && n(x.k),
    comidas: x => typeof x.nombre === 'string' && n(x.kcal) && FECHA.test(x.dia),
  };
  const valida = j => {
    const N = {};
    if (!['compendium', 'rumbo'].includes(j?.app) || !obj(j.datos)) throw 0;
    for (const t of TABLAS) if (j.datos[t] !== undefined) {
      if (!obj(j.datos[t]) || !Object.values(j.datos[t]).every(x => obj(x) && OK[t](x))) throw 0;
      N[t] = j.datos[t];
    }
    return N;
  };
  window.RUMBO_LOCAL = { TABLAS, valida, datos: () => D, pon: guarda, alCambiar: f => cambios.add(f) };
  document.addEventListener('DOMContentLoaded', () => {
    const $ = i => document.getElementById(i), di = t => { $('cp-nota').textContent = t; };
    $('cp-guardar').onclick = () => {
      const d = new Date(), a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'compendium', version: 1, datos: D })], { type: 'application/json' }));
      a.download = `compendium-copia-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); di('Copia guardada en tus descargas.');
    };
    $('cp-abrir').onclick = () => $('cp-archivo').click();
    $('cp-archivo').onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      try {
        const N = valida(JSON.parse(await f.text()));
        if (!confirm('Esto reemplaza todo lo que tienes ahora en Compendium por lo que hay en la copia. ¿Continuar?')) return;
        guarda(N); alCambiar(); di('Copia restaurada.');
      } catch { di('Ese archivo no es una copia válida de Compendium. No se cambió nada.'); }
    };
  });
  // Versión y arranque: guarda cuánto tardaron las últimas veces, solo en este teléfono
  const VER = 85, KT = 'compendium-arranques', hist = () => { try { return JSON.parse(localStorage.getItem(KT)) || []; } catch { return []; } };
  const seg = m => (m / 1000).toLocaleString('es-MX', { maximumFractionDigits: 1 }) + ' s';
  window.COMP_LISTA = () => {
    const x = performance.getEntriesByType('navigation')[0], c = navigator.connection;
    const o = { t: Date.now(), v: VER, l: Math.round(performance.now()), r: Math.round(x?.responseEnd || 0), d: Math.round(x?.domInteractive || 0), c: navigator.onLine ? c?.effectiveType || 'si' : 'no', g: navigator.serviceWorker?.controller ? 1 : 0 };
    try { localStorage.setItem(KT, JSON.stringify([o, ...hist()].slice(0, 8))); } catch {}
    const f = () => {
      const $ = i => document.getElementById(i); if (!$('vs-v')) return;
      $('vs-s').textContent = 'Versión ' + VER; $('vs-v').textContent = `Esta vez abrió en ${seg(o.l)}.`;
      $('vs-l').innerHTML = hist().map(h => `<div class="kh"><span>${new Date(h.t).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}, ${h.c === 'no' ? 'sin internet' : 'con internet'}</span><b>${seg(h.l)}</b></div>`).join('');
      $('vs-b').onclick = async () => {
        const di = x => $('vs-e').textContent = x, r = await navigator.serviceWorker?.getRegistration(); if (!r) return di('Aquí no se puede buscar.'); di('Buscando…');
        try { await r.update(); } catch { return di('No hay buena señal. Intenta con wifi.'); }
        const w = r.installing; if (!w) return di('Ya tienes la versión más nueva.'); di('Bajando la versión nueva. Deja la app abierta…');
        w.addEventListener('statechange', () => { if (w.state === 'activated') location.reload(); if (w.state === 'redundant') di('Se cortó la señal. Toca otra vez para seguir donde se quedó.'); });
      };
      $('vs-c').onclick = async () => { const x = `Compendium ${VER}\n${navigator.userAgent}\ndatos ${Math.round((localStorage.getItem('rumbo-datos') || '').length / 1024)} KB, guardados: ${(await caches.keys()).join(' ')}\n` + hist().map(h => `v${h.v} listo ${h.l} | archivo ${h.r} | pagina ${h.d} | red ${h.c} | copia ${h.g}`).join('\n'); try { await navigator.clipboard.writeText(x); $('vs-e').textContent = 'Copiado. Pégalo en el chat.'; } catch { $('vs-e').textContent = x; } };
    };
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', f) : f();
  };
  navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator) {
    // Con versión nueva lista: si acabas de abrir y no has tocado nada, se pone sola; si no, avisa y tú decides
    const sw = navigator.serviceWorker, habia = !!sw.controller; let toco = false, ult = Date.now(), reg = null;
    for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => toco = true, { once: true, capture: true });
    sw.addEventListener('controllerchange', () => {
      if (!habia) return;
      if (!toco && performance.now() < 8000 && !location.search) return location.reload();
      const b = document.getElementById('act-nueva'); if (b) b.hidden = false;
    });
    // Sin esperar al evento load: con mala señal puede tardar muchísimo
    document.addEventListener('DOMContentLoaded', () => setTimeout(() => {
      sw.register('sw.js').then(r => reg = r).catch(() => {});
      sw.ready.then(r => setTimeout(() => r.active?.postMessage('lector'), 5000));
    }, 1500));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && reg && Date.now() - ult > 18e5) { ult = Date.now(); reg.update().catch(() => {}); } });
  }
}
