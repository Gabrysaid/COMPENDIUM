// Guardado automático en un repositorio PRIVADO de GitHub. La llave se queda en este dispositivo.
{
  const L = window.RUMBO_LOCAL, K = 'rumbo-nube', KB = 'rumbo-nube-base', ARCH = 'compendium.json', REPO = 'compendium-datos', VIEJO = { arch: 'rumbo.json', repo: 'rumbo-datos' }; // nombres de cuando la app se llamaba Rumbo
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const $ = i => document.getElementById(i);
  let n = lee(K, null), corre = false, otra = false, reloj = 0, espera = 0, revisado = false;
  if (n?.mal === 404) delete n.mal; // pudo ser solo un cambio de nombre
  const graba = () => localStorage.setItem(K, JSON.stringify(n));

  // Lo que vive fuera de los datos principales también se respalda, en extras.json: ruletas, Descubre, juegos, ajustes y el avance de tus libros.
  // Nunca se suben llaves ni contraseñas: la de GitHub, la de la IA, la sesión de Google y la del diario se quedan aquí
  const KX = 'compendium-extras', KA = 'compendium-aplica', KF = 'compendium-lib-fuera', EXT = 'extras.json', CLAVES = ['compendium-ruleta', 'compendium-descubre', 'compendium-juegos', 'compendium-estante', 'compendium-papel', 'compendium-grafica', 'compendium-separadas', 'compendium-dibujo', 'compendium-anim', 'compendium-ayudas', 'compendium-libros-nube', 'rumbo-tema', 'rumbo-modo', 'rumbo-letrero', 'rumbo-nivel', 'rumbo-unid', 'rumbo-calc', 'rumbo-calculos', 'rumbo-cal', 'rumbo-cta', 'rumbo-pomo-t', 'rumbo-pomo-son', 'rumbo-entreno', 'rumbo-analisis', 'rumbo-ult-animo', 'rumbo-diario-b'];
  const hz = t => { let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = a * 33 ^ c; b = b * 31 ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  // Lo que llegó de la nube se pone antes de que cargue el resto de la app, para que nadie lo pise
  try {
    const A = lee(KA, null);
    if (A) {
      const X = { k: {}, l: {}, ...lee(KX, {}) };
      for (const k of CLAVES) if (A[k]) { const v = localStorage.getItem(k); if (A[k].f || v === null || X.k[k]?.h === hz(v)) { localStorage.setItem(k, A[k].v); X.k[k] = { h: hz(A[k].v), t: A[k].t }; } }
      localStorage.setItem(KX, JSON.stringify(X)); localStorage.removeItem(KA);
    }
  } catch {}
  let toco = false, bajoEx = false, urge = false, relEx = 0; for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => toco = true, { once: true, capture: true });
  const a64 = t => { const b = new TextEncoder().encode(t); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
  const de64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const j = JSON.stringify;

  async function api(ruta, op = {}, llave = n.t) {
    let r;
    try { r = await fetch('https://api.github.com' + ruta, { signal: AbortSignal.timeout(180000), ...op, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + llave } }); }
    catch { throw { st: 0 }; }
    if (!r.ok) throw { st: r.status };
    return r.json();
  }
  // Encuentra el espacio con su nombre nuevo o con el viejo. GitHub dice cómo se llama hoy
  async function busca(d, llave) {
    let r;
    for (const x of [REPO, VIEJO.repo]) try { r = await api(`/repos/${d}/${x}`, {}, llave); break; } catch (e) { if (e.st !== 404 || x === VIEJO.repo) throw e; }
    if (!r.private) throw { st: 'publico' };
    return r.full_name;
  }
  async function baja() {
    let f, v = false;
    try { f = await api(`/repos/${n.repo}/contents/${ARCH}`); } catch (e) {
      if (e.st !== 404) throw e;
      try { f = await api(`/repos/${n.repo}/contents/${VIEJO.arch}`); v = true; } catch (e) { if (e.st === 404) return null; throw e; }
    }
    const t = f.content || (await api(`/repos/${n.repo}/git/blobs/${f.sha}`)).content;
    let datos; try { datos = L.valida(JSON.parse(de64(t))); } catch { throw { st: 'archivo' }; }
    return { sha: v ? undefined : f.sha, datos };
  }
  // Compara contra la última versión sincronizada para saber qué cambió cada lado
  function fusiona(B, A, R) {
    const N = {};
    for (const t of L.TABLAS) {
      const b = B[t] || {}, a = A[t] || {}, r = R[t] || {}, o = {};
      for (const i of new Set([...Object.keys(r), ...Object.keys(a)])) {
        const x = j(a[i]), y = j(r[i]), z = j(b[i]);
        let v = x === z ? r[i] : a[i];
        if (x !== z && y !== z && a[i] && r[i] && t === 'habitos') {
          const s = new Set(b[i]?.hechos || []), h = new Set(r[i].hechos);
          a[i].hechos.forEach(d => s.has(d) || h.add(d)); s.forEach(d => a[i].hechos.includes(d) || h.delete(d));
          v = { ...a[i], hechos: [...h].sort() };
        } else if (x !== z && y !== z && !a[i]) v = r[i]; // borrado aquí, editado allá: se conserva
        if (v) o[i] = v;
      }
      if (Object.keys(o).length) N[t] = o;
    }
    return N;
  }
  const igual = (a, b) => L.TABLAS.every(t => { const x = a[t] || {}, y = b[t] || {}, k = Object.keys(x); return k.length === Object.keys(y).length && k.every(i => j(x[i]) === j(y[i])); });

  async function sincroniza() {
    if (!n || n.mal) return;
    if (corre) { otra = true; return; }
    corre = true; clearTimeout(reloj); pinta('Guardando en la nube…');
    try {
      if (!revisado) { n.repo = await busca(n.repo.split('/')[0]); graba(); revisado = true; }
      for (let i = 0; i < 6; i++) {
        otra = false;
        const r = await baja();
        if (r && r.sha !== n.sha) { const m = fusiona(lee(KB, {}), L.datos(), r.datos); if (!igual(m, L.datos())) L.pon(m); }
        const S = L.datos(); let sha = r?.sha;
        if (!r?.sha || !igual(S, r.datos)) {
          try { sha = (await api(`/repos/${n.repo}/contents/${ARCH}`, { method: 'PUT', body: j({ message: 'Guardado automático', content: a64(j({ app: 'compendium', version: 1, datos: S })), ...(sha ? { sha } : {}) }) })).content.sha; }
          catch (e) { if (e.st === 409 || e.st === 422) continue; throw e; }
        }
        if (!n) return;
        n.sha = sha; n.hora = Date.now(); localStorage.setItem(KB, j(S));
        n.pend = !igual(S, L.datos()); graba();
        if (!n.pend) break;
      }
      espera = 0;
      if (await sincExtras(urge)) return;
      await subeMedios(); await subeLibros(); await bajaTodo();
    } catch (e) {
      if (!n) return;
      if ([401, 403, 404, 'publico', 'archivo'].includes(e.st)) { n.mal = e.st; graba(); }
      else { espera = Math.min(300, (espera || 10) * 2); clearTimeout(reloj); reloj = setTimeout(sincroniza, espera * 1000); }
    } finally { corre = false; pinta(); if (otra && n && !n.mal) programa(); }
  }
  // Devuelve true si va a recargar la app para mostrar lo que trajo de la nube
  async function sincExtras(fuerza) {
    const X = { k: {}, l: {}, ...lee(KX, {}) }, ini = !!X.ini, B = window.COMP_LIBROS, H = Date.now(), A = {}, AL = {}, guarda = () => localStorage.setItem(KX, j(X));
    for (const k of CLAVES) {
      const v = localStorage.getItem(k); if (v === null) continue;
      const h = hz(v), x = X.k[k]; if (!x) X.k[k] = { h, t: ini ? H : 1 }; else if (x.h !== h) X.k[k] = { h, t: H }; // la primera vez en un teléfono gana la nube
      A[k] = { v, t: X.k[k].t };
    }
    const libros = B ? await B.todos().catch(() => null) : null, fuera = lee(KF, []);
    if (libros) {
      for (const { portada, ...m } of libros) { const h = hz(j(m)), x = X.l[m.id]; X.l[m.id] = !x ? { h, t: Math.max(1, m.ts || 1, m.leido || 1) } : x.q || x.h !== h ? { h, t: H } : x; AL[m.id] = { m, t: X.l[m.id].t }; }
      for (const f of fuera) if (!AL[f.id]) { if (!X.l[f.id]?.q) X.l[f.id] = { q: 1, t: H }; AL[f.id] = { q: 1, t: X.l[f.id].t }; }
    }
    const sig = hz(j([X.k, X.l]));
    if (ini && bajoEx && X.sig === sig && fuerza !== true) { guarda(); urge = false; return false; }
    const falta = 3e5 - (H - (X.hora || 0)); clearTimeout(relEx);
    if (ini && bajoEx && !fuerza && falta > 0) { guarda(); relEx = setTimeout(sincroniza, falta + 500); return false; } // los ajustes se juntan y suben cada 5 minutos, o al cerrar la app
    let R = { k: {}, l: {} }, sha;
    try { const f = await api(cont(EXT)); sha = f.sha; const x = JSON.parse(de64(f.content || (await api(`/repos/${n.repo}/git/blobs/${f.sha}`)).content)); R = { k: x.k || {}, l: x.l || {} }; } catch (e) { if (e.st !== undefined && e.st !== 404) throw e; }
    const O = { app: 'compendium-extras', k: { ...R.k }, l: { ...R.l } }, P = {}; let mueve = false;
    for (const k of CLAVES) {
      const a = A[k], b = R.k[k]; if (!a && !b) continue;
      if (b && typeof b.v === 'string' && (!a || !ini || b.t > a.t)) { if (!a || a.v !== b.v) P[k] = { v: b.v, t: b.t, f: !ini || !a }; else X.k[k].t = b.t; } else if (a) O.k[k] = a;
    }
    if (libros) for (const id of new Set([...Object.keys(AL), ...Object.keys(R.l)])) {
      const a = AL[id], b = R.l[id];
      if (b && (!a || b.t > a.t)) {
        if (b.q) { if (a?.m) { await B.quita(id); mueve = true; } X.l[id] = { q: 1, t: b.t }; }
        else if (b.m && B.leyendo() !== id) { const por = libros.find(l => l.id === id)?.portada || await window.COMP_NUBE.trae(`libros/${id}.jpg`, 'image/jpeg'); await B.pon({ ...b.m, portada: por }); X.l[id] = { h: hz(j(b.m)), t: b.t }; mueve = true; }
      } else if (a) O.l[id] = a;
    }
    if (j([O.k, O.l]) !== j([R.k, R.l])) try { await api(cont(EXT), { method: 'PUT', body: j({ message: 'Guardado automático', content: a64(j(O)), ...(sha ? { sha } : {}) }) }); } catch (e) { throw e.st === 409 || e.st === 422 ? { st: 0 } : e; }
    if (fuera.length) { const ya = lee(KM, {}); for (const f of fuera) { if (ya['p' + f.id]) window.COMP_NUBE.tira(`libros/${f.id}.jpg`); if (ya['l' + f.id]) window.COMP_NUBE.tira(`libros/${f.id}.pdf`, f.s); delete ya['p' + f.id]; delete ya['l' + f.id]; } localStorage.setItem(KM, j(ya)); localStorage.setItem(KF, j(lee(KF, []).filter(x => !fuera.some(f => f.id === x.id)))); }
    X.ini = 1; X.hora = H; X.sig = hz(j([X.k, X.l])); guarda(); bajoEx = true; urge = false;
    if (mueve) B.pinta();
    const nuevo = n?.nuevo; if (n) { delete n.nuevo; graba(); }
    if (Object.keys(P).length) { localStorage.setItem(KA, j(P)); if (nuevo || !toco) { location.reload(); return true; } } // si ya la estás usando, se aplica la próxima vez que la abras
    return false;
  }

  // Fotos, fondos, audios, videos y dibujos: cada uno es un archivo en medios/. Se suben después de los datos, de uno en uno
  const KM = 'compendium-subidos', b64 = b => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.slice(f.result.indexOf(',') + 1)); f.onerror = () => no({ st: 0 }); f.readAsDataURL(b); });
  const cont = r => `/repos/${n.repo}/contents/${r}`, celular = () => navigator.connection?.type === 'cellular', libNube = () => localStorage.getItem('compendium-libros-nube') === '1', noHay = new Set();
  // GitHub no acepta archivos enormes: lo que pasa de 40 MB va en partes
  const partes = (ruta, s) => s > 4e7 ? Array.from({ length: Math.ceil(s / 3e7) }, (_, i) => `${ruta}.${i + 1}`) : [ruta];
  const refs = () => { const X = L.datos(), l = [...Object.values(X.diario || {}).flatMap(x => x.fotos || []), ...Object.values(X.notas || {}).flatMap(x => [...(x.med || []), ...(x.fon ? [{ id: x.fon.id, m: 'image/jpeg', t: 'foto', s: 0, d: 0 }] : [])]), ...(lee('rumbo-diario-b', null)?.f || [])]; return [...new Map(l.map(r => [r.id, r])).values()]; };
  async function sube(ruta, b) {
    const l = partes(ruta, b.size);
    for (const [i, p] of l.entries()) {
      if (l.length > 1) try { await api(cont(p)); continue; } catch (e) { if (e.st !== 404) throw e; } // esa parte ya estaba
      try { await api(cont(p), { method: 'PUT', body: j({ message: 'Archivo agregado', content: await b64(l.length > 1 ? b.slice(i * 3e7, (i + 1) * 3e7) : b) }) }); }
      catch (e) { if (e.st === 409) throw { st: 0 }; if (e.st !== 422) throw e; try { await api(cont(p)); } catch (x) { if (x.st === 404) return false; throw x; } } // 422: ya estaba
    }
    return true;
  }
  async function subeMedios() {
    const M = window.COMP_MEDIOS; if (!M || !n) return;
    const ya = lee(KM, {}), marca = k => { ya[k] = 1; localStorage.setItem(KM, j(ya)); };
    const tira = lee('compendium-tira', []);
    for (const r of [...tira]) {
      try { const f = await api(cont(r)); await api(cont(r), { method: 'DELETE', body: j({ message: 'Archivo quitado', sha: f.sha }) }); } catch (e) { if (e.st !== 404) throw e; }
      tira.shift(); localStorage.setItem('compendium-tira', j(tira));
    }
    const faltan = refs().filter(r => !ya[r.id] || r.dib && !ya['t' + r.id]); n.falta = 0;
    for (const [i, r] of faltan.entries()) {
      if (otra || !n) return;
      const o = await M.lee(r.id).catch(() => null); if (!o?.b) continue;
      if (celular() && !ya[r.id] && o.b.size > 5e6) { n.falta++; graba(); continue; } // los pesados esperan a tener wifi
      pinta(`Subiendo archivos, ${i + 1} de ${faltan.length}…`);
      if (!ya[r.id]) { if (!await sube(M.ruta(r), o.b)) continue; marca(r.id); }
      if (r.dib) { if (o.tr && !await sube(M.trazos(r), new Blob([j(o.tr)]))) continue; marca('t' + r.id); }
    }
    graba();
  }
  async function subeLibros() {
    const B = window.COMP_LIBROS; if (!B || !n) return;
    const ya = lee(KM, {}), marca = k => { ya[k] = 1; localStorage.setItem(KM, j(ya)); };
    for (const l of await B.todos().catch(() => [])) {
      if (otra || !n) return;
      if (!ya['p' + l.id] && l.portada && await sube(`libros/${l.id}.jpg`, l.portada)) marca('p' + l.id);
      if (!libNube() || ya['l' + l.id]) continue;
      const b = await B.archivo(l.id).catch(() => null); if (!b) continue;
      if (celular() && b.size > 5e6) { n.falta = (n.falta || 0) + 1; graba(); continue; }
      pinta(`Subiendo "${l.nombre}"…`); if (await sube(`libros/${l.id}.pdf`, b)) marca('l' + l.id);
    }
  }
  // Deja en el teléfono lo que solo está en la nube, para usarlo sin internet
  async function bajaTodo() {
    const M = window.COMP_MEDIOS, B = window.COMP_LIBROS; if (!M || !n) return;
    const hay = new Set(await M.ids().catch(() => [])), l = refs().filter(r => !hay.has(r.id) && !noHay.has(r.id) && !(celular() && r.s > 5e6)), ya = lee(KM, {});
    for (const [i, r] of l.entries()) {
      if (otra || !n) return;
      pinta(`Bajando archivos a tu teléfono, ${i + 1} de ${l.length}…`);
      if (await M.trae(r)) { ya[r.id] = 1; localStorage.setItem(KM, j(ya)); } else noHay.add(r.id);
    }
    if (!B || !libNube()) return;
    const con = new Set(await B.ids().catch(() => []));
    for (const x of await B.todos().catch(() => [])) {
      if (otra || !n) return; if (con.has(x.id) || noHay.has(x.id) || celular() && x.tam > 5e6) continue;
      pinta(`Bajando "${x.nombre}"…`); const b = await window.COMP_NUBE.trae(`libros/${x.id}.pdf`, 'application/pdf', x.tam);
      if (b) { await B.mete(x, b); ya['l' + x.id] = 1; localStorage.setItem(KM, j(ya)); B.pinta(); } else noHay.add(x.id);
    }
  }
  window.COMP_NUBE = {
    on: () => !!n && !n.mal,
    async trae(ruta, tipo, s = 0) {
      if (!n || n.mal) return null;
      const l = [];
      for (const p of partes(ruta, s)) {
        let f; try { f = await api(cont(p)); } catch (e) { if (e.st === 404) return null; throw e; }
        const t = (f.content || (await api(`/repos/${n.repo}/git/blobs/${f.sha}`)).content).replace(/\s/g, '');
        l.push(await (await fetch(`data:${tipo};base64,${t}`)).blob());
      }
      return l.length > 1 ? new Blob(l, { type: tipo }) : l[0];
    },
    tira(ruta, s = 0) { if (!n) return; const t = lee('compendium-tira', []); localStorage.setItem('compendium-tira', j([...new Set([...t, ...partes(ruta, s)])])); },
    libroFuera(l) { localStorage.setItem(KF, j([...lee(KF, []).filter(x => x.id !== l.id), { id: l.id, s: l.tam }])); if (n) { urge = true; programa(); } },
    libroVuelve(id) { localStorage.setItem(KF, j(lee(KF, []).filter(x => x.id !== id))); const t = lee('compendium-tira', []); if (t.length) localStorage.setItem('compendium-tira', j(t.filter(x => !x.startsWith(`libros/${id}.`)))); if (n) { urge = true; programa(); } },
    ya: () => { if (n) { urge = true; programa(); } },
  };
  function programa() { if (!n) return; n.pend = true; graba(); pinta(); clearTimeout(reloj); reloj = setTimeout(sincroniza, 3000); }

  const MAL = { 401: 'La llave venció o no es válida. Crea otra y conéctala de nuevo.', 403: 'GitHub no dejó guardar. Revisa que la llave tenga permiso de escritura en Contents.', 404: 'No encuentro tu espacio privado. Revisa que la llave tenga acceso a compendium-datos.', publico: 'Tu espacio privado es público. Ponlo en privado para no exponer tu diario y conéctalo de nuevo.', archivo: 'El archivo de la nube está dañado. No lo toqué. Tus datos siguen en este dispositivo.' };
  function pinta(t) {
    if (!$('nb-estado')) return;
    const on = !!n && !n.mal;
    $('nb-pasos').hidden = on; $('nb-on').hidden = !on;
    $('nb-estado').textContent = t || (!n ? 'Tus cambios se guardan solos en este dispositivo. Conecta la nube para tenerlos también en GitHub, gratis.' : n.mal ? MAL[n.mal] : n.pend ? 'Hay cambios por subir. Se guardarán en cuanto haya internet.' : `Todo guardado en la nube. Última vez: ${new Date(n.hora).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })}${n.falta ? `. ${n.falta === 1 ? 'Falta 1 archivo pesado: se sube' : `Faltan ${n.falta} archivos pesados: se suben`} con wifi.` : ''}`);
    $('nb-cl').hidden = !on || !window.PasswordCredential; $('nb-alerta').hidden = !n?.mal; $('cf-ns').textContent = !n ? 'Apagado' : n.mal ? 'Detenido' : n.pend ? 'Por subir' : 'Activo';
  }
  document.addEventListener('DOMContentLoaded', () => {
    pinta();
    $('nb-form').addEventListener('submit', async e => {
      e.preventDefault();
      const t = $('nb-llave').value.trim(); if (!t) return pinta('Pega tu llave para conectar.');
      const b = $('nb-ok'); b.disabled = true; pinta('Conectando…');
      try {
        const repo = await busca((await api('/user', {}, t)).login, t);
        n = { t, repo, sha: null, hora: 0, pend: true, nuevo: true }; localStorage.removeItem(KX); localStorage.removeItem(KA); bajoEx = false; localStorage.removeItem(KB); graba(); revisado = true; localStorage.removeItem(KM); $('nb-llave').value = '';
        await sincroniza();
      } catch (x) { pinta(x.st === 0 ? 'Sin internet. Intenta otra vez.' : MAL[x.st] || 'No se pudo conectar. Intenta otra vez.'); }
      b.disabled = false;
    });
    $('nb-ya').onclick = async () => { if (n && !n.mal) { urge = true; noHay.clear(); } await sincroniza(); };
    // Si borras la app, la llave se va con ella. El administrador de contraseñas del teléfono la puede recordar
    $('nb-cl').onclick = async () => { try { await navigator.credentials.store(new PasswordCredential({ id: 'Compendium', name: 'Compendium', password: n.t })); } catch { pinta('Tu navegador no pudo guardar la llave.'); } };
    $('nb-off').onclick = () => { if (!confirm('Compendium dejará de guardar en la nube. Tus datos se quedan en este dispositivo y en GitHub. ¿Desconectar?')) return; n = null; clearTimeout(reloj); localStorage.removeItem(K); localStorage.removeItem(KB); pinta(); };
    sincroniza();
  });
  L.alCambiar(programa);
  addEventListener('online', () => { espera = 0; sincroniza(); });
  document.addEventListener('visibilitychange', () => { if (n && (document.hidden ? n.pend : n.pend || Date.now() - n.hora > 6e4)) sincroniza(); else if (n && !n.mal && document.hidden && !corre) { corre = true; sincExtras('cierre').catch(() => {}).finally(() => { corre = false; if (otra) programa(); }); } });
}
