// Descubre: un feed para deslizar con ciencia, tecnología y curiosidades, sin IA.
// Módulo independiente: solo necesita un elemento donde vivir, así que puede volverse su propia app.
//   const d = crearDescubre({ raiz, guardar: async ({titulo, texto}) => {}, salir: () => {} }); d.ver(true);
'use strict';
window.crearDescubre = ({ raiz, guardar, salir }) => {
  const K = 'compendium-descubre', TANDA = 20, SIN = ' -articletopic:biography -articletopic:medicine-and-health';
  // q: búsqueda en Wikipedia (rel: las más parecidas primero). tope: hasta qué lugar de los artículos más enlazados se busca. azar: orden al azar
  const TEMAS = {
    curiosidades: { n: 'Curiosidades', c: '#ffc857', q: 'hastemplate:"Artículo bueno" articletopic:stem', azar: true },
    espacio: { n: 'Espacio', c: '#9db4ff', q: 'articletopic:space', tope: 900 },
    nasa: { n: 'NASA (en inglés)', c: '#ff9a8b', nasa: ['nebula', 'galaxy', 'mars rover', 'jupiter', 'saturn', 'earth from space', 'moon surface', 'supernova', 'space station', 'hubble', 'webb telescope', 'rocket launch', 'aurora', 'sun flare'] },
    ingenieria: { n: 'Ingeniería', c: '#ffb27a', q: 'articletopic:engineering -intitle:aeropuerto -aerolínea', tope: 1200 },
    robots: { n: 'Robots y automatización', c: '#7fe3d4', q: 'morelikethis:"Robot industrial|Automatización industrial|Robótica"', tope: 260, rel: true },
    autos: { n: 'Autos', c: '#ff8fa3', q: 'automóvil motor articletopic:transportation -intitle:aeropuerto -aerolínea', tope: 900 },
    energia: { n: 'Energía', c: '#ffe27a', q: 'morelikethis:"Central eléctrica|Energía renovable|Red eléctrica"', tope: 260, rel: true },
    fisica: { n: 'Física y química', c: '#c7a6ff', q: 'articletopic:physics|chemistry', tope: 1200 },
    computacion: { n: 'Computación', c: '#8fd0ff', q: 'articletopic:computing -articletopic:video-games', tope: 1000 },
    animales: { n: 'Animales y plantas', c: '#a8e08a', q: 'especie hábitat articletopic:biology', tope: 1500 },
    tierra: { n: 'La Tierra', c: '#8fdcae', q: 'articletopic:earth-and-environment', tope: 1200 },
    mate: { n: 'Matemáticas', c: '#f3a6e0', q: 'articletopic:mathematics', tope: 700 },
    antigua: { n: 'Civilizaciones antiguas', c: '#e3c08f', q: 'civilización antigua arqueología', tope: 700 },
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const alea = n => Math.floor(Math.random() * n), num = x => Number.isFinite(x) ? x : 0;
  const revuelve = a => { for (let i = a.length - 1; i > 0; i--) { const j = alea(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---- Lo que recuerda este teléfono
  let G = {}; try { G = JSON.parse(localStorage.getItem(K)) || {}; } catch {}
  G = { temas: Array.isArray(G.temas) ? G.temas : null, propios: Array.isArray(G.propios) ? G.propios : [], puntos: G.puntos || {}, vistos: Array.isArray(G.vistos) ? G.vistos : [], nuevo: G.nuevo !== false };
  const graba = () => { G.vistos = G.vistos.slice(-1500); try { localStorage.setItem(K, JSON.stringify(G)); } catch {} };
  const tema = k => TEMAS[k] || { n: k.slice(1), c: '#ffffff', q: k.slice(1), tope: 60, propio: true };
  const elegidos = () => [...(G.temas || []).filter(k => TEMAS[k]), ...G.propios.map(p => '+' + p)];
  // Puntos por tema: de 0.3 (casi no sale) a 4 (sale mucho)
  const suma = (k, x) => { G.puntos[k] = Math.min(4, Math.max(.3, (num(G.puntos[k]) || 1) + x)); graba(); };

  // ---- Fuentes
  const baja = async u => { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw Error(r.status); return await r.json(); } finally { clearTimeout(t); } };
  const topes = {}, listas = {}, enCola = new Set();
  async function deWiki(k) {
    const t = tema(k), tope = topes[k] ?? t.tope ?? 0, des = t.azar ? 0 : alea(tope);
    const p = new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', generator: 'search', gsrsearch: t.q + SIN, gsrsort: t.azar ? 'random' : t.propio || t.rel ? 'relevance' : 'incoming_links_desc', gsrnamespace: 0, gsrlimit: 20, gsroffset: des, prop: 'extracts|pageimages|info|description', exintro: 1, explaintext: 1, exlimit: 20, piprop: 'thumbnail', pithumbsize: 960, pilimit: 20, inprop: 'url' });
    const j = await baja('https://es.wikipedia.org/w/api.php?' + p);
    if (j.error) throw Error(j.error.code);
    const l = j.query?.pages || [];
    if (!l.length) topes[k] = Math.floor(des / 2);
    return l.filter(x => {
      const s = x.thumbnail?.source || '';
      return /^https:/.test(s) && x.thumbnail.width >= 300 && (x.extract || '').length > 140 && x.length > 3500
        && !/flag|bandera|escudo|coat_of|logo|location|locator|map_of|_map|mapa/i.test(decodeURIComponent(s.split('?')[0])) && !/^(Anexo|Lista)|desambiguación/i.test(x.title);
    }).map(x => ({ id: 'w' + x.pageid, k, t: x.title.replace(/ \([^)]*\)$/, ''), d: x.description || '', x: limpia(x.extract), i: x.thumbnail.source, r: x.thumbnail.width / x.thumbnail.height, dib: /\.(svg|gif|png)/i.test(x.thumbnail.source), u: x.fullurl, f: 'Wikipedia' }));
  }
  async function deNasa(k) {
    const q = TEMAS[k].nasa[alea(TEMAS[k].nasa.length)], j = await baja('https://images-api.nasa.gov/search?' + new URLSearchParams({ q, media_type: 'image', page_size: 20, page: 1 + alea(4) }));
    return (j.collection?.items || []).map(x => {
      const d = x.data?.[0] || {}, m = (x.links || []).find(l => /~medium\./.test(l.href)) || (x.links || []).find(l => l.render === 'image');
      return m && (d.description || '').length > 140 && { id: 'n' + d.nasa_id, k, t: d.title || '', d: (d.date_created || '').slice(0, 4), x: limpia(d.description.replace(/<[^>]*>/g, ' ').replace(/https?:\/\/\S+/g, '')), i: m.href.replace(/^http:/, 'https:').replace(/ /g, '%20'), r: m.width && m.height ? m.width / m.height : 1.4, u: 'https://images.nasa.gov/details/' + encodeURIComponent(d.nasa_id), f: 'NASA', en: true };
    }).filter(Boolean);
  }
  const limpia = s => String(s || '').replace(/\s*\((?:[^()]|\([^()]*\))*(?:pronunci|AFI|en inglés|en latín|en griego|del griego|del latín)(?:[^()]|\([^()]*\))*\)/gi, '').replace(/\[\d+\]/g, '').replace(/[ \t]+/g, ' ').replace(/ ([,.;:])/g, '$1').replace(/\s*\n\s*/g, '\n').trim();
  const corto = s => { s = s.replace(/\n/g, ' '); if (s.length <= 260) return s; const c = s.slice(0, 260), p = Math.max(c.lastIndexOf('. '), c.lastIndexOf('; ')); return p > 110 ? c.slice(0, p + 1).replace(/;$/, '.') : c.slice(0, c.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…'; };

  // ---- Algoritmo: sortea el tema según sus puntos y, a veces, prueba uno que no elegiste
  const pidiendo = {};
  function surte(k) {
    return pidiendo[k] ??= (async () => {
      for (let n = 0; n < 4 && !listas[k]?.length; n++) {
        const visto = new Set(G.vistos), l = await (tema(k).nasa ? deNasa(k) : deWiki(k));
        listas[k] = revuelve(l.filter(x => !visto.has(x.id) && !enCola.has(x.id)));
      }
    })().finally(() => delete pidiendo[k]);
  }
  async function saca(ultimo) {
    const mios = elegidos(), otros = Object.keys(TEMAS).filter(k => !mios.includes(k) && !TEMAS[k].nasa), secos = new Set();
    let falla = null;
    for (let n = 0; n < 8; n++) {
      const prueba = G.nuevo && otros.length && Math.random() < .2;
      let l = (prueba ? otros : mios).filter(k => !secos.has(k)); if (!l.length) l = mios.filter(k => !secos.has(k)); if (!l.length) break;
      if (l.length > 1) l = l.filter(k => k !== ultimo);
      const p = l.map(k => num(G.puntos[k]) || 1); let z = Math.random() * p.reduce((a, b) => a + b, 0), i = 0; while (i < l.length - 1 && (z -= p[i]) > 0) i++;
      const k = l[i];
      if (!listas[k]?.length) try { await surte(k); } catch (e) { falla = e; }
      const c = listas[k]?.pop();
      if (c) { enCola.add(c.id); return { ...c, otro: !mios.includes(k) }; }
      secos.add(k);
    }
    throw falla || Error('vacio');
  }

  // ---- Pantalla
  raiz.innerHTML = `<div class="ds-top"><button type="button" class="ds-b" data-ds="salir" aria-label="Salir de Descubre"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h1>Descubre</h1><button type="button" class="ds-b" data-ds="temas" aria-label="Elegir temas"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg></button></div>
<div class="ds-feed" tabindex="0" aria-label="Tarjetas para deslizar"></div>
<div class="ds-tem" hidden><div class="ds-in"><h2>¿Qué quieres descubrir?</h2><p>Elige los que quieras. Los que te gusten saldrán más seguido.</p><div class="ds-ch"></div>
<form class="ds-pf"><input type="text" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="Otro tema: volcanes, trenes…" aria-label="Agregar otro tema"><button aria-label="Agregar tema">+</button></form>
<label class="ds-sw"><input type="checkbox"><b>De vez en cuando, muéstrame algo fuera de mis temas</b></label>
<button type="button" class="ds-pri" data-ds="listo">Empezar</button></div></div><p class="ds-av" role="status" hidden></p>`;
  const q = s => raiz.querySelector(s), feed = q('.ds-feed'), pt = q('.ds-tem'), av = q('.ds-av');
  let tA; const avisa = t => { av.textContent = t; av.hidden = false; clearTimeout(tA); tA = setTimeout(() => av.hidden = true, 2600); };
  const ico = { like: 'M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 7.500 2.800C19.500 15.400 12 20 12 20z', nota: 'M6 4h12v16l-6-4-6 4z', menos: 'M6 6l12 12M18 6L6 18' };
  const btn = (a, l, t) => `<button type="button" class="ds-a" data-ds="${a}" ${a === 'like' || a === 'nota' ? 'aria-pressed="false"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ico[a]}"/></svg><span>${t}</span></button>`;

  let abierta = false, turno = 0, cuenta = 0, tanda = [], llenando = false, fin = false, ultimo = '', actual = null, desde = 0;
  function tarjeta(c) {
    const e = document.createElement('article'), T = tema(c.k), ent = c.dib || c.r > 2 || c.r < .5; e.className = 'ds-c'; e.style.setProperty('--dc', T.c); e._c = c;
    e.innerHTML = `<div class="ds-im${ent ? ' ds-ent' : ''}${c.dib ? ' ds-dib' : ''}"><img src="${esc(c.i)}" alt="${esc(c.d ? `${c.t}: ${c.d}` : c.t)}" decoding="async" referrerpolicy="no-referrer"></div>
<div class="ds-tx"><p class="ds-k">${esc(T.n)}${c.otro ? '<i>Algo nuevo</i>' : ''}</p><h2${c.en ? ' lang="en"' : ''}>${esc(c.t)}</h2><p class="ds-x"${c.en ? ' lang="en"' : ''}>${esc(corto(c.x))}</p>
<p class="ds-l">${corto(c.x) !== c.x ? '<button type="button" data-ds="mas" aria-expanded="false">Leer más</button>' : ''}${c.en ? `<a data-ds="abre" target="_blank" rel="noopener" href="https://translate.google.com/?sl=en&tl=es&op=translate&text=${encodeURIComponent((c.t + '\n\n' + c.x).slice(0, 1500))}">Traducir</a>` : ''}<a data-ds="abre" target="_blank" rel="noopener" href="${esc(c.u)}">Ver en ${c.f}</a></p>
<div class="ds-as">${btn('like', '', 'Me gusta')}${btn('nota', '', 'Guardar')}${btn('menos', '', 'Menos así')}</div></div>`;
    e.querySelector('img').onerror = function () { this.parentNode.classList.add('ds-sin'); this.remove(); };
    return e;
  }
  function pausa() {
    const e = document.createElement('section'), con = tanda.filter(c => !c.dib), r = con[alea(con.length)]; e.className = 'ds-c ds-pa';
    const op = r && tanda.length > 3 ? revuelve([r, ...revuelve(tanda.filter(c => c.t !== r.t)).slice(0, 2)]) : null;
    e.innerHTML = `<div class="ds-in"><h2>Ya viste ${cuenta} tarjetas</h2>${op ? `<p>¿Te acuerdas qué era esto?</p><img src="${esc(r.i)}" alt="Imagen de una tarjeta que ya viste" referrerpolicy="no-referrer"><div class="ds-op">${op.map(c => `<button type="button" data-ds="resp" data-ok="${c === r ? 1 : 0}">${esc(c.t)}</button>`).join('')}</div>` : ''}<div class="ds-fi"><button type="button" class="ds-pri" data-ds="sigue">Ver ${TANDA} más</button><button type="button" data-ds="salir">Terminar por ahora</button></div></div>`;
    return e;
  }
  const estado = (t, b) => { q('.ds-es')?.remove(); if (!t) return; const e = document.createElement('section'); e.className = 'ds-c ds-es'; e.innerHTML = `<div class="ds-in"><p>${t}</p>${b || ''}</div>`; feed.append(e); };
  async function llena() {
    if (llenando || fin || !abierta || !elegidos().length) return; llenando = true; const yo = turno;
    if (!q('.ds-es')) estado('Buscando algo bueno…');
    try {
      while (yo === turno && abierta && !fin && [...feed.querySelectorAll('article')].filter(e => !e._vista).length < 4) {
        const c = await saca(ultimo); if (yo !== turno) break;
        ultimo = c.k; tanda.push(c); const e = tarjeta(c), s = q('.ds-es'); const y = feed.scrollTop; s?.remove(); feed.append(e, ...(s ? [s] : [])); feed.scrollTop = y; mira.observe(e); // la tarjeta toma el lugar del aviso
        if (tanda.length >= TANDA) { fin = true; estado(''); const p = pausa(); feed.append(p); mira.observe(p); }
      }
    } catch (e) {
      if (yo !== turno) return;
      estado(navigator.onLine === false ? 'No hay internet. Descubre lo necesita para traer cosas nuevas.' : e.message === 'vacio' ? 'No encontré más de estos temas. Prueba agregando otros.' : 'No se pudo traer más por ahora.', '<button type="button" class="ds-pri" data-ds="otra">Intentar de nuevo</button>');
      llenando = false; return;
    }
    if (yo === turno) llenando = false;
  }
  // Cuánto tiempo miras cada tarjeta también cuenta
  function cierraActual() {
    if (!actual) return; const s = (Date.now() - desde) / 1000, e = actual; actual = null;
    if (e._toco) return; if (s < 1.5) suma(e._c.k, -.08); else if (s > 8) suma(e._c.k, .08);
  }
  const mira = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) {
    if (x.target === actual) continue; cierraActual(); if (!x.target._c) continue; actual = x.target; desde = Date.now();
    if (!actual._vista) { actual._vista = true; cuenta++; G.vistos.push(actual._c.id); graba(); } llena();
  } }, { root: feed, threshold: .6 });
  function empieza(todo) { turno++; actual = null; cuenta = todo ? 0 : cuenta; tanda = []; fin = false; mira.disconnect(); feed.replaceChildren(); feed.scrollTop = 0; llenando = false; llena(); }

  // ---- Temas
  let marca = new Set();
  function abreTemas() {
    marca = new Set(G.temas || ['curiosidades', 'espacio', 'ingenieria', 'robots', 'autos', 'energia']); q('.ds-sw input').checked = G.nuevo; pintaTemas(); pt.hidden = false; feed.inert = true; q('[data-ds=listo]').textContent = G.temas ? 'Listo' : 'Empezar';
  }
  function pintaTemas() {
    q('.ds-ch').innerHTML = Object.entries(TEMAS).map(([k, t]) => `<button type="button" data-tk="${k}" aria-pressed="${marca.has(k)}" style="--dc:${t.c}">${esc(t.n)}</button>`).join('') + G.propios.map((p, i) => `<button type="button" data-tq="${i}" aria-pressed="true" aria-label="Quitar ${esc(p)}">${esc(p)} ✕</button>`).join('');
  }
  const agrega = () => { const i = q('.ds-pf input'), t = i.value.replace(/[:|"\\]/g, ' ').replace(/(^|\s)-+/g, ' ').replace(/\s+/g, ' ').trim(); i.value = ''; if (t.length > 1 && !G.propios.some(p => p.toLowerCase() === t.toLowerCase())) { G.propios.push(t); pintaTemas(); } };
  q('.ds-pf').addEventListener('submit', e => { e.preventDefault(); agrega(); });

  raiz.addEventListener('click', async e => {
    const b = e.target.closest('button,a'); if (!b) return;
    if (b.dataset.tk) { const k = b.dataset.tk; marca.has(k) ? marca.delete(k) : marca.add(k); b.setAttribute('aria-pressed', marca.has(k)); return; }
    if (b.dataset.tq) { G.propios.splice(+b.dataset.tq, 1); pintaTemas(); return; }
    const a = b.dataset.ds, T = b.closest('.ds-c'), c = T?._c;
    if (a === 'salir') { if (!pt.hidden && G.temas) { pt.hidden = true; feed.inert = false; return; } salir(); }
    if (a === 'temas') pt.hidden ? abreTemas() : G.temas && (pt.hidden = true, feed.inert = false);
    if (a === 'listo') {
      agrega(); if (!marca.size && !G.propios.length) return avisa('Elige al menos un tema.');
      G.temas = [...marca]; G.nuevo = q('.ds-sw input').checked; graba(); pt.hidden = true; feed.inert = false; enCola.clear(); empieza(true);
    }
    if (a === 'sigue') empieza();
    if (a === 'otra') { estado(''); llena(); }
    if (a === 'resp') { T.querySelectorAll('[data-ds=resp]').forEach(x => { x.disabled = true; if (x.dataset.ok === '1') x.classList.add('ds-ok'); }); if (b.dataset.ok !== '1') b.classList.add('ds-no'); avisa(b.dataset.ok === '1' ? '¡Correcto!' : 'Casi. Ya te marqué la correcta.'); }
    if (!c) return;
    if (a === 'like') { const si = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', si); suma(c.k, si ? .4 : -.4); T._toco = true; }
    if (a === 'menos') { suma(c.k, -.5); T._toco = true; avisa(`Verás menos de ${tema(c.k).n}.`); T.nextElementSibling?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
    if (a === 'mas') { const si = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', si); b.textContent = si ? 'Leer menos' : 'Leer más'; T.classList.toggle('ds-ab', si); T.querySelector('.ds-x').textContent = si ? c.x : corto(c.x); if (si && !T._leyo) { T._leyo = T._toco = true; suma(c.k, .15); } }
    if (a === 'abre' && !T._leyo) { T._leyo = T._toco = true; suma(c.k, .15); }
    if (a === 'nota' && !T._guarda) { T._guarda = true; try { await guardar({ titulo: c.t, texto: `${corto(c.x)}\n\nFuente: ${c.f}\n${c.u}` }); b.setAttribute('aria-pressed', true); b.lastElementChild.textContent = 'Guardado'; suma(c.k, .3); T._toco = true; avisa('Guardado en tus Notas.'); } catch { T._guarda = false; avisa('No se pudo guardar.'); } }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cierraActual(); });
  return { ver(si) {
    if (si === abierta) return; abierta = si;
    if (!si) { cierraActual(); return; }
    if (!elegidos().length) return abreTemas();
    if (!feed.children.length || fin) empieza(true); else llena();
  } };
};
