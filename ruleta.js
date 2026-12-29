// Ruleta de Compendium. Módulo independiente: const r = crearRuleta({ raiz, toast, salir }); r.ver(true);
// El resultado se sortea con el generador seguro del navegador antes de girar; la animación solo te lleva hasta él.
'use strict';
window.crearRuleta = ({ raiz, toast, salir }) => {
  const K = 'compendium-ruleta', PALS = { vivos: ['Vivos', ['#e4483d', '#f39a1f', '#f2cf2e', '#3fa95a', '#2b8fd6', '#6a56c9', '#d6529b', '#1fa7a0']], pastel: ['Pastel', ['#f6b8b3', '#fbd7a5', '#f7edaa', '#bfe3c0', '#b5daf3', '#cfc5f0', '#f3c3de', '#b9e4e0']], noche: ['Noche', ['#3b2f7d', '#7a2e8e', '#c2417c', '#ee7752', '#24597f', '#1f7a78', '#53407f', '#94365f']] };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), limpio = (s, n = 30) => String(s).replace(/\s+/g, ' ').trim().slice(0, n);
  const nueva = n => ({ n, l: [], hist: [], sale: 'queda', seg: 5, modo: 'fijo', a: 3, b: 12, freno: 'normal', rep: true, son: true, vib: true, conf: true, pal: 'vivos' });
  let G; try { G = JSON.parse(localStorage.getItem(K)); } catch {}
  if (!G || !Array.isArray(G.r) || !G.r.length) G = { i: 0, r: [nueva('Mis amigos')] };
  G.r = G.r.map(x => ({ ...nueva('Ruleta'), ...x })); if (!G.r[G.i]) G.i = 0;
  const graba = () => { try { localStorage.setItem(K, JSON.stringify(G)); } catch {} }, R = () => G.r[G.i], dentro = () => R().l.filter(x => !x.f);
  // Azar justo: entero de 32 bits sin sesgo apreciable
  const azar = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;

  raiz.innerHTML = `<div class="in"><div class="ntb"><button type="button" data-r="salir">‹ Juegos</button></div><h1>Ruleta</h1>
<div class="rub"><select id="ru-sel" aria-label="Elegir ruleta"></select><button type="button" data-r="nueva">Nueva</button></div>
<div class="rux"><p id="ru-res" role="status"></p><div class="ruw"><i class="ruf"></i><canvas id="ru-cv" role="img"></canvas><button type="button" id="ru-go" class="pri">Girar</button><div class="ruc" aria-hidden="true"></div></div><div class="act" id="ru-pre" hidden><button type="button" class="pri" data-r="quita">Quitar de la ruleta</button><button type="button" data-r="deja">Dejar</button></div></div>
<div class="rut"><p class="lb" id="ru-tl"></p><input type="range" id="ru-seg" min="0" max="60" step="1" aria-labelledby="ru-tl"><div class="chips" id="ru-mod"><label><input type="radio" name="rumod" value="fijo"><span>Yo elijo el tiempo</span></label><label><input type="radio" name="rumod" value="azar"><span>Que sea sorpresa</span></label></div><div class="q2" id="ru-ab"><div><label class="lb" for="ru-a">Mínimo (s)</label><input id="ru-a" type="number" inputmode="numeric" min="0" max="60"></div><div><label class="lb" for="ru-b">Máximo (s)</label><input id="ru-b" type="number" inputmode="numeric" min="0" max="60"></div></div></div>
<h2>Quiénes están</h2><form id="ru-f" class="cof" novalidate><input id="ru-n" type="text" autocomplete="off" enterkeyhint="done" maxlength="600" placeholder="Ana, Beto, Caro" aria-label="Agregar nombres, separados por comas"><button class="pri" aria-label="Agregar">+</button></form><div id="ru-l"></div>
<fieldset class="ruo"><legend>Cuando alguien sale</legend><div class="chips" id="ru-sale"><label><input type="radio" name="rusale" value="queda"><span>Se queda</span></label><label><input type="radio" name="rusale" value="quita"><span>Se quita</span></label><label><input type="radio" name="rusale" value="pide"><span>Preguntarme</span></label></div></fieldset>
<details class="cfs"><summary>Más opciones</summary><div class="cfb"><fieldset><legend>Al final</legend><div class="chips" id="ru-fre"><label><input type="radio" name="rufre" value="normal"><span>Frena normal</span></label><label><input type="radio" name="rufre" value="lento"><span>Con suspenso</span></label></div></fieldset><fieldset><legend>Colores</legend><div class="chips" id="ru-pal">${Object.entries(PALS).map(([k, [n]]) => `<label><input type="radio" name="rupal" value="${k}"><span>${n}</span></label>`).join('')}</div></fieldset>
${[['rep', 'Puede salir el mismo dos veces seguidas'], ['son', 'Sonido'], ['vib', 'Vibración'], ['conf', 'Confeti']].map(([k, t]) => `<label class="ruk"><input type="checkbox" data-o="${k}"><b>${t}</b></label>`).join('')}
<label class="lb" for="ru-nom">Nombre de esta ruleta</label><input id="ru-nom" type="text" maxlength="40" autocomplete="off"><div class="act"><button type="button" data-r="copia">Duplicar</button><button type="button" data-r="borra">Borrar ruleta</button></div></div></details>
<div id="ru-h"></div></div>`;
  const $ = i => raiz.querySelector('#' + i), cv = $('ru-cv'), go = $('ru-go'), res = $('ru-res'), fl = raiz.querySelector('.ruf'), calma = matchMedia('(prefers-reduced-motion:reduce)');
  let ang = 0, gira = null, viendo = false, gano = null, tq, vuelta = [];

  // ---- Dibujo
  const TAU = Math.PI * 2, partes = l => { const t = l.reduce((a, x) => a + (x.w || 1), 0); let a = 0; return l.map(x => { const d = (x.w || 1) / t * TAU, o = { x, a, b: a + d }; a += d; return o; }); };
  const claro = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114 > 150; };
  function pinta() {
    const l = dentro(), T = cv.clientWidth || 320, s = Math.min(3, devicePixelRatio || 1), r = T / 2, c = cv.getContext('2d'), P = PALS[R().pal]?.[1] || PALS.vivos[1]; cv.width = cv.height = Math.round(T * s); c.scale(s, s); c.translate(r, r);
    vuelta = partes(l); const est = getComputedStyle(raiz);
    if (!l.length) { c.beginPath(); c.arc(0, 0, r - 3, 0, TAU); c.fillStyle = est.getPropertyValue('--alto') || '#8883'; c.fill(); }
    vuelta.forEach((p, i) => {
      let k = i % P.length; if (i === l.length - 1 && i && k === 0) k = P.length >> 1; const col = P[k], d = p.b - p.a;
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r - 3, p.a - TAU / 4, p.b - TAU / 4); c.closePath(); c.fillStyle = col; c.fill(); if (l.length > 1) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
      const f = Math.max(9, Math.min(22, r * d * .42, 15 + 60 / l.length)); c.save(); c.rotate((p.a + p.b) / 2 - TAU / 4); c.fillStyle = claro(col) ? '#1b1722' : '#fff'; c.font = `600 ${f}px ${est.fontFamily}`; c.textAlign = 'right'; c.textBaseline = 'middle';
      let t = p.x.n; const max = r - 16 - r * .25; while (t.length > 1 && c.measureText(t).width > max) t = t.replace(/…$/, '').slice(0, -1).trimEnd() + '…'; c.fillText(t, r - 14, 0); c.restore();
    });
    cv.setAttribute('aria-label', l.length ? `Ruleta con ${l.map(x => x.n).join(', ')}` : 'Ruleta vacía'); cv.style.transform = `rotate(${ang}rad)`;
  }
  const arriba = () => { const a = ((-ang % TAU) + TAU) % TAU; return vuelta.findIndex(p => a >= p.a && a < p.b); };

  // ---- Sonido
  let ac; const suena = (f, d, v, t = 'triangle', en = 0) => { if (!R().son || !viendo) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + en; o.type = t; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); } catch {} };
  const vibra = p => { if (R().vib && viendo) try { navigator.vibrate?.(p); } catch {} };

  // ---- Girar
  function sortea() {
    let l = vuelta; const ult = R().hist[0]; if (!R().rep && l.length > 1 && ult) { const m = l.filter(p => p.x.id !== ult.id); if (m.length) l = m; }
    const t = l.reduce((a, p) => a + (p.x.w || 1), 0); let z = azar() * t; for (const p of l) if ((z -= p.x.w || 1) < 0) return p; return l.at(-1);
  }
  function girar() {
    if (gira) { gira.fin = 0; return; } cierra(); const l = dentro(); if (l.length < 2) { res.textContent = l.length ? `Solo queda ${l[0].n}. Agrega o regresa a alguien.` : 'Agrega al menos dos nombres.'; if (!l.length) $('ru-n').focus(); return; }
    pinta(); const r = R(), a = Math.min(r.a, r.b), b = Math.max(r.a, r.b), seg = r.modo === 'azar' ? a + azar() * (b - a) : r.seg, p = sortea(), ini = ((ang % TAU) + TAU) % TAU, meta = -(p.a + (p.b - p.a) * (.1 + azar() * .8));
    ang = ini; const dif = ((meta - ini) % TAU + TAU) % TAU, tot = dif + TAU * Math.round(Math.min(70, 2 + seg * 1.3)), pot = r.freno === 'lento' ? 5 : 3, t0 = performance.now(); let ant = arriba(), utk = 0;
    gira = { fin: seg * 1000 }; go.textContent = 'Terminar'; res.textContent = ''; raiz.classList.add('ru-g');
    const paso = t => {
      const q = gira.fin <= 0 ? 1 : Math.min(1, Math.max(0, t - t0) / gira.fin); if (!(calma.matches && q < 1)) ang = ini + tot * (1 - (1 - q) ** pot); cv.style.transform = `rotate(${ang}rad)`;
      const n = arriba(); if (n !== ant) { ant = n; if (t - utk > 45) { utk = t; suena(900, .035, .09, 'square'); vibra(5); fl.classList.remove('ru-t'); void fl.offsetWidth; fl.classList.add('ru-t'); } }
      if (q < 1) requestAnimationFrame(paso); else { gira = null; raiz.classList.remove('ru-g'); go.textContent = 'Girar'; sale(p.x); }
    };
    requestAnimationFrame(paso);
  }
  function sale(x) {
    const r = R(); gano = x; r.hist.unshift({ id: x.id, n: x.n, ts: Date.now() }); r.hist = r.hist.slice(0, 100); graba(); res.innerHTML = `Salió <b>${esc(x.n)}</b>`;
    [523, 659, 784, 1047].forEach((f, i) => suena(f, .3, .13, 'triangle', i * .09)); vibra([30, 50, 60]); if (r.conf && !calma.matches) confeti(); pintaH();
    if (r.sale === 'quita') tq = setTimeout(() => cierra(true), 1600); else if (r.sale === 'pide') $('ru-pre').hidden = false; else gano = null;
  }
  // Aplica lo pendiente de la última vuelta. Quitar no borra: se puede regresar
  function cierra(si) {
    clearTimeout(tq); $('ru-pre').hidden = true; if (gano && (si ?? R().sale === 'quita')) { const x = gano; x.f = 1; gano = null; graba(); pinta(); pintaL(); const l = dentro(); if (l.length === 1) res.innerHTML = `Salió <b>${esc(x.n)}</b>. Solo queda <b>${esc(l[0].n)}</b>`; } gano = null;
  }
  function confeti() { const c = raiz.querySelector('.ruc'), P = PALS[R().pal][1]; c.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="--x:${Math.round(Math.random() * 320 - 160)}px;--y:${Math.round(-60 - Math.random() * 190)}px;--g:${Math.round(Math.random() * 720)}deg;--d:${(Math.random() * .15).toFixed(2)}s;background:${P[i % P.length]}"></i>`).join(''); clearTimeout(confeti.t); confeti.t = setTimeout(() => c.replaceChildren(), 1900); }

  // ---- Lista y opciones
  function pintaL() {
    const r = R(), t = dentro().reduce((a, x) => a + (x.w || 1), 0), fuera = r.l.filter(x => x.f), fila = x => { const i = r.l.indexOf(x); return x.f ? `<div class="rt"><div><b>${esc(x.n)}</b><small>Fuera</small></div><button type="button" data-v="${i}" aria-label="Regresar a ${esc(x.n)}">Regresar</button><button type="button" class="mdq" data-x="${i}" aria-label="Borrar a ${esc(x.n)}">✕</button></div>` : `<div class="rt"><div><b>${esc(x.n)}</b><small>${t ? Math.round((x.w || 1) / t * 100) : 0}% de probabilidad</small></div><button type="button" data-w="${i}" aria-label="Espacios de ${esc(x.n)}: ${x.w || 1}. Cambiar">×${x.w || 1}</button><button type="button" data-p="${i}" aria-label="Sacar a ${esc(x.n)} por ahora">Sacar</button><button type="button" class="mdq" data-x="${i}" aria-label="Borrar a ${esc(x.n)}">✕</button></div>`; };
    $('ru-l').innerHTML = dentro().map(fila).join('') + (fuera.length ? `<div class="ruz"><b>Fuera de la ruleta</b><button type="button" data-r="todos">Regresar a todos</button></div>${fuera.map(fila).join('')}` : '') || '<p class="em">Escribe los nombres separados por comas.</p>';
  }
  function pintaH() {
    const h = R().hist, n = {}; h.forEach(x => n[x.n] = (n[x.n] || 0) + 1);
    $('ru-h').innerHTML = h.length ? `<div class="ruz"><h2>Ya salieron</h2><button type="button" data-r="limpia">Limpiar</button></div><ol class="ruh" reversed start="${h.length}">${h.slice(0, 12).map(x => `<li>${esc(x.n)}</li>`).join('')}</ol>${h.length > 2 ? `<p class="em">${Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([a, b]) => `${esc(a)}: ${b}`).join(', ')}</p>` : ''}` : '';
  }
  const tiempo = () => { const r = R(), s = r.seg; $('ru-tl').textContent = r.modo === 'azar' ? 'Tiempo de giro: sorpresa' : s ? `Tiempo de giro: ${s} ${s === 1 ? 'segundo' : 'segundos'}` : 'Tiempo de giro: al instante'; $('ru-seg').hidden = r.modo === 'azar'; $('ru-ab').hidden = r.modo !== 'azar'; };
  const marca = (n, v) => raiz.querySelectorAll(`[name=${n}]`).forEach(e => e.checked = e.value === v);
  function todo() {
    const r = R(); $('ru-sel').innerHTML = G.r.map((x, i) => `<option value="${i}"${i === G.i ? ' selected' : ''}>${esc(x.n)}</option>`).join(''); $('ru-nom').value = r.n; $('ru-seg').value = r.seg; $('ru-a').value = r.a; $('ru-b').value = r.b; marca('rumod', r.modo); marca('rusale', r.sale); marca('rufre', r.freno); marca('rupal', r.pal); raiz.querySelectorAll('[data-o]').forEach(e => e.checked = !!r[e.dataset.o]); res.textContent = dentro().length > 1 ? '' : R().l.length > 1 ? 'Regresa a alguien para volver a girar.' : 'Agrega al menos dos nombres.'; tiempo(); pinta(); pintaL(); pintaH();
  }
  const cambio = () => { graba(); pinta(); pintaL(); if (dentro().length >= 2 && /Agrega/.test(res.textContent)) res.textContent = ''; };
  $('ru-f').addEventListener('submit', e => { e.preventDefault(); if (gira) return; cierra(); const n = $('ru-n').value.split(/[,;\n]+/).map(x => limpio(x)).filter(Boolean), r = R(), hay = 60 - r.l.length; if (!n.length) return; if (hay <= 0) return toast('Caben hasta 60 nombres.'); n.slice(0, hay).forEach(x => r.l.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), n: x, w: 1 })); $('ru-n').value = ''; cambio(); if (n.length > hay) toast('Caben hasta 60 nombres.'); });
  $('ru-n').addEventListener('paste', e => { const t = e.clipboardData?.getData('text') || ''; if (t.includes('\n')) { e.preventDefault(); $('ru-n').value += t.split(/\n+/).map(x => x.trim()).filter(Boolean).join(', '); } });
  raiz.addEventListener('input', e => { const r = R(), i = e.target; if (i.id === 'ru-seg') { r.seg = +i.value; tiempo(); graba(); } if (i.id === 'ru-a' || i.id === 'ru-b') { const v = Math.min(60, Math.max(0, Math.round(+i.value || 0))); r[i.id.slice(-1)] = v; graba(); } if (i.id === 'ru-nom') { r.n = limpio(i.value, 40) || 'Ruleta'; $('ru-sel').options[G.i].textContent = r.n; graba(); } });
  raiz.addEventListener('change', e => { const r = R(), i = e.target; if (i.id === 'ru-sel') { if (gira) { i.value = G.i; return; } cierra(); G.i = +i.value; graba(); return todo(); } if (i.name === 'rumod') { r.modo = i.value; tiempo(); } if (i.name === 'rusale') { cierra(false); r.sale = i.value; } if (i.name === 'rufre') r.freno = i.value; if (i.name === 'rupal') { r.pal = i.value; if (!gira) pinta(); } if (i.dataset.o) r[i.dataset.o] = i.checked; graba(); });
  go.addEventListener('click', girar);
  raiz.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, r = R(); if (d.r === 'salir') return salir(); if (gira && b !== go) { if (Object.keys(d).length) toast('Espera a que termine de girar.'); return; }
    if (d.r === 'quita') return cierra(true); if (d.r === 'deja') return cierra(false); if (Object.keys(d).length) cierra();
    const x = r.l[d.w ?? d.p ?? d.v ?? d.x];
    if (d.w && x) { x.w = (x.w || 1) % 5 + 1; cambio(); } if (d.p && x) { x.f = 1; cambio(); } if (d.v && x) { delete x.f; cambio(); }
    if (d.x && x) { const i = r.l.indexOf(x); r.l.splice(i, 1); cambio(); toast(`Borré a ${x.n}.`, async () => { r.l.splice(i, 0, x); cambio(); }); }
    if (d.r === 'todos') { r.l.forEach(y => delete y.f); res.textContent = ''; cambio(); }
    if (d.r === 'limpia') { const h = r.hist; r.hist = []; graba(); pintaH(); toast('Historial limpio.', async () => { r.hist = h; graba(); pintaH(); }); }
    if (d.r === 'nueva' || d.r === 'copia') { if (G.r.length >= 20) return toast('Caben hasta 20 ruletas.'); const n = d.r === 'copia' ? { ...structuredClone(r), n: limpio(`${r.n} copia`, 40), hist: [] } : { ...nueva(`Ruleta ${G.r.length + 1}`), seg: r.seg, pal: r.pal, son: r.son, vib: r.vib, conf: r.conf }; G.r.push(n); G.i = G.r.length - 1; graba(); todo(); raiz.scrollIntoView(); if (d.r === 'nueva') $('ru-n').focus(); }
    if (d.r === 'borra') { const i = G.i, v = r; G.r.splice(i, 1); if (!G.r.length) G.r = [nueva('Mis amigos')]; G.i = Math.max(0, i - 1); graba(); todo(); toast(`Borré «${v.n}».`, async () => { G.r.splice(i, 0, v); G.i = i; graba(); todo(); }); }
  });
  let tr; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => viendo && !gira && pinta(), 150); });
  return { ver(si) { viendo = si; if (si) gira ? 0 : todo(); else cierra(); }, resumen: () => { const n = R().l.length; return n ? `${n} ${n === 1 ? 'nombre' : 'nombres'}` : ''; } };
};
