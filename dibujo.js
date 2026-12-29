// Lienzo para dibujar en Compendium. Módulo independiente: await CompendiumDibujo({ fondo, trazos }) → { imagen, trazos }
// imagen es un PNG, o null si se canceló. Los trazos se guardan como puntos, así deshacer nunca pierde calidad.
'use strict';
window.CompendiumDibujo = (() => {
  const COL = [['#1c1c22', 'Negro'], ['#1f5fd0', 'Azul'], ['#d12f2f', 'Rojo'], ['#1d8a4a', 'Verde'], ['#ef7d1a', 'Naranja'], ['#7a3fc4', 'Morado']], GRO = [2.5, 5, 10], PAP = ['Blanco', 'Cuadros', 'Rayas'];
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const HER = [['lapiz', 'Lápiz', '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>'], ['marca', 'Resaltar', '<path d="M9 15l-2-2 8-9 5 5-9 8zM7 13l-2 4 2 2 4-2M4 21h16"/>'], ['linea', 'Línea', '<path d="M5 19L19 5"/><circle cx="5" cy="19" r="1.500"/><circle cx="19" cy="5" r="1.500"/>'], ['goma', 'Borrador', '<path d="M8 20l-4-4a2 2 0 0 1 0-3L13 4l7 7-9 9zM9 8l7 7M8 20h12"/>']];
  const K = 'compendium-dibujo'; let P = { h: 'lapiz', c: 0, g: 0, p: 0 }; try { P = { ...P, ...JSON.parse(localStorage.getItem(K)) }; } catch {}
  if (!HER.some(x => x[0] === P.h) || !COL[P.c] || !GRO[P.g] || !PAP[P.p]) P = { h: 'lapiz', c: 0, g: 0, p: 0 };
  let D, cv, x, base, tinta, W, H, S, T = [], R = [], vivo = null, img = null, listo = null, lapizReal = false, cuadro = 0;
  const q = s => D.querySelector(s);

  function crea() {
    D = document.createElement('dialog'); D.id = 'dj'; D.setAttribute('aria-label', 'Dibujo');
    D.innerHTML = `<div class="dja"><button type="button" data-dj="sale">Cancelar</button><button type="button" class="dji" data-dj="atras" aria-label="Deshacer">${svg('<path d="M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3"/>')}</button><button type="button" class="dji" data-dj="rehace" aria-label="Rehacer">${svg('<path d="M16 5l4 4-4 4M20 9H10a5 5 0 0 0 0 10h3"/>')}</button><button type="button" class="dji" data-dj="papel">${svg('<path d="M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16"/>')}</button><button type="button" class="pri" data-dj="guarda">Guardar</button></div>
<div class="djc"><canvas aria-label="Hoja para dibujar"></canvas></div>
<div class="djb"><div class="djh" role="group" aria-label="Herramienta">${HER.map(([k, n, d]) => `<button type="button" data-dh="${k}">${svg(d)}<span>${n}</span></button>`).join('')}</div>
<div class="djk"><span role="group" aria-label="Color">${COL.map(([c, n], i) => `<button type="button" data-dc="${i}" aria-label="${n}"><i style="background:${c}"></i></button>`).join('')}</span><button type="button" class="djg" data-dj="grosor"><i></i></button></div></div>`;
    document.body.append(D); cv = q('canvas'); x = cv.getContext('2d'); base = document.createElement('canvas'); tinta = document.createElement('canvas');
    D.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.dh) P.h = d.dh; if (d.dc) { P.c = +d.dc; if (P.h === 'goma') P.h = 'lapiz'; }
      if (d.dj === 'grosor') P.g = (P.g + 1) % GRO.length; if (d.dj === 'papel') { P.p = (P.p + 1) % PAP.length; pintaBase(); }
      if (d.dj === 'atras' && T.length) { R.push(T.pop()); rehaz(); } if (d.dj === 'rehace' && R.length) { T.push(R.pop()); rehaz(); }
      if (d.dj === 'sale') D.close(); if (d.dj === 'guarda') return guarda();
      try { localStorage.setItem(K, JSON.stringify(P)); } catch {} botones();
    });
    D.addEventListener('close', () => { if (listo) { const f = listo; listo = null; vivo = null; f({ imagen: null, trazos: T.slice() }); } });
    cv.addEventListener('pointerdown', baja); cv.addEventListener('pointermove', mueve); cv.addEventListener('pointerup', sube); cv.addEventListener('pointercancel', e => { if (vivo?.id === e.pointerId) { vivo = null; rehaz(); } });
    cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
    new ResizeObserver(() => D.open && W && mide()).observe(q('.djc'));
  }
  function botones() {
    D.querySelectorAll('[data-dh]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dh === P.h)); D.querySelectorAll('[data-dc]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.dc === P.c && P.h !== 'goma'));
    q('[data-dj=atras]').disabled = !T.length; q('[data-dj=rehace]').disabled = !R.length; q('[data-dj=guarda]').disabled = !T.length;
    q('[data-dj=papel]').hidden = !!img; q('[data-dj=papel]').setAttribute('aria-label', `Hoja: ${PAP[P.p]}. Cambiar`); const g = q('.djg'); g.setAttribute('aria-label', `Grosor ${P.g + 1} de ${GRO.length}. Cambiar`); g.firstChild.style.cssText = `width:${8 + P.g * 7}px;height:${8 + P.g * 7}px`;
  }
  // La hoja conserva su forma aunque gires el teléfono
  function mide() {
    const c = q('.djc'), w = c.clientWidth, h = c.clientHeight, k = Math.min(w / W, h / H); if (!(k > 0)) return; cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px';
    S = Math.min(2.5, devicePixelRatio || 1) * k; for (const l of [cv, base, tinta]) { l.width = Math.round(W * S); l.height = Math.round(H * S); } pintaBase(); rehaz();
  }
  function hoja(c, s) {
    c.setTransform(s, 0, 0, s, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); if (img) return c.drawImage(img, 0, 0, W, H); if (!P.p) return;
    c.beginPath(); const p = P.p === 1 ? 20 : 30; for (let y = p; y < H; y += p) { c.moveTo(0, y); c.lineTo(W, y); } if (P.p === 1) for (let i = p; i < W; i += p) { c.moveTo(i, 0); c.lineTo(i, H); } c.strokeStyle = '#ccd8e8'; c.lineWidth = 1; c.stroke();
  }
  const pintaBase = () => { hoja(base.getContext('2d'), base.width / W); pide(); };
  function traza(c, t) {
    const p = t.p; if (!p.length) return; c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = COL[t.c][0]; c.lineWidth = t.g; if (t.h === 'goma') c.globalCompositeOperation = 'destination-out'; if (t.h === 'marca') { c.globalAlpha = .35; }
    c.beginPath(); if (p.length === 1) { c.arc(p[0][0], p[0][1], t.g / 2, 0, 7); c.fill(); }
    else { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(p.at(-1)[0], p.at(-1)[1]); c.stroke(); } c.restore();
  }
  function rehaz() { const c = tinta.getContext('2d'), s = tinta.width / W; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tinta.width, tinta.height); c.setTransform(s, 0, 0, s, 0, 0); T.forEach(t => traza(c, t)); pide(); }
  function pide() { cuadro ||= requestAnimationFrame(() => { cuadro = 0; const s = cv.width / W; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(base, 0, 0); if (vivo?.t.h === 'goma') traza(tinta.getContext('2d'), vivo.t); x.drawImage(tinta, 0, 0); if (vivo && vivo.t.h !== 'goma') { x.setTransform(s, 0, 0, s, 0, 0); traza(x, vivo.t); } }); }
  const punto = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W * 10) / 10, Math.round((e.clientY - r.top) / r.height * H * 10) / 10]; };
  function baja(e) {
    if (vivo || e.button > 0) return; if (e.pointerType === 'pen') lapizReal = true; else if (lapizReal && e.pointerType === 'touch') return; // con pluma, la palma no raya
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} const g = GRO[P.g]; vivo = { id: e.pointerId, t: { h: P.h, c: P.c, g: P.h === 'marca' ? g * 4 + 6 : P.h === 'goma' ? g * 4 + 8 : g, p: [punto(e)] } }; pide();
  }
  function mueve(e) {
    if (vivo?.id !== e.pointerId) return; const p = vivo.t.p; if (vivo.t.h === 'linea') { let [a, b] = punto(e); const [i, j] = p[0], n = Math.hypot(a - i, b - j), an = Math.atan2(b - j, a - i), r = Math.round(an / (Math.PI / 4)) * Math.PI / 4; if (Math.abs(an - r) < .06) { a = i + Math.cos(r) * n; b = j + Math.sin(r) * n; } p[1] = [a, b]; return pide(); }
    const l = e.getCoalescedEvents?.() || []; for (const o of l.length ? l : [e]) { const n = punto(o), u = p.at(-1); if (Math.hypot(n[0] - u[0], n[1] - u[1]) > .8) p.push(n); } pide();
  }
  function sube(e) { if (vivo?.id !== e.pointerId) return; T.push(vivo.t); R = []; if (vivo.t.h !== 'goma') { const c = tinta.getContext('2d'); traza(c, vivo.t); } vivo = null; rehaz(); botones(); }
  async function guarda() {
    if (!T.length || !listo) return; const b = q('[data-dj=guarda]'); b.disabled = true;
    const s = 1600 / Math.max(W, H), a = document.createElement('canvas'), t = document.createElement('canvas'); a.width = t.width = Math.round(W * s); a.height = t.height = Math.round(H * s);
    const c = a.getContext('2d'), u = t.getContext('2d'); hoja(c, s); u.setTransform(s, 0, 0, s, 0, 0); T.forEach(z => traza(u, z)); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(t, 0, 0);
    const im = await new Promise(ok => a.toBlob(ok, 'image/png')); if (!im || !listo) return botones(); const f = listo; listo = null; f({ imagen: im, trazos: T.slice() }); D.close();
  }
  return async ({ fondo = null, trazos = null } = {}) => {
    if (!D) crea(); if (D.open) return { imagen: null, trazos: [] };
    img = null; if (fondo) { const i = new Image(); i.src = fondo; await i.decode(); img = i; }
    T = (trazos?.t || []).slice(); R = []; vivo = null; W = 0; D.showModal(); const c = q('.djc');
    if (trazos && PAP[trazos.p]) P.p = trazos.p;
    if (trazos?.w) { W = trazos.w; H = trazos.h; } else if (img) { const k = Math.min(c.clientWidth / img.naturalWidth, c.clientHeight / img.naturalHeight); W = img.naturalWidth * k; H = img.naturalHeight * k; } else { W = c.clientWidth; H = c.clientHeight; }
    mide(); botones(); return new Promise(ok => { listo = r => ok({ imagen: r.imagen, trazos: r.trazos.length ? { t: r.trazos, w: W, h: H, p: P.p, foto: !!img } : null }); });
  };
})();
