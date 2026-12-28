// Descubre: un feed para deslizar con ciencia, tecnología y curiosidades, sin IA.
// Módulo independiente: solo necesita un elemento donde vivir, así que puede volverse su propia app.
//   const d = crearDescubre({ raiz, guardar: async ({titulo, texto}) => {}, salir: () => {} }); d.ver(true);
// Camino de una tarjeta: internet → reserva (guardada en el teléfono) → cola (ordenada y con su foto ya bajada) → pantalla
'use strict';
window.crearDescubre = ({ raiz, guardar, salir }) => {
  const K = 'compendium-descubre', KR = K + '-reserva', RESERVA = 60, COLA = 6, AVISO = 30;
  const SIN = ' -articletopic:biography -articletopic:medicine-and-health', SINV = SIN + ' -articletopic:military-and-warfare';
  // q: búsqueda en Wikipedia (rel: las más parecidas primero; azar: revueltas). v: búsqueda de artículos con video.
  // tope: hasta qué lugar de los resultados se busca; crece solo cuando el tema se va acabando
  const TEMAS = {
    curiosidades: { n: 'Curiosidades', c: '#ffc857', q: 'hastemplate:"Artículo bueno" articletopic:stem', q2: 'articletopic:stem', azar: true, v: 'articletopic:stem' },
    espacio: { n: 'Espacio', c: '#9db4ff', q: 'articletopic:space', tope: 900, v: 'articletopic:space' },
    nasa: { n: 'NASA (en inglés)', c: '#ff9a8b', nasa: ['nebula', 'galaxy', 'mars rover', 'jupiter', 'saturn', 'earth from space', 'moon surface', 'supernova', 'space station', 'hubble', 'webb telescope', 'rocket launch', 'aurora', 'sun flare'] },
    ingenieria: { n: 'Ingeniería', c: '#ffb27a', q: 'articletopic:engineering -intitle:aeropuerto -aerolínea', tope: 1200, v: 'articletopic:engineering -intitle:aeropuerto' },
    robots: { n: 'Robots y automatización', c: '#7fe3d4', q: 'morelikethis:"Robot industrial|Automatización industrial|Robótica"', tope: 260, rel: true, v: 'robot articletopic:stem' },
    autos: { n: 'Autos', c: '#ff8fa3', q: 'automóvil motor articletopic:transportation -intitle:aeropuerto -aerolínea', tope: 900, v: 'motor articletopic:transportation|engineering -intitle:aeropuerto' },
    energia: { n: 'Energía', c: '#ffe27a', q: 'morelikethis:"Central eléctrica|Energía renovable|Red eléctrica"', tope: 260, rel: true, v: 'energía articletopic:physics|engineering -intitle:aeropuerto' },
    fisica: { n: 'Física y química', c: '#c7a6ff', q: 'articletopic:physics|chemistry', tope: 1200, v: 'articletopic:physics|chemistry' },
    computacion: { n: 'Computación', c: '#8fd0ff', q: 'articletopic:computing -articletopic:video-games', tope: 1000, v: 'articletopic:computing -articletopic:video-games' },
    animales: { n: 'Animales y plantas', c: '#a8e08a', q: 'especie hábitat articletopic:biology', tope: 1500, v: 'articletopic:biology' },
    tierra: { n: 'La Tierra', c: '#8fdcae', q: 'articletopic:earth-and-environment', tope: 1200, v: 'articletopic:earth-and-environment' },
    mate: { n: 'Matemáticas', c: '#f3a6e0', q: 'articletopic:mathematics', tope: 700, v: 'articletopic:mathematics' },
    antigua: { n: 'Civilizaciones antiguas', c: '#e3c08f', q: 'civilización antigua arqueología', tope: 700 },
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const alea = n => Math.floor(Math.random() * n), num = x => Number.isFinite(x) ? x : 0, espera = ms => new Promise(r => setTimeout(r, ms));
  const revuelve = a => { for (let i = a.length - 1; i > 0; i--) { const j = alea(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const calma = matchMedia('(prefers-reduced-motion:reduce)'), red = navigator.connection, lenta = () => !!(red && (red.saveData || /2g|3g/.test(red.effectiveType || '')));
  const hoy = () => new Date().toLocaleDateString('sv');

  // ---- Lo que recuerda este teléfono
  const lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  let G = lee(K) || {};
  G = { temas: Array.isArray(G.temas) ? G.temas : null, propios: Array.isArray(G.propios) ? G.propios : [], puntos: G.puntos || {}, topes: G.topes || {}, vistos: Array.isArray(G.vistos) ? G.vistos : [], nuevo: G.nuevo !== false, videos: G.videos !== false, aviso: G.aviso !== false, dia: G.dia || '', n: num(G.n), racha: num(G.racha), mejor: num(G.mejor) };
  const graba = () => { G.vistos = G.vistos.slice(-5000); try { localStorage.setItem(K, JSON.stringify(G)); } catch {} };
  const tema = k => TEMAS[k] || { n: k.slice(1), c: '#ffffff', q: k.slice(1), v: k.slice(1), tope: 60, rel: true };
  const elegidos = () => [...(G.temas || []).filter(k => TEMAS[k]), ...G.propios.map(p => '+' + p)];
  const peso = k => num(G.puntos[k]) || 1;
  // Puntos por tema: de 0.3 (casi no sale) a 4 (sale mucho)
  const suma = (k, x) => { G.puntos[k] = Math.min(4, Math.max(.3, peso(k) + x)); graba(); };
  const sortea = l => { let z = Math.random() * l.reduce((a, k) => a + peso(k), 0), i = 0; while (i < l.length - 1 && (z -= peso(l[i])) > 0) i++; return l[i]; };

  // ---- Fuentes
  async function baja(base, p) {
    for (let n = 0; ; n++) {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 10000);
      try {
        const r = await fetch(base + new URLSearchParams(p), { signal: c.signal }); if (!r.ok) throw Error(r.status);
        const j = await r.json(); if (j.error) throw Error(j.error.code); return j;
      } catch (e) { if (n || c.signal.aborted) throw e; await espera(500 + alea(500)); } finally { clearTimeout(t); }
    }
  }
  const WIKI = 'https://es.wikipedia.org/w/api.php?', BASE = { action: 'query', format: 'json', formatversion: 2, origin: '*' };
  const MAL = /accidente|atentado|bombardeo|masacre|derrumbe|colisión|rotura|asesinato|guerra|ejecución|tiroteo|^Vuelo |^(Anexo|Lista)|desambiguación/i, FEA = /flag|bandera|escudo|coat_of|logo|location|locator|map_of|_map|mapa/i;
  const nombres = {}; // títulos por tema, para las respuestas de los retos
  const quita = s => s.replace(/ \([^)]*\)$/, ''), sinUtm = u => String(u || '').replace(/\?utm.*$/, '');
  const limpia = s => String(s || '').replace(/\s*\((?:[^()]|\([^()]*\))*(?:pronunci|AFI|en inglés|en latín|en griego|en alemán|en francés|del griego|del gr\.|del latín|del lat\.)(?:[^()]|\([^()]*\))*\)/gi, '').replace(/\[\d+\]/g, '').replace(/&amp;/g, '&').replace(/[ \t]+/g, ' ').replace(/ ([,.;:])/g, '$1').replace(/\s*\n\s*/g, '\n').trim().slice(0, 1800);
  const base = (x, k) => { const t = quita(x.title); (nombres[k] ??= new Set()).add(t); const tx = limpia(x.extract), g = gancho(tx); return { id: 'w' + x.pageid, k, t, d: x.description || '', x: tx, g: g.s, p: g.p, u: x.fullurl, f: 'Wikipedia' }; };
  const sirve = x => (x.extract || '').length > 140 && x.length > 3500 && !MAL.test(x.title);

  async function fotos(k) {
    const t = tema(k), T = G.topes[k], seco = t.azar && T, tope = T || t.tope || 0, azar = t.azar && !seco;
    const j = await baja(WIKI, { ...BASE, generator: 'search', gsrsearch: (seco ? t.q2 : t.q) + SIN, gsrsort: azar ? 'random' : t.rel ? 'relevance' : 'incoming_links_desc', gsrnamespace: 0, gsrlimit: 20, gsroffset: azar ? 0 : alea(tope), prop: 'extracts|pageimages|info|description', exintro: 1, explaintext: 1, exlimit: 20, piprop: 'thumbnail', pithumbsize: lenta() ? 500 : 960, pilimit: 20, inprop: 'url' });
    const l = j.query?.pages || [], r = l.filter(x => { const s = x.thumbnail?.source || ''; return /^https:/.test(s) && x.thumbnail.width >= 300 && !FEA.test(decodeURIComponent(sinUtm(s))) && sirve(x); })
      .map(x => { const i = sinUtm(x.thumbnail.source); return { ...base(x, k), i, m: i.replace(/\/(langes-)?\d+px-/, '/$1250px-'), r: x.thumbnail.width / x.thumbnail.height, dib: /\.(svg|gif|png)/i.test(i) }; });
    return [r, l.length];
  }
  // Artículos en español que traen un video corto
  const puedeVideo = !!document.createElement('video').canPlayType('video/webm; codecs="vp9"');
  async function videos(k) {
    const t = tema(k), j = await baja(WIKI, { ...BASE, generator: 'search', gsrsearch: (Math.random() < .5 ? 'insource:webm ' : 'insource:ogv ') + t.v + SINV, gsrsort: 'random', gsrnamespace: 0, gsrlimit: 20, prop: 'extracts|images|info|description', exintro: 1, explaintext: 1, exlimit: 20, imlimit: 500, inprop: 'url' });
    const de = new Map(); for (const x of j.query?.pages || []) { const v = (x.images || []).find(i => /\.(webm|ogv)$/i.test(i.title) && !/interview|entrevista|speech|discurso|crash|attack/i.test(i.title)); if (v && sirve(x) && !de.has(v.title)) de.set(v.title, x); }
    if (!de.size) return [[], 0];
    const w = await baja(WIKI, { ...BASE, titles: [...de.keys()].join('|'), prop: 'videoinfo', viprop: 'url|size|derivatives', viurlwidth: 500 });
    const norm = Object.fromEntries((w.query?.normalized || []).map(x => [x.to, x.from]));
    return [(w.query?.pages || []).map(p => {
      const v = p.videoinfo?.[0], x = de.get(p.title) || de.get(norm[p.title]); if (!v || !x || !(v.duration >= 2 && v.duration <= 75) || v.width < 300) return null;
      const o = (v.derivatives || []).filter(d => /webm/.test(d.type) && /^https:/.test(d.src) && d.height <= 480 && d.bandwidth * v.duration / 8 < 7e6).sort((a, b) => b.height - a.height)[0]; if (!o) return null;
      const i = sinUtm(v.thumburl); return { ...base(x, k), id: 'v' + x.pageid, v: sinUtm(o.src), i, m: i, r: v.width / v.height, cr: v.descriptionurl };
    }).filter(Boolean), de.size];
  }
  async function nasa(k) {
    const j = await baja('https://images-api.nasa.gov/search?', { q: TEMAS[k].nasa[alea(TEMAS[k].nasa.length)], media_type: 'image', page_size: 20, page: 1 + alea(4) }), l = j.collection?.items || [];
    return [l.map(x => {
      const d = x.data?.[0] || {}, de = r => (x.links || []).find(l => r.test(l.href)), m = de(lenta() ? /~small\./ : /~medium\./) || (x.links || []).find(l => l.render === 'image'), s = de(/~thumb\./) || m, url = l => l.href.replace(/^http:/, 'https:').replace(/ /g, '%20');
      if (!m || (d.description || '').length < 140) return null;
      const tx = limpia(d.description.replace(/<[^>]*>/g, ' ').replace(/https?:\/\/\S+/g, ''));
      return { id: 'n' + d.nasa_id, k, t: d.title || '', d: (d.date_created || '').slice(0, 4), x: tx, g: '', p: 2, i: url(m), m: url(s), r: m.width && m.height ? m.width / m.height : 1.4, u: 'https://images.nasa.gov/details/' + encodeURIComponent(d.nasa_id), f: 'NASA', en: true };
    }).filter(Boolean), l.length];
  }

  // ---- El gancho: busca en el texto la frase más sorprendente
  const frases = s => s.replace(/\n/g, ' ').replace(/([\wáéíóúñü»)%°]{3}[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡«])/g, '$1\u0001').split('\u0001');
  function gancho(s) {
    let m = { s: '', p: 0 };
    frases(s).forEach((f, i) => {
      if (f.length < 45 || f.length > 190 || !/[.!?]$/.test(f)) return;
      let p = 0;
      if (/\b(más|menos|mayor|menor|mejor|peor)\b(?! (de|o menos|que)\b)/i.test(f)) p += 1.5;
      if (/(del mundo|de la historia|del planeta|del universo|del sistema solar|de todos los tiempos)/i.test(f)) p += 2;
      if (/(únic[oa]s?\b|\bprimer[oa]?s?\b|récord|jamás|\bnunca\b|misteri|extrañ|curios|sorprend|a pesar de|capa[cz]|extint|venen|gigant|imposible|secret|por error|accidentalmente|leyenda|paradoj)/i.test(f)) p += 1.5;
      if (/\d[\d .,]*\s*(%|millones|mil\b|veces|km|°|grados|toneladas|kg|metros|años|kW|MW|GW|voltios)/i.test(f)) p += 1.5;
      if (/^(Este|Esta|Estos|Estas|Dich|Además|También|Así|Por |Asimismo|Aunque|Entre ellos|Otro|Otra|Ambos|Sin embargo|Pero|No obstante|En cambio|Al igual)/.test(f)) p -= 3;
      if (/[(;:]/.test(f)) p -= .7; if (i === 0) p -= .4; if (f.length < 140) p += .3;
      if (p > m.p) m = { s: f, p };
    });
    return m.p >= 1.5 ? m : { s: '', p: m.p };
  }
  const corto = s => { s = s.replace(/\n/g, ' '); if (s.length <= 180) return s; const c = s.slice(0, 200), p = c.lastIndexOf('. '); return p > 80 ? c.slice(0, p + 1) : c.slice(0, c.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…'; };

  // ---- Reserva: siempre hay tarjetas listas, aunque internet tarde
  let R = lee(KR) || {}, reserva = Array.isArray(R.r) ? R.r : [], cola = Array.isArray(R.c) ? R.c : [], reponiendo = null, falla = null; R = null;
  const tengo = new Set([...reserva, ...cola].map(c => c.id)), calientes = new Map();
  const guardaR = () => { const pend = [...feed.querySelectorAll('article')].filter(e => !e._vista).map(e => e._c); try { localStorage.setItem(KR, JSON.stringify({ c: [...pend, ...cola].slice(0, 14), r: reserva.slice(0, 80) })); } catch {} };
  const otros = () => { const m = elegidos(); return Object.keys(TEMAS).filter(k => !m.includes(k) && !TEMAS[k].nasa); };
  const hayVideo = () => G.videos && puedeVideo && !lenta();
  // Baja la foto antes de que la tarjeta llegue a la pantalla
  const calienta = c => { if (calientes.has(c.id)) return; const l = [c.m, c.i].map(u => { const i = new Image(); i.referrerPolicy = 'no-referrer'; i.src = u; return i; }); calientes.set(c.id, l); if (calientes.size > 24) calientes.delete(calientes.keys().next().value); };
  async function pide(k, video) {
    const t = tema(k), visto = new Set(G.vistos), [l, hubo] = await (t.nasa ? nasa(k) : video ? videos(k) : fotos(k));
    const n = l.filter(c => !visto.has(c.id) && !tengo.has(c.id)); n.forEach(c => { tengo.add(c.id); reserva.push(c); });
    // Si el tema se está acabando, busca más lejos
    if (!video && !t.nasa) { if (!hubo && G.topes[k]) G.topes[k] = Math.max(40, Math.floor(G.topes[k] / 2)); else if (!hubo) G.topes[k] = Math.max(20, Math.floor((t.tope || 400) / 2)); else if (n.length < 3) G.topes[k] = Math.min(9500, Math.round((G.topes[k] || t.tope || 600) * 1.6)); }
    return n.length;
  }
  let luego = 0; // si internet falla, no insiste sin parar
  function repon(ya) {
    if (reponiendo || !elegidos().length || reserva.length >= RESERVA || !ya && Date.now() < luego) return reponiendo;
    return reponiendo = (async () => {
      falla = null; let vacias = 0, bien = 0;
      const obrero = async n => {
        await espera(n * 60);
        while (reserva.length < RESERVA && vacias < 9) {
          const mios = elegidos(); if (!mios.length) return; const cuantas = k => reserva.filter(c => c.k === k).length;
          const conV = mios.filter(k => tema(k).v), pideV = hayVideo() && conV.length && (v => v < 12 && (n === 1 && !v && !vacias || Math.random() < .45))(reserva.filter(c => c.v).length);
          const ot = otros(), k = pideV ? sortea(conV) : G.nuevo && ot.length && Math.random() < .15 ? sortea(ot) : mios.slice().sort((a, b) => cuantas(a) / peso(a) - cuantas(b) / peso(b) || Math.random() - .5)[n % mios.length];
          try { if (await pide(k, pideV)) { bien++; if (abierta) llena(); } else vacias++; } catch (e) { falla = e; vacias += 3; await espera(300); }
        }
      };
      await Promise.all([0, 1, 2].map(obrero)); if (bien) falla = null; luego = bien ? 0 : Date.now() + 20000; graba(); guardaR();
    })().finally(() => { reponiendo = null; if (abierta) llena(); });
  }
  // Ritmo: mezcla fotos, videos y retos para que no se sienta siempre igual
  let paso = 0, sigV = 1, sigQ = 4, ultimo = '', enPantalla = 0;
  function acomoda() {
    while (cola.length < COLA && reserva.length) {
      const mios = new Set(elegidos()), vid = paso >= sigV && hayVideo() && reserva.some(c => c.v);
      let l = reserva.filter(c => vid ? c.v : !c.v); if (!l.length) l = reserva;
      const nuevo = G.nuevo && Math.random() < .2, a = l.filter(c => mios.has(c.k) !== nuevo); if (a.length) l = a;
      const b = l.filter(c => c.k !== ultimo); if (b.length) l = b;
      const k = sortea([...new Set(l.map(c => c.k))]), c = l.filter(c => c.k === k).sort((a, b) => b.p + Math.random() * 2 - a.p - Math.random() * 2)[0];
      // Si apenas llegó un solo tema y vienen más en camino, espera para no repetirlo
      if (k === ultimo && reponiendo && elegidos().length > 1 && (cola.length || feed.querySelector('article'))) break;
      reserva.splice(reserva.indexOf(c), 1); c.otro = !mios.has(k); delete c.q;
      if (vid) sigV = paso + 3 + alea(2);
      else if (paso >= sigQ && !c.dib && !c.en && k !== 'animales' && (nombres[k]?.size || 0) > 6) { const l = revuelve([...nombres[k]].filter(n => n !== c.t && n.length < 42)).slice(0, 2); if (l.length === 2 && c.t.length < 42) { c.q = revuelve([c.t, ...l]); sigQ = paso + 6 + alea(3); } }
      ultimo = k; paso++; cola.push(c);
    }
    cola.slice(0, 4).forEach(calienta);
  }

  // ---- Pantalla
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, COR = '<path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 7.500 2.800C19.500 15.400 12 20 12 20z"/>';
  raiz.innerHTML = `<div class="ds-top"><button type="button" class="ds-b" data-ds="salir" aria-label="Salir de Descubre">${svg('<path d="M15 5l-7 7 7 7"/>')}</button><h1>Descubre</h1><span class="ds-n" aria-live="off"></span><button type="button" class="ds-b" data-ds="temas" aria-label="Elegir temas">${svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>')}</button></div>
<div class="ds-feed" tabindex="0" aria-label="Tarjetas para deslizar"></div>
<div class="ds-tem" hidden><div class="ds-in"><h2>¿Qué quieres descubrir?</h2><p>Elige los que quieras. Los que te gusten saldrán más seguido.</p><div class="ds-ch"></div>
<form class="ds-pf"><input type="text" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="Otro tema: volcanes, trenes…" aria-label="Agregar otro tema"><button aria-label="Agregar tema">+</button></form>
<div><label class="ds-sw"><input type="checkbox" data-op="nuevo"><b>A veces, algo fuera de mis temas</b></label><label class="ds-sw"><input type="checkbox" data-op="videos"><b>Videos (gastan más datos)</b></label><label class="ds-sw"><input type="checkbox" data-op="aviso"><b>Avisarme cada ${AVISO} tarjetas</b></label></div>
<button type="button" class="ds-pri" data-ds="listo">Empezar</button></div></div><p class="ds-av" role="status" hidden></p>`;
  const q = s => raiz.querySelector(s), feed = q('.ds-feed'), pt = q('.ds-tem'), av = q('.ds-av'), cont = q('.ds-n');
  let tA; const avisa = t => { av.textContent = t; av.hidden = false; clearTimeout(tA); tA = setTimeout(() => av.hidden = true, 2200); };
  const vibra = p => { try { navigator.vibrate?.(p); } catch {} };
  const cuenta = () => { if (G.dia !== hoy()) { G.dia = hoy(); G.n = 0; } cont.textContent = G.n ? `${G.n} hoy` : ''; };
  const acc = (a, d, t) => `<button type="button" class="ds-a" data-ds="${a}"${a === 'menos' ? '' : ' aria-pressed="false"'}>${svg(d)}<span>${t}</span></button>`;
  const marcaN = s => esc(s).replace(/(\d[\d.,]*(?:[\s\u00a0]\d{3})*(?:\s?(?:%|°C|°|km\/h|km|kg|millones|toneladas|metros|años|veces))?)(?![^&]{0,4};)/g, '<em>$1</em>');

  let abierta = false, actual = null, desde = 0, vistas = 0;
  function cuerpo(c) {
    return `<p class="ds-t"${c.en ? ' lang="en"' : ''}>${esc(c.t)}</p><p class="ds-x${c.g ? ' ds-g' : ''}"${c.en ? ' lang="en"' : ''}>${c.g ? marcaN(c.g) : esc(corto(c.x))}</p><p class="ds-l"><button type="button" data-ds="mas">Leer más</button></p>`;
  }
  function tarjeta(c) {
    const e = document.createElement('article'), T = tema(c.k), ent = c.dib || c.r > 2.3 || c.r < .4 || c.v && c.r > .8; e.className = 'ds-c' + (c.q ? ' ds-q' : ''); e.style.setProperty('--dc', T.c); e._c = c;
    e.innerHTML = `<div class="ds-im${ent ? ' ds-ent' : c.r > .75 ? ' ds-pan' : ' ds-zoo'}${c.dib ? ' ds-dib' : ''}"><i style="background-image:url(&quot;${esc(encodeURI(decodeURI(c.m)).replace(/["()\\]/g, x => '%' + x.charCodeAt(0).toString(16)))}&quot;)"></i>${c.v ? `<video muted loop playsinline preload="none" poster="${esc(c.i)}" aria-label="${esc(c.t)}"></video>` : `<img src="${esc(c.i)}" alt="${c.q ? 'Foto del reto' : esc(c.d ? `${c.t}: ${c.d}` : c.t)}" decoding="async" referrerpolicy="no-referrer">`}</div>
<div class="ds-tx"><p class="ds-k">${esc(T.n)}${c.q ? '<b>Reto</b>' : c.otro ? '<b>Algo nuevo</b>' : ''}</p>${c.q ? `<div class="ds-re"><h2>¿Qué es esto?</h2>${c.q.map(o => `<button type="button" data-ds="resp">${esc(o)}</button>`).join('')}</div>` : `<div class="ds-cu">${cuerpo(c)}</div>`}</div>
<div class="ds-as">${acc('like', COR, 'Me gusta')}${acc('nota', '<path d="M6 4h12v16l-6-4-6 4z"/>', 'Guardar')}${acc('menos', '<path d="M6 6l12 12M18 6L6 18"/>', 'Menos')}</div>`;
    const m = e.querySelector('img'); if (m) { const ya = () => m.classList.add('ds-ya'); m.complete && m.naturalWidth ? ya() : m.onload = ya; m.onerror = () => m.remove(); }
    return e;
  }
  function descanso() {
    const e = document.createElement('section'); e.className = 'ds-c ds-pa';
    e.innerHTML = `<div class="ds-in"><h2>${G.n} cosas nuevas hoy</h2><p>${G.mejor > 1 ? `Tu mejor racha de retos: ${G.mejor} seguidas. ` : ''}Buen momento para una pausa. O desliza y sigue.</p><button type="button" class="ds-pri" data-ds="salir">Terminar por ahora</button></div>`; return e;
  }
  const estado = (t, b) => { const a = q('.ds-es'); if (!t) return a?.remove(); const e = a || document.createElement('section'); e.className = 'ds-c ds-es'; e.innerHTML = `<div class="ds-in">${b ? '' : '<div class="ds-ca"></div>'}<p>${t}</p>${b || ''}</div>`; if (!a) feed.append(e); };
  function llena() {
    if (!abierta || !pt.hidden) return;
    acomoda(); const y = feed.scrollTop; let puse = false;
    while (cola.length && [...feed.querySelectorAll('article')].filter(e => !e._vista).length < 5) {
      estado(''); const c = cola.shift(), e = tarjeta(c); feed.append(e); mira.observe(e); puse = true; enPantalla++;
      if (G.aviso && enPantalla % AVISO === 0) { const d = descanso(); d._descanso = true; feed.append(d); mira.observe(d); } acomoda();
    }
    if (puse) { feed.scrollTop = y; guardaR(); if (!actual) prepara(feed.querySelector('article')); }
    if (reserva.length < 35) repon();
    if (![...feed.querySelectorAll('article')].some(e => !e._vista)) reponiendo ? estado('Trayendo cosas nuevas…') : estado(navigator.onLine === false ? 'No hay internet. Conéctate para traer cosas nuevas.' : falla ? 'La conexión está fallando.' : 'No encontré más de estos temas. Agrega otros y seguimos.', '<button type="button" class="ds-pri" data-ds="otra">Intentar de nuevo</button>');
  }
  // Solo se mueve la tarjeta que estás viendo; el video de la siguiente se va bajando
  const prepara = e => { const v = e?.querySelector('video'); if (v && !v.src) { v.preload = 'auto'; v.src = e._c.v; } };
  function apaga(e) { if (!e) return; e.classList.remove('ds-on1'); e.querySelector('video')?.pause(); }
  // Cuánto tiempo miras cada tarjeta también cuenta
  function cierraActual() { if (!actual) return; const s = (Date.now() - desde) / 1000, e = actual; actual = null; apaga(e); if (e._toco) return; if (s < 1.2) suma(e._c.k, -.08); else if (s > 8) suma(e._c.k, .08); }
  const mira = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting && x.target !== actual) {
    cierraActual(); const e = x.target; if (e._descanso) e.querySelector('h2').textContent = `${G.n} cosas nuevas hoy`; if (!e._c) continue; actual = e; desde = Date.now(); e.classList.add('ds-on1');
    prepara(e); if (!calma.matches) e.querySelector('video')?.play().catch(() => {}); else { const v = e.querySelector('video'); if (v) v.controls = true; }
    let s = e.nextElementSibling; prepara(s?._c ? s : s?.nextElementSibling);
    if (!e._vista) { e._vista = true; vistas++; cuenta(); G.n++; cuenta(); G.vistos.push(e._c.id); graba(); } llena();
  } }, { root: feed, threshold: .6 });
  // Al quedarse quieto, quita las tarjetas de muy arriba para que no se ponga lento
  let tP; feed.addEventListener('scroll', () => { clearTimeout(tP); tP = setTimeout(() => { const l = [...feed.children], i = l.indexOf(actual); if (i > 24) { const y = feed.scrollTop, h = feed.clientHeight; l.slice(0, i - 8).forEach(e => { mira.unobserve(e); e.remove(); }); feed.scrollTop = y - (i - 8) * h; } }, 500); }, { passive: true });

  function corazon(T, x, y) { if (calma.matches) return; const h = document.createElement('div'); h.className = 'ds-co'; h.style.cssText = `left:${x}px;top:${y}px`; h.innerHTML = svg(COR); T.append(h); setTimeout(() => h.remove(), 800); }
  function chispas(T) { if (calma.matches) return; const f = document.createElement('div'); f.className = 'ds-fx'; f.innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="--a:${i * 22.5 + alea(14)}deg;--l:${90 + alea(110)}px;--e:${(.6 + Math.random() * .7).toFixed(2)}"></i>`).join(''); T.append(f); setTimeout(() => f.remove(), 900); }
  function gusta(T, si) { const b = T.querySelector('[data-ds=like]'); if ((b.getAttribute('aria-pressed') === 'true') === si) return; b.setAttribute('aria-pressed', si); suma(T._c.k, si ? .4 : -.4); T._toco = true; if (si) vibra(12); }
  function hoja(T, si) {
    T.querySelector('.ds-ho')?.remove(); if (!si) return; const c = T._c, e = document.createElement('div'); e.className = 'ds-ho';
    e.innerHTML = `<div class="ds-hc"><h2${c.en ? ' lang="en"' : ''}>${esc(c.t)}</h2><button type="button" data-ds="cierra">Cerrar</button></div><p class="ds-hx" tabindex="0"${c.en ? ' lang="en"' : ''}>${esc(c.x)}</p><p class="ds-l"><a data-ds="abre" target="_blank" rel="noopener" href="${esc(c.u)}">Ver en ${c.f}</a>${c.en ? `<a target="_blank" rel="noopener" href="https://translate.google.com/?sl=en&tl=es&op=translate&text=${encodeURIComponent((c.t + '\n\n' + c.x).slice(0, 1500))}">Traducir</a>` : ''}${c.cr ? `<a target="_blank" rel="noopener" href="${esc(c.cr)}">Autor del video</a>` : ''}</p>`; T.append(e);
  }

  // ---- Temas
  let marca = new Set(); const INI = ['curiosidades', 'espacio', 'ingenieria', 'robots', 'autos', 'energia'];
  function abreTemas() {
    marca = new Set(G.temas || INI); raiz.querySelectorAll('[data-op]').forEach(i => i.checked = G[i.dataset.op]); pintaTemas(); apaga(actual); pt.hidden = false; feed.inert = true; q('[data-ds=listo]').textContent = G.temas ? 'Listo' : 'Empezar';
    if (!G.temas && !reserva.length) INI.slice(0, 3).forEach(k => pide(k).catch(() => {})); // se adelanta mientras eliges
  }
  const cierraTemas = () => { pt.hidden = true; feed.inert = false; };
  function pintaTemas() {
    q('.ds-ch').innerHTML = Object.entries(TEMAS).map(([k, t]) => `<button type="button" data-tk="${k}" aria-pressed="${marca.has(k)}" style="--dc:${t.c}">${esc(t.n)}</button>`).join('') + G.propios.map((p, i) => `<button type="button" data-tq="${i}" aria-pressed="true" aria-label="Quitar ${esc(p)}">${esc(p)} ✕</button>`).join('');
  }
  const agrega = () => { const i = q('.ds-pf input'), t = i.value.replace(/[:|"\\]/g, ' ').replace(/(^|\s)-+/g, ' ').replace(/\s+/g, ' ').trim(); i.value = ''; if (t.length > 1 && !G.propios.some(p => p.toLowerCase() === t.toLowerCase())) { G.propios.push(t); pintaTemas(); } };
  q('.ds-pf').addEventListener('submit', e => { e.preventDefault(); agrega(); });

  let tT = 0, tX;
  feed.addEventListener('click', e => { // un toque pausa el video, dos toques dan me gusta
    if (e.target.closest('button,a,.ds-ho,.ds-re')) return; const T = e.target.closest('article'); if (!T) return; const h = Date.now();
    if (h - tT < 320) { clearTimeout(tX); tT = 0; const r = T.getBoundingClientRect(); corazon(T, e.clientX - r.left, e.clientY - r.top); gusta(T, true); return; }
    tT = h; const v = T.querySelector('video'); if (v) tX = setTimeout(() => v.paused ? v.play().catch(() => {}) : v.pause(), 330);
  });
  raiz.addEventListener('click', async e => {
    const b = e.target.closest('button,a'); if (!b) return;
    if (b.dataset.tk) { const k = b.dataset.tk; marca.has(k) ? marca.delete(k) : marca.add(k); b.setAttribute('aria-pressed', marca.has(k)); return; }
    if (b.dataset.tq) { G.propios.splice(+b.dataset.tq, 1); pintaTemas(); return; }
    const a = b.dataset.ds, T = b.closest('.ds-c'), c = T?._c;
    if (a === 'salir') { if (!pt.hidden && G.temas) { cierraTemas(); return; } salir(); }
    if (a === 'temas') { if (pt.hidden) abreTemas(); else if (G.temas) cierraTemas(); }
    if (a === 'listo') {
      agrega(); if (!marca.size && !G.propios.length) return avisa('Elige al menos un tema.');
      const antes = JSON.stringify([G.temas, G.nuevo, G.videos, elegidos()]); G.temas = [...marca]; raiz.querySelectorAll('[data-op]').forEach(i => G[i.dataset.op] = i.checked); graba(); cierraTemas();
      if (antes !== JSON.stringify([G.temas, G.nuevo, G.videos, elegidos()])) { // deja solo lo que va con tus temas
        const m = new Set(elegidos()), va = x => (m.has(x.k) || G.nuevo && TEMAS[x.k] && !TEMAS[x.k].nasa) && (!x.v || G.videos), pend = [...feed.querySelectorAll('article')].filter(e => !e._vista).map(e => e._c);
        reserva = [...pend, ...cola, ...reserva].filter(x => va(x) || (tengo.delete(x.id), false)); cola = []; luego = 0; cierraActual(); mira.disconnect(); feed.replaceChildren();
      }
      llena();
    }
    if (a === 'otra') { repon(true); llena(); }
    if (!c) return;
    if (a === 'like') gusta(T, b.getAttribute('aria-pressed') !== 'true');
    if (a === 'menos') { suma(c.k, -.5); T._toco = true; avisa(`Verás menos de ${tema(c.k).n}.`); T.nextElementSibling?.scrollIntoView({ behavior: calma.matches ? 'auto' : 'smooth' }); }
    if (a === 'mas') { hoja(T, true); if (!T._leyo) { T._leyo = T._toco = true; suma(c.k, .15); } }
    if (a === 'cierra') hoja(T, false);
    if (a === 'resp') {
      const ok = b.textContent === c.t, l = T.querySelectorAll('.ds-re button'); l.forEach(x => { x.disabled = true; if (x.textContent === c.t) x.classList.add('ds-ok'); }); if (!ok) b.classList.add('ds-no');
      G.racha = ok ? G.racha + 1 : 0; G.mejor = Math.max(G.mejor, G.racha); graba(); T._toco = true;
      if (ok) { chispas(T); vibra([12, 40, 18]); } avisa(ok ? G.racha > 1 ? `¡Correcto! Llevas ${G.racha} seguidas` : '¡Correcto!' : `Era ${c.t}`);
      setTimeout(() => { const r = T.querySelector('.ds-re'); if (r) { const d = document.createElement('div'); d.className = 'ds-cu'; d.innerHTML = cuerpo(c); r.replaceWith(d); } }, 1100);
    }
    if (a === 'nota' && !T._guarda) { T._guarda = true; try { await guardar({ titulo: c.t, texto: `${c.g || corto(c.x)}\n\nFuente: ${c.f}\n${c.u}` }); b.setAttribute('aria-pressed', true); b.lastElementChild.textContent = 'Guardado'; suma(c.k, .3); T._toco = true; vibra(12); avisa('Guardado en tus Notas.'); } catch { T._guarda = false; avisa('No se pudo guardar.'); } }
  });
  document.addEventListener('visibilitychange', () => { const v = actual?.querySelector('video'); if (document.hidden) { v?.pause(); if (abierta) guardaR(); } else if (abierta && pt.hidden && !calma.matches) { desde = Date.now(); v?.play().catch(() => {}); } });
  addEventListener('online', () => { if (abierta) { repon(true); llena(); } });
  cuenta();
  return {
    // Deja tarjetas listas antes de que abras la sección
    precarga() { if (!abierta && elegidos().length && !lenta() && reserva.length + cola.length < 25) repon()?.then(() => { acomoda(); guardaR(); }); else if (!lenta()) cola.slice(0, 2).forEach(calienta); },
    ver(si) {
      if (si === abierta) return; abierta = si;
      if (!si) { cierraActual(); guardaR(); return; }
      cuenta(); if (!elegidos().length) return abreTemas();
      if (feed.querySelector('article')) { const e = [...feed.children].find(e => e._c && Math.abs(e.offsetTop - feed.scrollTop) < feed.clientHeight / 2); if (e) { mira.unobserve(e); mira.observe(e); } }
      llena();
    },
  };
};
