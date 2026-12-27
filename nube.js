// Guardado automático en un repositorio PRIVADO de GitHub. La llave se queda en este dispositivo.
{
  const L = window.RUMBO_LOCAL, K = 'rumbo-nube', KB = 'rumbo-nube-base', ARCH = 'compendium.json', REPO = 'compendium-datos', VIEJO = { arch: 'rumbo.json', repo: 'rumbo-datos' }; // nombres de cuando la app se llamaba Rumbo
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const $ = i => document.getElementById(i);
  let n = lee(K, null), corre = false, otra = false, reloj = 0, espera = 0, revisado = false;
  if (n?.mal === 404) delete n.mal; // pudo ser solo un cambio de nombre
  const graba = () => localStorage.setItem(K, JSON.stringify(n));
  const a64 = t => { const b = new TextEncoder().encode(t); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
  const de64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const j = JSON.stringify;

  async function api(ruta, op = {}, llave = n.t) {
    let r;
    try { r = await fetch('https://api.github.com' + ruta, { ...op, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + llave } }); }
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
      await subeMedios();
    } catch (e) {
      if (!n) return;
      if ([401, 403, 404, 'publico', 'archivo'].includes(e.st)) { n.mal = e.st; graba(); }
      else { espera = Math.min(300, (espera || 10) * 2); clearTimeout(reloj); reloj = setTimeout(sincroniza, espera * 1000); }
    } finally { corre = false; pinta(); if (otra && n && !n.mal) programa(); }
  }
  // Fotos, audios y videos: cada uno es un archivo en medios/. Se suben después de los datos, de uno en uno
  const KM = 'compendium-subidos', b64 = b => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.slice(f.result.indexOf(',') + 1)); f.onerror = () => no({ st: 0 }); f.readAsDataURL(b); });
  const cont = r => `/repos/${n.repo}/contents/${r}`;
  async function subeMedios() {
    const M = window.COMP_MEDIOS; if (!M || !n) return;
    const X = L.datos(), l = [...Object.values(X.diario || {}).flatMap(x => x.fotos || []), ...Object.values(X.notas || {}).flatMap(x => x.med || [])], ya = lee(KM, {});
    const tira = lee('compendium-tira', []);
    for (const r of [...tira]) {
      try { const f = await api(cont(r)); await api(cont(r), { method: 'DELETE', body: j({ message: 'Archivo quitado', sha: f.sha }) }); } catch (e) { if (e.st !== 404) throw e; }
      tira.shift(); localStorage.setItem('compendium-tira', j(tira));
    }
    const faltan = l.filter(r => !ya[r.id] && r.s <= M.max), datos = navigator.connection?.type === 'cellular';
    for (const [i, r] of faltan.entries()) {
      if (otra || !n) return;
      if (datos && r.s > 5e6) continue; // los pesados esperan a tener wifi
      const o = await M.lee(r.id).catch(() => null); if (!o) continue;
      pinta(`Subiendo archivos, ${i + 1} de ${faltan.length}…`);
      const ruta = M.ruta(r);
      try { await api(cont(ruta), { method: 'PUT', body: j({ message: 'Archivo agregado', content: await b64(o.b) }) }); }
      catch (e) { if (e.st === 409) throw { st: 0 }; if (e.st !== 422) throw e; try { await api(cont(ruta)); } catch (x) { if (x.st === 404) continue; throw x; } } // 422: ya estaba
      ya[r.id] = 1; localStorage.setItem(KM, j(ya));
    }
  }
  window.COMP_NUBE = {
    async trae(ruta, tipo) {
      if (!n || n.mal) return null;
      let f; try { f = await api(cont(ruta)); } catch (e) { if (e.st === 404) return null; throw e; }
      const t = (f.content || (await api(`/repos/${n.repo}/git/blobs/${f.sha}`)).content).replace(/\s/g, '');
      return (await fetch(`data:${tipo};base64,${t}`)).blob();
    },
    tira(ruta) { if (!n) return; const t = lee('compendium-tira', []); if (!t.includes(ruta)) localStorage.setItem('compendium-tira', j([...t, ruta])); },
  };
  function programa() { if (!n) return; n.pend = true; graba(); pinta(); clearTimeout(reloj); reloj = setTimeout(sincroniza, 3000); }

  const MAL = { 401: 'La llave venció o no es válida. Crea otra y conéctala de nuevo.', 403: 'GitHub no dejó guardar. Revisa que la llave tenga permiso de escritura en Contents.', 404: 'No encuentro tu espacio privado. Revisa que la llave tenga acceso a compendium-datos.', publico: 'Tu espacio privado es público. Ponlo en privado para no exponer tu diario y conéctalo de nuevo.', archivo: 'El archivo de la nube está dañado. No lo toqué. Tus datos siguen en este dispositivo.' };
  function pinta(t) {
    if (!$('nb-estado')) return;
    const on = !!n && !n.mal;
    $('nb-pasos').hidden = on; $('nb-on').hidden = !on;
    $('nb-estado').textContent = t || (!n ? 'Tus cambios se guardan solos en este dispositivo. Conecta la nube para tenerlos también en GitHub, gratis.' : n.mal ? MAL[n.mal] : n.pend ? 'Hay cambios por subir. Se guardarán en cuanto haya internet.' : `Todo guardado en la nube. Última vez: ${new Date(n.hora).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })}`);
    $('nb-alerta').hidden = !n?.mal; $('cf-ns').textContent = !n ? 'Apagado' : n.mal ? 'Detenido' : n.pend ? 'Por subir' : 'Activo';
  }
  document.addEventListener('DOMContentLoaded', () => {
    pinta();
    $('nb-form').addEventListener('submit', async e => {
      e.preventDefault();
      const t = $('nb-llave').value.trim(); if (!t) return pinta('Pega tu llave para conectar.');
      const b = $('nb-ok'); b.disabled = true; pinta('Conectando…');
      try {
        const repo = await busca((await api('/user', {}, t)).login, t);
        n = { t, repo, sha: null, hora: 0, pend: true }; localStorage.removeItem(KB); graba(); revisado = true; localStorage.removeItem(KM); $('nb-llave').value = '';
        await sincroniza();
      } catch (x) { pinta(x.st === 0 ? 'Sin internet. Intenta otra vez.' : MAL[x.st] || 'No se pudo conectar. Intenta otra vez.'); }
      b.disabled = false;
    });
    $('nb-ya').onclick = sincroniza;
    $('nb-off').onclick = () => { if (!confirm('Compendium dejará de guardar en la nube. Tus datos se quedan en este dispositivo y en GitHub. ¿Desconectar?')) return; n = null; clearTimeout(reloj); localStorage.removeItem(K); localStorage.removeItem(KB); pinta(); };
    sincroniza();
  });
  L.alCambiar(programa);
  addEventListener('online', () => { espera = 0; sincroniza(); });
  document.addEventListener('visibilitychange', () => { if (n && (document.hidden ? n.pend : n.pend || Date.now() - n.hora > 6e4)) sincroniza(); });
}
