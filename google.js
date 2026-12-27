// Conexión con Google Calendar. El permiso dura una hora y se queda en este dispositivo.
{
  const K = 'rumbo-google', KE = 'rumbo-google-ev', PERM = 'https://www.googleapis.com/auth/calendar.events.owned';
  const API = 'https://www.googleapis.com/calendar/v3/calendars/primary/events', L = window.RUMBO_LOCAL;
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const $ = i => document.getElementById(i), j = JSON.stringify, dos = n => String(n).padStart(2, '0');
  let g = lee(K, null), evs = lee(KE, []), corre = false, otra = false, reloj = 0, aviso = '', cliente = null, idCliente = '';
  const graba = () => { if (g) localStorage.setItem(K, j(g)); };
  const vale = () => !!g?.tok && g.exp > Date.now() + 30000;
  const dia = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`, hora = d => `${dos(d.getHours())}:${dos(d.getMinutes())}`;
  const suma = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return dia(d); };
  const idG = i => 'rumbo' + [...new TextEncoder().encode(i)].map(b => b.toString(16).padStart(2, '0')).join('');
  const DE = { 1: 2, 2: 4, 3: 2, 4: 1, 5: 3, 6: 5, 7: 0, 8: 2, 9: 0, 10: 4, 11: 1 }, A = ['7', '4', '3', '5', '10', '6'];

  async function api(url, op = {}) {
    let r;
    try { r = await fetch(url, { ...op, cache: 'no-store', headers: { Authorization: 'Bearer ' + g.tok, ...(op.body ? { 'Content-Type': 'application/json' } : {}) } }); }
    catch { throw { st: 0 }; }
    if (!r.ok) { const e = await r.json().catch(() => null); throw { st: r.status, por: e?.error?.errors?.[0]?.reason || '', msg: e?.error?.message || '' }; }
    return r.status === 204 ? null : r.json();
  }
  // Un evento de Google pasa a uno o varios días de Rumbo
  function traduce(x) {
    if (!x.start || x.status === 'cancelled' || x.eventType === 'workingLocation' || x.attendees?.some(a => a.self && a.responseStatus === 'declined')) return [];
    const b = { titulo: x.summary || 'Sin título', nota: x.location || '', color: DE[x.colorId] ?? 0, rep: '', dias: [], menos: [], hasta: '', ts: 0, g: x.htmlLink }, o = [];
    const mete = (d, ini, fin) => o.push({ ...b, id: `g:${x.id}:${d}`, dia: d, ini, fin });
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
  async function sube() {
    const D = L.datos().eventos || {};
    // Solo se borra en Google lo que borraste a mano en Rumbo
    for (const i of [...g.borrar]) {
      if (!D[i] && g.mapa[i]) { try { await api(`${API}/${idG(i)}`, { method: 'DELETE' }); } catch (e) { if (e.st !== 404 && e.st !== 410) throw e; } delete g.mapa[i]; }
      g.borrar = g.borrar.filter(x => x !== i); graba();
    }
    let mal = 0;
    for (const [i, e] of Object.entries(D)) {
      const c = cuerpo(e); if (!c) continue;
      const s = j(c); if (g.mapa[i] === s) continue;
      const cambia = () => api(`${API}/${idG(i)}`, { method: 'PATCH', body: s });
      const nuevo = () => api(API, { method: 'POST', body: j({ ...c, id: idG(i), reminders: { useDefault: true } }, (k, v) => v === null ? undefined : v) });
      try {
        try { await (g.mapa[i] ? cambia() : nuevo()); }
        catch (x) { if (g.mapa[i] && x.st === 404) await nuevo(); else if (!g.mapa[i] && x.st === 409) await cambia(); else throw x; }
      } catch (x) { if (x.st === 400) { mal++; continue; } throw x; }
      g.mapa[i] = s; graba();
    }
    return mal;
  }
  async function trae() {
    const h = dia(new Date()), o = []; let p = '';
    do {
      const q = new URLSearchParams({ singleEvents: 'true', orderBy: 'startTime', maxResults: '2500', timeMin: new Date(suma(h, -60) + 'T00:00:00').toISOString(), timeMax: new Date(suma(h, 365) + 'T00:00:00').toISOString() });
      if (p) q.set('pageToken', p);
      const r = await api(API + '?' + q);
      if (g && /^\S+@\S+$/.test(r.summary || '')) g.correo = r.summary;
      for (const x of r.items || []) if (!x.extendedProperties?.private?.rumbo) o.push(...traduce(x));
      p = r.nextPageToken;
    } while (p);
    return o;
  }
  async function sincroniza() {
    if (!vale()) return pinta();
    if (corre) { otra = true; return; }
    corre = true; otra = false; clearTimeout(reloj); pinta('Actualizando…');
    try {
      const mal = await sube(), o = await trae(); if (!g) return;
      evs = o; aviso = mal ? `Google no aceptó ${mal === 1 ? 'un evento' : mal + ' eventos'} de Rumbo.` : ''; g.hora = Date.now(); graba();
      try { localStorage.setItem(KE, j(o)); } catch { localStorage.removeItem(KE); }
      window.RUMBO_CAL.pinta();
    } catch (e) {
      if (!g) return;
      if (e.st === 401) { g.tok = ''; graba(); aviso = ''; }
      else aviso = !e.st ? 'Sin internet. Tus eventos siguen aquí.' : e.por === 'accessNotConfigured' || /has not been used|disabled/i.test(e.msg) ? 'Falta activar Google Calendar API en tu proyecto de Google (paso 1).' : /limit|quota/i.test(e.por) ? 'Google pidió esperar un momento. Intenta en unos minutos.' : e.st === 403 ? 'Google no dio permiso. Toca Actualizar y acepta el calendario.' : `Google no respondió bien (${e.st || 'error'}). Intenta más tarde.`;
    } finally { corre = false; pinta(); if (otra) programa(); }
  }
  function programa() { if (!vale()) return pinta(); clearTimeout(reloj); reloj = setTimeout(sincroniza, 8000); }

  let carga = null;
  const libreria = () => carga ??= new Promise((ok, no) => {
    if (window.google?.accounts?.oauth2) return ok();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = () => { carga = null; s.remove(); no(); }; document.head.append(s);
  });
  function prepara(id) {
    if (cliente && idCliente === id) return;
    idCliente = id;
    cliente = google.accounts.oauth2.initTokenClient({
      client_id: id, scope: PERM,
      callback: r => {
        if (r.error || !google.accounts.oauth2.hasGrantedAllScopes(r, PERM)) { aviso = 'No diste permiso al calendario. Intenta otra vez y acéptalo.'; return pinta(); }
        g = { mapa: {}, borrar: [], ...(g?.cid === id ? g : {}), cid: id, tok: r.access_token, exp: Date.now() + Number(r.expires_in) * 1000 };
        aviso = ''; graba(); sincroniza();
      },
      error_callback: e => { aviso = e?.type === 'popup_failed_to_open' ? 'Tu teléfono bloqueó la ventana de Google. Abre Rumbo desde Chrome, conecta ahí y vuelve.' : 'Se cerró la ventana de Google antes de terminar.'; pinta(); },
    });
  }
  async function permiso(id) {
    try { await libreria(); prepara(id); cliente.requestAccessToken(g?.correo ? { prompt: '', login_hint: g.correo } : { prompt: 'select_account' }); }
    catch { aviso = 'No pude abrir Google. Revisa tu internet e intenta otra vez.'; pinta(); }
  }
  function pinta(t) {
    if (!$('gc-fila')) return;
    $('gc-fila').hidden = !g; $('gc-pasos').hidden = !!g; $('gc-si').hidden = !g; $('ev-g').hidden = !!g;
    const h = g?.hora ? new Date(g.hora).toLocaleString('es-MX', { ...(dia(new Date(g.hora)) === dia(new Date()) ? {} : { day: 'numeric', month: 'short' }), hour: 'numeric', minute: '2-digit', hour12: true }) : '';
    $('gc-hora').textContent = t || aviso || (h ? vale() ? `Google al día: ${h}` : `Toca Actualizar para ver lo nuevo de Google. Última vez: ${h}` : 'Google conectado. Toca Actualizar.');
    $('gc-nota').textContent = g ? '' : aviso; $('gc-cta').textContent = g?.correo ? `Conectado con ${g.correo}` : ''; $('gc-ya').disabled = corre;
  }
  window.RUMBO_GOOGLE = { de: d => g ? evs.filter(e => e.dia === d) : [], busca: i => evs.find(e => e.id === i), borra: i => { if (g && g.mapa[i]) { g.borrar.push(i); graba(); programa(); } } };
  document.addEventListener('DOMContentLoaded', () => {
    pinta(); if (g) libreria().then(() => prepara(g.cid)).catch(() => {});
    $('gc-det').addEventListener('toggle', () => libreria().catch(() => {}));
    $('gc-origen').textContent = location.origin;
    $('gc-copia').onclick = async () => { try { await navigator.clipboard.writeText(location.origin); $('gc-copia').textContent = 'Copiada'; } catch { $('gc-copia').textContent = 'Cópiala a mano'; } };
    $('gc-form').addEventListener('submit', e => {
      e.preventDefault(); const v = $('gc-id').value.trim();
      if (/^GOCSPX-/.test(v)) { $('gc-id').value = ''; aviso = 'Ese es el secreto, no el ID. No lo compartas. El ID termina en apps.googleusercontent.com.'; return pinta(); }
      if (!/^\d+-[\w-]+\.apps\.googleusercontent\.com$/.test(v)) { aviso = 'Ese no parece el ID de cliente. Debe terminar en apps.googleusercontent.com.'; return pinta(); }
      aviso = ''; pinta(); permiso(v);
    });
    $('gc-ya').onclick = () => { aviso = ''; vale() ? sincroniza() : permiso(g.cid); };
    $('gc-off').onclick = () => {
      if (!confirm('Los eventos de Google dejarán de verse en Rumbo. En tu Google Calendar no se borra nada. ¿Desconectar?')) return;
      if (vale()) try { google.accounts.oauth2.revoke(g.tok, () => {}); } catch {}
      g = null; evs = []; aviso = ''; clearTimeout(reloj); localStorage.removeItem(K); localStorage.removeItem(KE); pinta(); window.RUMBO_CAL.pinta();
    };
    setTimeout(sincroniza, 1500);
  });
  L.alCambiar(programa);
  addEventListener('online', () => { if (g) sincroniza(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && g && Date.now() - (g.hora || 0) > 6e4) sincroniza(); });
}
