// Conexión con una o varias cuentas de Google Calendar. Hay dos formas: el permiso de Google, que dura una hora,
// y el conector propio (c.liga, ver calendario-conector.txt), que no vence. Todo se queda en este dispositivo.
{
  const K = 'rumbo-google', KE = 'rumbo-google-ev', RAIZ = 'https://www.googleapis.com/calendar/v3/', API = RAIZ + 'calendars/primary/events', L = window.RUMBO_LOCAL;
  const PERM = ['https://www.googleapis.com/auth/calendar.readonly', 'https://www.googleapis.com/auth/calendar.events.owned'];
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const $ = i => document.getElementById(i), j = JSON.stringify, dos = n => String(n).padStart(2, '0');
  // g.cuentas: una por correo. g.principal: la que recibe los eventos de Compendium.
  let g = lee(K, null), evs = lee(KE, {}), corre = false, otra = false, reloj = 0, aviso = '';
  if (g?.cid) { const { cid, correo = '', hora = 0, mapa = {}, borrar = [] } = g; g = { v: 2, principal: correo, cuentas: [{ cid, correo, tok: '', exp: 0, hora, mapa, borrar }] }; }
  if (!Array.isArray(g?.cuentas)) g = { v: 2, principal: '', cuentas: [] };
  if (Array.isArray(evs)) evs = {};
  const graba = () => localStorage.setItem(K, j(g));
  const grabaEv = () => { try { localStorage.setItem(KE, j(evs)); } catch { localStorage.removeItem(KE); } };
  const vale = c => !!c.liga || !!c.tok && c.exp > Date.now() + 30000, corto = c => c.correo.split('@')[1]?.startsWith('gmail') ? 'Gmail' : /(^|\.)tec\.mx$/.test(c.correo.split('@')[1] || '') ? 'Tec' : c.correo.split('@')[0] || 'Google';
  const dia = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`, hora = d => `${dos(d.getHours())}:${dos(d.getMinutes())}`;
  const suma = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return dia(d); };
  const idG = i => 'rumbo' + [...new TextEncoder().encode(i)].map(b => b.toString(16).padStart(2, '0')).join('');
  const esc = t => String(t).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);
  const DE = { 1: 2, 2: 4, 3: 2, 4: 1, 5: 3, 6: 5, 7: 0, 8: 2, 9: 0, 10: 4, 11: 1 }, A = ['7', '4', '3', '5', '10', '6'];

  async function api(c, url, op = {}) {
    let r;
    try { r = await fetch(url, { signal: AbortSignal.timeout(30000), ...op, cache: 'no-store', headers: { Authorization: 'Bearer ' + c.tok, ...(op.body ? { 'Content-Type': 'application/json' } : {}) } }); }
    catch { throw { st: 0 }; }
    if (!r.ok) { const e = await r.json().catch(() => null); throw { st: r.status, por: e?.error?.errors?.[0]?.reason || '', msg: e?.error?.message || '' }; }
    return r.status === 204 ? null : r.json();
  }
  // Un evento de Google pasa a uno o varios días de Compendium
  function traduce(x, c, base) {
    if (!x.start || x.status === 'cancelled' || x.eventType === 'workingLocation' || x.attendees?.some(a => a.self && a.responseStatus === 'declined')) return [];
    const b = { titulo: x.summary || 'Sin título', nota: x.location || '', color: DE[x.colorId] ?? base, rep: '', dias: [], menos: [], hasta: '', ts: 0, g: x.htmlLink, u: (x.iCalUID || x.id) + (x.start.dateTime ? new Date(x.start.dateTime).getTime() : x.start.date) }, o = [];
    const mete = (d, ini, fin) => o.push({ ...b, id: `g:${c.correo}:${x.id}:${d}`, dia: d, ini, fin });
    if (x.start.date) { for (let d = x.start.date, i = 0; i < 366 && (i === 0 || d < x.end.date); i++, d = suma(d, 1)) mete(d, '', ''); return o; }
    const a = new Date(x.start.dateTime), f = new Date(x.end.dateTime), ult = dia(f);
    for (let d = dia(a), i = 0; i < 366 && d <= ult; i++, d = suma(d, 1)) {
      const ini = i ? '00:00' : hora(a), fin = d === ult ? hora(f) : '23:59';
      if (i && fin === '00:00') break;
      mete(d, ini, fin);
    }
    return o;
  }
  function cuerpo(e) {
    const b = window.RUMBO_CAL.base(e); if (!b) return null;
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone, t = !!e.ini, c = s => s.replace(/-/g, '');
    const en = (d, h) => t ? { dateTime: `${d}T${h}:00`, timeZone: z, date: null } : { date: d, dateTime: null, timeZone: null };
    const rec = b.regla ? [b.regla, ...b.menos.map(d => t ? `EXDATE;TZID=${z}:${c(d)}T${e.ini.replace(':', '')}00` : `EXDATE;VALUE=DATE:${c(d)}`)] : [];
    return { summary: e.titulo, location: e.nota || '', colorId: A[e.color] || '7', status: 'confirmed', start: en(b.dia, e.ini), end: en(t ? b.dia : suma(b.dia, 1), e.fin), recurrence: rec, extendedProperties: { private: { rumbo: '1' } } };
  }
  async function sube(c) {
    const D = L.datos().eventos || {}, mia = c.correo === g.principal;
    // Solo se borra en Google lo que borraste a mano en Compendium, o la copia de una cuenta que ya no es la elegida
    for (const i of [...c.borrar]) {
      if ((!D[i] || !mia) && c.mapa[i]) { try { await api(c, `${API}/${idG(i)}`, { method: 'DELETE' }); } catch (e) { if (e.st !== 404 && e.st !== 410) throw e; } delete c.mapa[i]; }
      c.borrar = c.borrar.filter(x => x !== i); graba();
    }
    let mal = 0;
    if (mia) for (const [i, e] of Object.entries(D)) {
      const b = cuerpo(e); if (!b) continue;
      const s = j(b); if (c.mapa[i] === s) continue;
      const cambia = () => api(c, `${API}/${idG(i)}`, { method: 'PATCH', body: s });
      const nuevo = () => api(c, API, { method: 'POST', body: j({ ...b, id: idG(i), reminders: { useDefault: true } }, (k, v) => v === null ? undefined : v) });
      try {
        try { await (c.mapa[i] ? cambia() : nuevo()); }
        catch (x) { if (c.mapa[i] && x.st === 404) await nuevo(); else if (!c.mapa[i] && x.st === 409) await cambia(); else throw x; }
      } catch (x) { if (x.st === 400) { mal++; continue; } throw x; }
      c.mapa[i] = s; graba();
    }
    return mal;
  }
  async function calendarios(c) {
    const o = []; let p = '';
    do { const r = await api(c, RAIZ + 'users/me/calendarList?maxResults=250' + (p ? '&pageToken=' + encodeURIComponent(p) : '')); o.push(...(r.items || [])); p = r.nextPageToken; } while (p);
    return o;
  }
  async function trae(c) {
    const h = dia(new Date()), o = [], base = g.cuentas.indexOf(c) ? 2 : 0;
    const cs = (await calendarios(c)).filter(x => x.primary || x.selected && !x.hidden && x.accessRole !== 'freeBusyReader');
    for (const k of cs) {
      let p = '';
      try {
        do {
          const q = new URLSearchParams({ singleEvents: 'true', orderBy: 'startTime', maxResults: '2500', timeMin: new Date(suma(h, -60) + 'T00:00:00').toISOString(), timeMax: new Date(suma(h, 365) + 'T00:00:00').toISOString() });
          if (p) q.set('pageToken', p);
          const r = await api(c, `${RAIZ}calendars/${encodeURIComponent(k.id)}/events?${q}`);
          for (const x of r.items || []) if (!x.extendedProperties?.private?.rumbo) o.push(...traduce(x, c, base));
          p = r.nextPageToken;
        } while (p);
      } catch (e) { if (k.primary || ![403, 404].includes(e.st) || /limit|quota/i.test(e.por)) throw e; }
    }
    c.cals = cs.length;
    return o;
  }
  // Con el conector todo va en una sola vuelta: manda lo tuyo y trae lo de Google
  const LIGA = /^https:\/\/script\.google\.com\/(a\/)?macros\/([\w.-]+\/)?s\/[\w-]{20,}\/exec$/, limpio = b => JSON.parse(j(b, (k, v) => v === null ? undefined : v));
  async function pide(liga, ops) {
    const h = dia(new Date()); let r;
    try { r = await (await fetch(liga, { method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(60000), body: j({ ops, min: new Date(suma(h, -60) + 'T00:00:00').toISOString(), max: new Date(suma(h, 365) + 'T00:00:00').toISOString() }) })).json(); }
    catch { throw { st: 0, liga: navigator.onLine }; }
    if (!r?.ok || !r.correo) throw { st: 500, msg: /is not defined/i.test(r?.msg || '') ? 'falta' : r?.msg || '' };
    return r;
  }
  async function porLiga(c) {
    const D = L.datos().eventos || {}, mia = c.correo === g.principal, ops = [], tras = [];
    c.borrar = c.borrar.filter(i => (!D[i] || !mia) && c.mapa[i]);
    for (const i of c.borrar) { ops.push({ t: 'borra', id: idG(i) }); tras.push(() => { delete c.mapa[i]; c.borrar = c.borrar.filter(x => x !== i); }); }
    if (mia) for (const [i, e] of Object.entries(D)) { const b = cuerpo(e), s = b && j(b); if (!b || c.mapa[i] === s) continue; ops.push({ t: 'pon', id: idG(i), e: limpio(b) }); tras.push(() => { c.mapa[i] = s; }); }
    const r = await pide(c.liga, ops.slice(0, 300)); let mal = 0;
    r.hechos.forEach((x, k) => { if (x === 'ok') tras[k](); else if (x === 'mal') mal++; else otra = true; });
    if (ops.length > 300) otra = true;
    if (r.correo !== c.correo) throw { st: 500, msg: 'otra cuenta' };
    const base = g.cuentas.indexOf(c) ? 2 : 0; c.cals = r.cals.length;
    return [mal, r.cals.flatMap(k => k.items.filter(x => !x.extendedProperties?.private?.rumbo).flatMap(x => traduce(x, c, base)))];
  }
  const falla = e => e.liga ? 'No pude entrar a tu conector. Revisa que su acceso diga Cualquier persona.' : e.msg === 'falta' ? 'A tu conector le falta el servicio Google Calendar API (paso 3).' : !e.st ? 'Sin internet. Tus eventos siguen aquí.' : e.por === 'accessNotConfigured' || /has not been used|disabled/i.test(e.msg) ? 'Falta activar Google Calendar API en tu proyecto de Google (paso 1).' : /limit|quota/i.test(e.por) ? 'Google pidió esperar un momento. Intenta en unos minutos.' : e.st === 403 ? 'Google no dio permiso. Toca Actualizar y acepta el calendario.' : `Google no respondió bien (${e.st}). Intenta más tarde.`;
  async function sincroniza() {
    if (!g.cuentas.some(vale)) return pinta();
    if (corre) { otra = true; return; }
    corre = true; otra = false; clearTimeout(reloj); aviso = ''; pinta('Actualizando…');
    for (const c of g.cuentas.filter(vale)) {
      try {
        let mal, o; if (c.liga) [mal, o] = await porLiga(c); else { mal = await sube(c); o = await trae(c); } if (!g.cuentas.includes(c)) continue;
        evs[c.correo] = o; c.hora = Date.now(); if (mal) aviso = `Google no aceptó ${mal === 1 ? 'un evento' : mal + ' eventos'} de Compendium.`;
        graba(); grabaEv();
      } catch (e) {
        if (!g.cuentas.includes(c)) continue;
        if (e.st === 401) { c.tok = ''; graba(); } else aviso = `${corto(c)}: ${falla(e)}`;
      }
    }
    corre = false; window.RUMBO_CAL.pinta(); pinta(); if (otra) programa();
  }
  function programa() { if (!g.cuentas.some(vale)) return pinta(); clearTimeout(reloj); reloj = setTimeout(sincroniza, 2500); }

  let carga = null;
  const libreria = () => carga ??= new Promise((ok, no) => {
    if (window.google?.accounts?.oauth2) return ok();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = () => { carga = null; s.remove(); no(); }; document.head.append(s);
  });
  // Guarda el permiso en la cuenta que la persona eligió de verdad, sea nueva o ya conectada
  async function recibe(cid, r) {
    const t = { cid, correo: '', tok: r.access_token, exp: Date.now() + Number(r.expires_in) * 1000, hora: 0, mapa: {}, borrar: [] };
    pinta('Conectando…');
    try { t.correo = (await calendarios(t)).find(x => x.primary)?.id || ''; } catch (e) { aviso = falla(e); return pinta(); }
    if (!t.correo) { aviso = 'Google no dijo qué cuenta es. Intenta otra vez.'; return pinta(); }
    const c = g.cuentas.find(x => x.correo === t.correo) || g.cuentas.find(x => !x.correo && x.cid === cid);
    if (c) { if (!c.correo && !g.principal) g.principal = t.correo; Object.assign(c, { cid, correo: t.correo, tok: t.tok, exp: t.exp }); } else g.cuentas.push(t);
    if (!g.principal) g.principal = t.correo;
    aviso = ''; graba(); $('gc-id').value = ''; $('gc-det').open = false; sincroniza();
  }
  const clientes = {}; let callado = false, enCurso = false; const intento = new Set();
  async function permiso(cid, correo, solo) {
    callado = !!solo; enCurso = true; setTimeout(() => { enCurso = false; }, 20000);
    try {
      await libreria();
      clientes[cid] ??= google.accounts.oauth2.initTokenClient({
        client_id: cid, scope: PERM.join(' '),
        callback: r => { enCurso = false; if (r.error || !google.accounts.oauth2.hasGrantedAllScopes(r, ...PERM)) { aviso = 'No diste todos los permisos del calendario. Intenta otra vez y marca las casillas.'; return pinta(); } recibe(cid, r); },
        error_callback: e => { enCurso = false; if (callado) return pinta(); aviso = e?.type === 'popup_failed_to_open' ? 'Tu teléfono bloqueó la ventana de Google. Abre Compendium desde Chrome, conecta ahí y vuelve.' : 'Se cerró la ventana de Google antes de terminar.'; pinta(); },
      });
      clientes[cid].requestAccessToken(correo ? { prompt: '', login_hint: correo } : { prompt: 'select_account' });
    } catch { aviso = 'No pude abrir Google. Revisa tu internet e intenta otra vez.'; pinta(); }
  }
  function pinta(t) {
    if (!$('gc-fila')) return;
    const n = g.cuentas, hay = n.length > 0, faltan = n.filter(c => !vale(c)), H = dia(new Date());
    $('gc-fila').hidden = $('gc-si').hidden = !hay; $('ev-g').hidden = hay;
    $('gc-tit').textContent = hay ? 'Conectar otra cuenta' : 'Conectar mi Google';
    const u = Math.min(...n.map(c => c.hora || 0)), h = u && hay ? new Date(u).toLocaleString('es-MX', { ...(dia(new Date(u)) === H ? {} : { day: 'numeric', month: 'short' }), hour: 'numeric', minute: '2-digit', hour12: true }) : '';
    $('gc-hora').textContent = t || aviso || (faltan.length ? (g.toque !== false && faltan.some(c => c.cid && !intento.has(c.correo)) ? 'Google se actualiza con tu primer toque.' : 'Toca Actualizar para traer lo nuevo de Google.') : h ? `Google al día: ${h}` : '');
    $('gc-bs').innerHTML = (faltan.length ? faltan : [null]).map(c => `<button type="button" data-gy="${c ? n.indexOf(c) : ''}"${corre ? ' disabled' : ''}>Actualizar${c && n.length > 1 ? ' ' + esc(corto(c)) : ''}</button>`).join('');
    $('gc-ctas').innerHTML = n.map((c, i) => `<div class="gcc"><span><b>${esc(c.correo || 'Cuenta de Google')}</b><small>${c.liga ? 'Se actualiza sola. ' : ''}${c.hora && c.cals ? `${(evs[c.correo] || []).filter(e => e.dia === H).length} para hoy en ${c.cals === 1 ? '1 calendario' : (c.cals || 0) + ' calendarios'}` : 'Falta actualizar'}</small></span>${c.liga ? '' : `<button type="button" data-gl="${i}">Que se actualice sola</button>`}<button type="button" data-go="${i}" aria-label="Desconectar ${esc(c.correo)}">Quitar</button></div>`).join('');
    $('cf-gs').textContent = !hay ? 'Sin conectar' : n.length === 1 ? '1 cuenta' : n.length + ' cuentas';
    $('gc-pr').hidden = n.length < 2; $('gc-prin').innerHTML = n.map(c => `<option value="${esc(c.correo)}"${c.correo === g.principal ? ' selected' : ''}>${esc(c.correo)}</option>`).join('');
    $('gc-nota').textContent = aviso; $('gc-intro').hidden = hay; $('gc-tw').hidden = !n.some(c => !c.liga); $('gc-toque').checked = g.toque !== false;
  }
  window.RUMBO_GOOGLE = {
    de: d => { const v = new Set(); return g.cuentas.flatMap(c => (evs[c.correo] || []).filter(e => e.dia === d)).filter(e => !v.has(e.u) && v.add(e.u)); },
    busca: i => g.cuentas.flatMap(c => evs[c.correo] || []).find(e => e.id === i),
    borra: i => { let s = false; g.cuentas.forEach(c => { if (c.mapa[i]) { c.borrar.push(i); s = true; } }); if (s) { graba(); programa(); } },
  };
  document.addEventListener('DOMContentLoaded', () => {
    pinta(); if (g.cuentas.length) libreria().catch(() => {});
    $('gc-det').addEventListener('toggle', () => { libreria().catch(() => {}); if (g.cuentas.length && !$('gc-id').value) $('gc-id').value = g.cuentas[0].cid; });
    $('gc-origen').textContent = location.origin;
    $('gc-copia').onclick = async () => { try { await navigator.clipboard.writeText(location.origin); $('gc-copia').textContent = 'Copiada'; } catch { $('gc-copia').textContent = 'Cópiala a mano'; } };
    $('gc-form').addEventListener('submit', e => {
      e.preventDefault(); const v = $('gc-id').value.trim();
      if (/^GOCSPX-/.test(v)) { $('gc-id').value = ''; aviso = 'Ese es el secreto, no el ID. No lo compartas. El ID termina en apps.googleusercontent.com.'; return pinta(); }
      if (!/^\d+-[\w-]+\.apps\.googleusercontent\.com$/.test(v)) { aviso = 'Ese no parece el ID de cliente. Debe terminar en apps.googleusercontent.com.'; return pinta(); }
      aviso = ''; pinta(); permiso(v);
    });
    $('gc-bs').addEventListener('click', e => { const b = e.target.closest('[data-gy]'); if (!b) return; aviso = ''; const c = g.cuentas[b.dataset.gy]; c && b.dataset.gy !== '' ? permiso(c.cid, c.correo) : sincroniza(); });
    $('gc-ctas').addEventListener('click', e => {
      const c = g.cuentas[e.target.closest('[data-go]')?.dataset.go]; if (!c) return;
      if (!confirm(`Los eventos de ${c.correo || 'esta cuenta'} dejarán de verse en Compendium. En Google no se borra nada. ¿Quitar?`)) return;
      if (!c.liga && vale(c)) try { google.accounts.oauth2.revoke(c.tok, () => {}); } catch {}
      g.cuentas = g.cuentas.filter(x => x !== c); delete evs[c.correo]; if (g.principal === c.correo) g.principal = g.cuentas[0]?.correo || '';
      aviso = ''; graba(); grabaEv(); pinta(); window.RUMBO_CAL.pinta(); programa();
    });
    $('gc-toque').onchange = e => { g.toque = e.target.checked; graba(); };
    $('gc-ctas').addEventListener('click', e => { if (!e.target.closest('[data-gl]')) return; $('gl-det').open = true; $('gl-det').scrollIntoView({ block: 'start' }); });
    $('gl-copia').onclick = async () => { try { const t = await (await fetch('calendario-conector.txt')).text(); await navigator.clipboard.writeText(t); $('gl-copia').textContent = 'Código copiado'; } catch { $('gl-copia').textContent = 'No se pudo, abre la liga de abajo'; } };
    $('gl-form').addEventListener('submit', async e => {
      e.preventDefault(); const v = $('gl-url').value.trim(), di = t => { $('gl-e').textContent = t; };
      if (!LIGA.test(v)) return di('Esa no parece la liga del conector. Empieza con https://script.google.com y termina en /exec.');
      di('Conectando… puede tardar unos segundos.'); $('gl-ok').disabled = true;
      try {
        const r = await pide(v, []); let c = g.cuentas.find(x => x.correo === r.correo);
        if (c) { c.liga = v; c.tok = ''; c.exp = 0; } else { c = { cid: '', correo: r.correo, tok: '', exp: 0, hora: 0, mapa: {}, borrar: [], liga: v }; g.cuentas.push(c); }
        if (!g.principal) g.principal = r.correo;
        aviso = ''; graba(); $('gl-url').value = ''; $('gl-det').open = false; di(`Listo: ${r.correo} ya se actualiza sola.`); sincroniza();
      } catch (x) { di(falla(x)); }
      $('gl-ok').disabled = false;
    });
    // Sin conector: el permiso vencido se renueva con tu primer toque, porque Google solo abre su ventana si tocas algo
    document.addEventListener('click', e => {
      if (!e.isTrusted || g.toque === false || enCurso || !navigator.onLine || !window.google?.accounts?.oauth2 || e.target.closest('[data-gy],a,[data-qe]') || !e.target.closest('#nav,#v-hoy,#v-calendario,#ev-ok')) return;
      const c = g.cuentas.find(x => !vale(x) && x.cid && x.correo && !intento.has(x.correo)); if (!c) return;
      intento.add(c.correo); permiso(c.cid, c.correo, true);
    }, true);
    setInterval(() => { if (!document.hidden) sincroniza(); g.cuentas.forEach(c => { if (vale(c)) intento.delete(c.correo); }); }, 3e5);
    $('gc-prin').onchange = () => { const a = g.cuentas.find(c => c.correo === g.principal); if (a) a.borrar = Object.keys(a.mapa); g.principal = $('gc-prin').value; graba(); sincroniza(); };
    setTimeout(sincroniza, 300);
  });
  L.alCambiar(programa);
  addEventListener('online', sincroniza);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && g.cuentas.some(c => Date.now() - (c.hora || 0) > 15e3)) sincroniza(); });
}
