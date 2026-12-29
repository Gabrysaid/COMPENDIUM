// Descubre: arte, economía, ciencia y curiosidades para bajar sin fin. Sin IA, sin cuentas y sin anuncios.
// Camino de una tarjeta: internet → reserva (guardada en el teléfono) → pantalla
// Los comentarios son publicaciones reales y públicas de Bluesky sobre el mismo tema; los tuyos solo se guardan aquí
'use strict';
window.crearDescubre = ({ raiz }) => {
  const K = 'descubre', KR = K + '-reserva2', RESERVA = 90, VIDEOS = 24, AVISO = 30;
  const SIN = ' -articletopic:biography -articletopic:medicine-and-health', SINV = SIN + ' -articletopic:military-and-warfare -articletopic:politics-and-government';
  // q: búsqueda en Wikipedia (rel: las más parecidas primero; azar: revueltas). v: búsqueda de artículos con video.
  // g: grupo en la pantalla de temas
  // tope: hasta qué lugar de los resultados se busca; crece solo cuando el tema se va acabando
  const TEMAS = {
    arte: { g: 'arte', n: 'Pintura y escultura', c: '#ff9fb0', q: 'óleo cuadro museo articletopic:visual-arts', tope: 1500, v: 'articletopic:visual-arts -articletopic:architecture' },
    estilos: { g: 'arte', n: 'Movimientos artísticos', c: '#ffb59a', q: 'morelikethis:"Impresionismo|Surrealismo|Cubismo|Barroco"', tope: 200, rel: true },
    artemx: { g: 'arte', n: 'Arte mexicano', c: '#ffd166', q: 'morelikethis:"Muralismo mexicano|Arte de México|Alebrije"', tope: 160, rel: true },
    arquitectura: { g: 'arte', n: 'Arquitectura', c: '#e8c39a', q: 'arquitecto estilo edificio articletopic:architecture -intitle:estadio', tope: 1500, v: 'articletopic:architecture' },
    diseno: { g: 'arte', n: 'Diseño', c: '#9fe0c8', q: 'morelikethis:"Diseño gráfico|Diseño industrial|Bauhaus" -intitle:universidad -intitle:facultad -intitle:escuela -intitle:centro', tope: 140, rel: true },
    moda: { g: 'arte', n: 'Moda', c: '#f5a9e6', q: 'articletopic:fashion -intitle:miss -intitle:concurso -intitle:reina', tope: 400, v: 'articletopic:fashion -intitle:miss' },
    foto: { g: 'arte', n: 'Fotografía y cine', c: '#a9c9ff', q: 'morelikethis:"Fotografía|Cinematografía|Daguerrotipo"', tope: 160, rel: true },
    musica: { g: 'arte', n: 'Música', c: '#c3b1ff', q: 'morelikethis:"Violín|Piano|Ópera|Orquesta"', tope: 260, rel: true, v: 'instrumento articletopic:music' },
    escena: { g: 'arte', n: 'Danza y teatro', c: '#ff9ed1', q: 'morelikethis:"Danza|Teatro|Ballet"', tope: 220, rel: true, v: 'articletopic:performing-arts' },
    economia: { g: 'economia', n: 'Economía', c: '#8fe3a8', q: 'articletopic:business-and-economics economía teoría -articletopic:politics-and-government -articletopic:military-and-warfare', tope: 400 },
    dinero: { g: 'economia', n: 'Historia del dinero', c: '#ffdf8a', q: 'morelikethis:"Moneda|Billete de banco|Historia del dinero"', tope: 200, rel: true },
    artedinero: { g: 'economia', n: 'Arte y dinero', c: '#ffb3c7', q: 'morelikethis:"Mercado del arte|Christie\'s|Falsificación de arte|Marchante de arte"', tope: 120, rel: true },
    crisis: { g: 'economia', n: 'Crisis y burbujas', c: '#ffa38f', q: 'morelikethis:"Tulipomanía|Gran Depresión|Burbuja económica" -intitle:presidencia', tope: 140, rel: true },
    decisiones: { g: 'economia', n: 'Cómo decidimos', c: '#8edcf0', q: 'morelikethis:"Economía conductual|Teoría de juegos|Sesgo cognitivo"', tope: 160, rel: true },
    comercio: { g: 'economia', n: 'Comercio y rutas', c: '#e0c99a', q: 'morelikethis:"Comercio|Ruta de la seda|Comercio de especias"', tope: 200, rel: true },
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
  const GRUPOS = [['arte', 'Arte'], ['economia', 'Economía'], ['', 'Ciencia y curiosidades']];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const alea = n => Math.floor(Math.random() * n), num = x => Number.isFinite(x) ? x : 0, espera = ms => new Promise(r => setTimeout(r, ms));
  const revuelve = a => { for (let i = a.length - 1; i > 0; i--) { const j = alea(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const calma = matchMedia('(prefers-reduced-motion:reduce)'), red = navigator.connection, lenta = () => !!(red && (red.saveData || /2g|3g/.test(red.effectiveType || '')));
  const hoy = () => new Date().toLocaleDateString('sv');

  // ---- Lo que recuerda este teléfono
  const lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  let G = lee(K) || {};
  G = { temas: Array.isArray(G.temas) ? G.temas : null, propios: Array.isArray(G.propios) ? G.propios : [], puntos: G.puntos || {}, topes: G.topes || {}, vistos: Array.isArray(G.vistos) ? G.vistos : [], nuevo: G.nuevo !== false, videos: G.videos !== false, aviso: G.aviso !== false, dia: G.dia || '', n: num(G.n), racha: num(G.racha), mejor: num(G.mejor), dias: num(G.dias), si: num(G.si), no: num(G.no), coms: G.coms || {}, guard: Array.isArray(G.guard) ? G.guard : [], circ: G.circ || {} };
  const graba = () => { G.vistos = G.vistos.slice(-5000); try { localStorage.setItem(K, JSON.stringify(G)); } catch {} };
  const tema = k => TEMAS[k] || { n: k.slice(1, 2).toUpperCase() + k.slice(2), c: '#ffffff', q: k.slice(1), v: k.slice(1), tope: 60, rel: true };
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
  // Muchos animales y plantas vienen con su nombre en latín: usa el nombre común si el texto lo dice
  const comun = (t, x) => {
    if (!/^[A-Z][a-z]+( [a-z]+)?$/.test(t)) return ''; const h = x.slice(0, 400), l = t.replace(/[^\w ]/g, '');
    const m = h.match(new RegExp('^(?:El|La|Los|Las) ([^(,.;]{3,42}?)(?:,[^(]{0,80})? ?\\([^)]*' + l, 'i')) || h.match(/(?:conocid[oa]s?|llamad[oa]s?|denominad[oa]s?)(?: [a-záéíóúñ]+){0,3} como (?:«|“|")?(?:el |la |los |las )?([a-záéíóúñ]{4,}(?: (?:de|del|la|común|[a-záéíóúñ]{4,})){0,3})/);
    const n = m && m[1].trim().replace(/ (y|o|u|en|es|son|entre|que|de|del|la)( .*)?$/, ''); return n && n.length > 3 && n.toLowerCase() !== t.toLowerCase() ? n[0].toUpperCase() + n.slice(1) : '';
  };
  const base = (x, k) => {
    const t0 = quita(x.title), co = comun(t0, x.extract || ''), t = co || t0; (nombres[k] ??= new Set()).add(t);
    const tx = limpia(x.extract), g = gancho(tx, k); return { id: 'w' + x.pageid, k, t, la: co ? t0 : '', cx: (x.title.match(/\(([^)]*)\)$/) || [])[1] || '', d: x.description || '', x: tx, pr: g.q || '', g: g.s, p: g.p, u: x.fullurl, f: 'Wikipedia' };
  };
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
  const usado = new Map(); // un video que sale en varios artículos es de una plantilla, no del tema
  async function videos(k) {
    const t = tema(k), j = await baja(WIKI, { ...BASE, generator: 'search', gsrsearch: (Math.random() < .5 ? 'insource:webm ' : 'insource:ogv ') + t.v + SINV, gsrsort: 'random', gsrnamespace: 0, gsrlimit: 20, prop: 'extracts|images|info|description', exintro: 1, explaintext: 1, exlimit: 20, imlimit: 500, inprop: 'url' });
    const de = new Map(); for (const x of j.query?.pages || []) { const v = (x.images || []).find(i => /\.(webm|ogv)$/i.test(i.title) && (usado.get(i.title) ?? x.pageid) === x.pageid && !/cradle|cuna de newton|interview|entrevista|speech|discurso|crash|attack/i.test(i.title)); if (v && de.has(v.title)) { de.delete(v.title); usado.set(v.title, 0); } else if (v && sirve(x)) { de.set(v.title, x); usado.set(v.title, x.pageid); } }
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
      return { id: 'n' + d.nasa_id, k, t: d.title || '', d: (d.date_created || '').slice(0, 4), x: tx, pr: '', g: '', p: 1.5, i: url(m), m: url(s), r: m.width && m.height ? m.width / m.height : 1.4, u: 'https://images.nasa.gov/details/' + encodeURIComponent(d.nasa_id), f: 'NASA', en: true };
    }).filter(Boolean), l.length];
  }

  // ---- El gancho: una pregunta que el propio texto responde, para que den ganas de abrirla
  const frases = s => s.replace(/\n/g, ' ').replace(/([\wáéíóúñü»)%°]{3}[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡«])/g, '$1\u0001').split('\u0001');
  const SER = '\\b(?:es|son|fue|era|eran|considerad[oa]s?)\\b[^.]{0,30}';
  // [qué dice el texto, qué tan bueno es, pregunta, solo en estos grupos]
  const PREG = [
    [/(subastad[oa]|vendid[oa]s? (en|por)|se vendió)[^.]*(dólares|euros|libras|millones)/i, 3.9, '¿Cuánto pagaron?', ['arte', 'economia']],
    [/(robad[oa]s?|falsific|falso)/i, 3.4, '¿Qué escondía?', ['arte']],
    [/(pintad[oa]s?|esculpid[oa]s?|realizad[oa]s?|obra|óleo[^.]{0,40})\b[^.]{0,50}\b(por|de|del|de la) (el |la )?(pintor|pintora|escultor|escultora|artista|arquitecto|arquitecta)/i, 3.1, '¿De quién es esta obra?', ['arte']],
    [/\b(representa|retrata|simboliza)n?\b/i, 2.9, '¿Qué representa?', ['arte']],
    [/(causad|provocad|desencaden|estall|colaps|quiebra)/i, 3.1, '¿Qué pasó?', ['economia']],
    [/(propuest|formulad|acuñad|plantead|introducid)[oa]s?\b[^.]*\bpor\b/i, 2.9, '¿A quién se le ocurrió?', ['economia']],
    [/(surgi[óe]|nació|se originó|tuvo su origen|apareció)\b[^.]*\ben\b/i, 2.5, '¿Dónde y cuándo empezó?', ['arte', 'economia']],
    [/(debe su nombre|nombre (proviene|viene|deriva|se debe|procede)|(recibe|reciben|recibió) su nombre)/i, 3.6, '¿De dónde salió su nombre?'],
    [/(por error|por casualidad|accidentalmente|de forma accidental)/i, 4, 'Hubo una casualidad de por medio. ¿Cuál?'],
    [new RegExp(SER + '(más|mayor|menor)\\b[^.]{0,70}(del mundo|de la historia|del planeta|del universo|del sistema solar|de la Tierra|de todos los tiempos)', 'i'), 3.8, '¿Qué récord tiene?'],
    [new RegExp(SER + '(el|la|los|las) únic[oa]s?', 'i'), 3.6, '¿Qué lo hace único?'],
    [/(venenos|tóxic|letal|mortal(es)?\b|peligros)/i, 3.2, '¿Qué tan peligroso es?'],
    [/\b(se extingui|extint[oa]s?\b)/i, 3, '¿Todavía existe?', [undefined]],
    [/(inventad[oa]s?|inventó|patentad[oa]|diseñad[oa]s? por|cread[oa]s? por|desarrollad[oa]s? por)/i, 3, '¿De quién fue la idea?'],
    [/(descubiert[oa]s?|descubrió)[^.]*\bpor\b/i, 2.8, '¿Quién lo descubrió?'],
    [/(ocurre cuando|se produce cuando|se debe a|debido a|porque|a causa de|gracias a)/i, 2.6, '¿Por qué es así?'],
    [/(capa[cz]|capaces) de/i, 2.8, '¿Qué es capaz de hacer?'],
    [/(a diferencia de|se diferencia|se distingue)/i, 2.3, '¿Qué lo hace diferente?'],
    [/(sirven? para|se (utiliza|usa|emplea)n? para|(utilizad|usad|emplead)[oa]s? para|su función)/i, 2.4, '¿Para qué sirve?'],
    [/(se alimenta|su dieta|depreda)/i, 2.4, '¿Qué come?'],
  ];
  const cifras = f => (f.match(/\d[\d.,]*/g) || []).length;
  function gancho(s, k) {
    let m = { s: '', q: '', p: 0 };
    frases(s).forEach((f, i) => {
      if (f.length < 40 || f.length > 250 || !/[.!?»)]$/.test(f)) return;
      const n = cifras(f), feo = (/^(Este|Esta|Estos|Estas|Dich|Además|También|Así|Por |Asimismo|Aunque|Entre ellos|Otro|Otra|Ambos|Sin embargo|Pero|No obstante|En cambio|Al igual)/.test(f) ? .8 : 0) + Math.max(0, n - 1) * 1.1 + (/[(;:]/.test(f) ? .4 : 0) + (f.length > 190 ? .5 : 0);
      for (const [re, p, q, gr] of PREG) if ((!gr || gr.includes(tema(k).g)) && re.test(f) && !(q === '¿Para qué sirve?' && k === 'animales') && !(q === '¿Todavía existe?' && /peligro de/.test(f))) { const v = p - feo; if (v > m.p) m = { s: f, q, p: v }; break; }
      if (!n && f.length < 150 && i) { let p = 0; if (/\b(más|menos|mayor|menor)\b(?! (de|o menos|que)\b)/i.test(f)) p += 1; if (/(récord|jamás|\bnunca\b|misteri|extrañ|curios|sorprend|a pesar de|gigant|imposible|secret|leyenda|paradoj)/i.test(f)) p += 1.6; p -= feo; if (p > 1.3 && p > m.p) m = { s: f, q: '', p }; }
    });
    return m;
  }
  const corto = (s, n = 190) => { s = s.replace(/\n/g, ' '); if (s.length <= n) return s; const c = s.slice(0, n + 15), p = c.lastIndexOf('. '); return p > 70 ? c.slice(0, p + 1) : c.slice(0, c.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…'; };
  const GEN = ['¿Ya sabías qué es esto?', '¿Habías oído de esto?', '¿Se lo podrías explicar a alguien?', '¿Qué crees que es?'];
  // Lo que se ve antes de tocar y lo que aparece después
  const pregunta = c => c.pr || (c.g || c.en ? '' : GEN[[...c.id].reduce((a, x) => a + x.charCodeAt(0), 0) % GEN.length]);
  const respuesta = c => c.g || corto(c.x);

  // ---- Reserva: siempre hay tarjetas listas, aunque internet tarde
  let reserva = lee(KR); reserva = Array.isArray(reserva) ? reserva : []; let reponiendo = null, falla = null, luego = 0;
  const tengo = new Set(reserva.map(c => c.id)), calientes = new Map();
  const vivas = () => [...raiz.querySelectorAll('.ds-po,.ds-v')].filter(e => e._c && !e._vista && !e._fija).map(e => e._c);
  const guardaR = () => { const m = new Map(); [...vivas(), ...rejilla, ...reserva].forEach(c => m.set(c.id, c)); const v = new Set(G.vistos); try { localStorage.setItem(KR, JSON.stringify([...m.values()].filter(c => !v.has(c.id)).slice(0, 170))); } catch {} };
  const otros = () => { const m = elegidos(); return Object.keys(TEMAS).filter(k => !m.includes(k) && !TEMAS[k].nasa); };
  const hayVideo = () => G.videos && puedeVideo && !lenta();
  const calienta = c => { if (calientes.has(c.id)) return; calientes.set(c.id, [c.m, c.i].map(u => { const i = new Image(); i.referrerPolicy = 'no-referrer'; i.src = u; return i; })); if (calientes.size > 30) calientes.delete(calientes.keys().next().value); };
  async function trae(k, video) {
    const t = tema(k), visto = new Set(G.vistos), [l, hubo] = await (t.nasa ? nasa(k) : video ? videos(k) : fotos(k));
    const par = c => (c.id[0] === 'v' ? 'w' : 'v') + c.id.slice(1), n = l.filter(c => !visto.has(c.id) && !tengo.has(c.id) && !tengo.has(par(c))); n.forEach(c => tengo.add(c.id));
    // Si el tema se está acabando, busca más lejos
    if (!video && !t.nasa) { if (!hubo && G.topes[k]) G.topes[k] = Math.max(40, Math.floor(G.topes[k] / 2)); else if (!hubo) G.topes[k] = Math.max(20, Math.floor((t.tope || 400) / 2)); else if (n.length < 3) G.topes[k] = Math.min(9500, Math.round((G.topes[k] || t.tope || 600) * 1.6)); }
    return n;
  }
  const pide = async (k, v) => {
    const n = await trae(k, v);
    // Con muchos temas, cada uno guarda menos: así caben todos. Se quedan las de mejor gancho
    if (!v) { const cabe = Math.max(4, Math.ceil(110 / Math.max(1, elegidos().length))) - reserva.filter(c => c.k === k && !c.v).length; n.sort((a, b) => b.p - a.p).splice(Math.max(3, cabe)).forEach(c => tengo.delete(c.id)); }
    reserva.push(...n); return n.length;
  };
  function repon(ya) {
    const nada = {}, vacio1 = () => reserva.length < RESERVA + 70 && elegidos().some(k => (nada[k] || 0) < 2 && !reserva.some(c => c.k === k)); // cada tema tiene al menos una tarjeta
    const nv = () => reserva.filter(c => c.v).length, falta = () => reserva.length < RESERVA || vacio1() || hayVideo() && nv() < 8 && reserva.length < RESERVA + 30;
    if (reponiendo || !elegidos().length || !falta() || !ya && Date.now() < luego) return reponiendo;
    return reponiendo = (async () => {
      falla = null; let vacias = 0, bien = 0;
      const obrero = async n => {
        await espera(n * 60);
        while (falta() && vacias < 9) {
          const mios = elegidos(); if (!mios.length) return; const cuantas = k => reserva.filter(c => c.k === k).length;
          const conV = mios.filter(k => tema(k).v), v = nv(), pideV = hayVideo() && conV.length && v < VIDEOS && (n === 1 && v < 8 || Math.random() < .4);
          const ot = otros(), k = pideV ? sortea(conV) : G.nuevo && ot.length && Math.random() < .15 ? sortea(ot) : mios.slice().sort((a, b) => (nada[a] || 0) - (nada[b] || 0) || cuantas(a) / peso(a) - cuantas(b) / peso(b) || Math.random() - .5)[n % mios.length];
          try { if (await pide(k, pideV)) { bien++; if (abierta) llena(); } else { vacias++; nada[k] = (nada[k] || 0) + 1; } } catch (e) { falla = e; vacias += 3; nada[k] = (nada[k] || 0) + 1; await espera(300); }
        }
      };
      await Promise.all([0, 1, 2].map(obrero)); if (bien) falla = null; luego = bien ? 0 : Date.now() + 20000; graba(); guardaR();
    })().finally(() => { reponiendo = null; if (abierta) llena(); });
  }
  // Escoge la siguiente tarjeta: pesa tus gustos, no repite tema seguido y prefiere los mejores ganchos
  let ultimo = '';
  function saca(tipo, holgado, chicas) {
    const mios = new Set(elegidos()); let l = tipo === 'video' ? reserva.filter(c => c.v) : tipo === 'foto' ? reserva.filter(c => !c.v) : reserva; if (!l.length) return null;
    const nuevo = G.nuevo && Math.random() < .2, a = l.filter(c => mios.has(c.k) !== nuevo); if (a.length) l = a;
    const b = l.filter(c => c.k !== ultimo); if (b.length) l = b; else if (!holgado && reponiendo && mios.size > 1) return null;
    const k = sortea([...new Set(l.map(c => c.k))]), c = l.filter(c => c.k === k).map(c => [c, c.p + Math.random() * 1.8]).sort((a, b) => b[1] - a[1])[0][0];
    reserva.splice(reserva.indexOf(c), 1); c.otro = !mios.has(k); ultimo = k; if (!chicas) calienta(c); return c;
  }
  function haceReto(c) { // convierte una tarjeta en un reto de adivinar
    if (!c || c.dib || c.en || c.t.length > 42 || c.k === 'animales' && !c.la) return false;
    const l = revuelve([...(nombres[c.k] || [])].filter(n => n !== c.t && n.length < 42 && !/^[A-Z][a-z]+ [a-z]+$/.test(n))).slice(0, 2); if (l.length < 2) return false; c.o = revuelve([c.t, ...l]); return true;
  }

  // ---- Comentarios reales: publicaciones públicas de Bluesky, en español y sobre el mismo tema
  const VETO = /\b(trump|biden|milei|bukele|maduro|petro|amlo|sheinbaum|morena|psoe|podemos|vox|pp|s[aá]nchez|ayuso|feij[oó]o|abascal|putin|netanyahu|israel|gaza|palestin\w*|hamas|facha\w*|fascis\w*|nazi\w*|genocid\w*|woke|derechas?|izquierdas?|elecciones|onlyfans|porn\w*|sexo|sexual\w*|nsfw|polla|follar\w*|tetas?|culo\w*|verga\w*|pene|puta\w*|puto\w*|mierda\w*|cabr[oó]n\w*|gilipoll\w*|coño|joder|pendej\w*|ching\w*|maric[oó]n\w*|suicid\w*|viol(ar|aci[oó]n|ador)\w*|crypto|bitcoin|sorteo|descuento|cup[oó]n)\b/i;
  const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), coms = new Map();
  const TCOM = { curiosidades: 'curiosidad científica', espacio: 'astronomía', nasa: 'NASA', ingenieria: 'ingeniería', robots: 'robótica', autos: 'coche eléctrico', energia: 'energía renovable', fisica: 'física cuántica', computacion: 'programación', animales: 'biodiversidad', tierra: 'geología', mate: 'matemáticas', antigua: 'arqueología', arte: 'pintura al óleo', estilos: 'historia del arte', artemx: 'muralismo', arquitectura: 'arquitectura', diseno: 'diseño gráfico', moda: 'historia de la moda', foto: 'fotografía analógica', musica: 'música clásica', escena: 'danza contemporánea', economia: 'ciencia económica', dinero: 'numismática', artedinero: 'mercado del arte', crisis: 'historia económica', decisiones: 'economía conductual', comercio: 'comercio internacional' };
  async function buscaCom(term, extra) {
    const j = await baja('https://api.bsky.app/xrpc/app.bsky.feed.searchPosts?', { q: `"${term}"${extra ? ' ' + extra : ''}`, lang: 'es', limit: 40, sort: 'top' }), quien = new Set(), dicho = new Set(), t = plano(term);
    return (j.posts || []).map(p => ({ n: p.author?.displayName || p.author?.handle || '', h: p.author?.handle || '', t: String(p.record?.text || '').replace(/https?:\/\/\S+|\b[\w-]+\.(com|es|org|net|mx)\/\S*/g, '').replace(/(\s*#[\wáéíóúñü]+)+\s*$/i, '').replace(/\n{2,}/g, '\n').trim(), l: num(p.likeCount), r: num(p.replyCount), ts: Date.parse(p.record?.createdAt) || 0, u: `https://bsky.app/profile/${p.author?.did}/post/${String(p.uri).split('/').pop()}`, mal: (p.labels || []).length || (p.author?.labels || []).some(x => !/^!no-unauth/.test(x.val)) }))
      .filter(c => { const k = plano(c.t); if (c.mal || c.t.length < 25 || c.t.length > 300 || !k.includes(t) || VETO.test(c.t) || VETO.test(c.n) || quien.has(c.h) || dicho.has(k) || (c.t.match(/[#@]/g) || []).length > 2) return false; quien.add(c.h); dicho.add(k); return true; })
      .sort((a, b) => b.l + b.r * 2 + (/[?¿]/.test(b.t) ? 4 : 0) - a.l - a.r * 2 - (/[?¿]/.test(a.t) ? 4 : 0)).slice(0, 20);
  }
  function comentarios(c) {
    if (!coms.has(c.id)) coms.set(c.id, (async () => {
      const w = c.t.split(' '), term = (w.length > 4 ? w.slice(0, 4) : w).join(' ').replace(/["«»]/g, '').replace(/ (de|del|la|el|los|y|en|a)$/, '');
      let l = c.en ? [] : await buscaCom(term, c.cx.split(' ').slice(0, 2).join(' ')); if (l.length >= 2) return { l, de: '' };
      const g = c.k[0] === '+' ? c.k.slice(1) : TCOM[c.k], m = await (coms.get('t' + c.k) || coms.set('t' + c.k, buscaCom(g)).get('t' + c.k)); return { l: [...l, ...m.filter(x => !l.some(y => y.u === x.u))], de: g, propios: l.length };
    })().catch(e => { coms.delete(c.id); coms.delete('t' + c.k); throw e; }));
    return coms.get(c.id);
  }
  const hace = ts => { const m = (Date.now() - ts) / 6e4; return m < 60 ? `${Math.max(1, m | 0)} min` : m < 1440 ? `${m / 60 | 0} h` : m < 43200 ? `${m / 1440 | 0} d` : m < 525600 ? `${m / 43200 | 0} mes${m < 86400 ? '' : 'es'}` : `${m / 525600 | 0} año${m < 1051200 ? '' : 's'}`; };
  const color = s => `hsl(${[...s].reduce((a, x) => a * 31 + x.charCodeAt(0) >>> 0, 7) % 360} 45% 38%)`;

  // ---- Pantalla
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = { cor: '<path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 7.500 2.800C19.500 15.400 12 20 12 20z"/>', com: '<path d="M20 11.500a7.500 7.500 0 0 1-11 6.600L4 19.500l1.400-4.600A7.500 7.500 0 1 1 20 11.500z"/>', nota: '<path d="M6 4h12v16l-6-4-6 4z"/>', menos: '<path d="M6 6l12 12M18 6L6 18"/>', casa: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', lupa: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>', play: '<path d="M7 4.500l12 7.500-12 7.500z"/>', tu: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/>', atras: '<path d="M15 5l-7 7 7 7"/>', marca: '<path d="M12 2.500l2.400 7.100 7.100 2.400-7.100 2.400L12 21.500l-2.400-7.100L2.500 12l7.100-2.400z"/>' };
  const PAG = [['inicio', 'Inicio', I.casa], ['explorar', 'Explorar', I.lupa], ['videos', 'Videos', I.play], ['tu', 'Tú', I.tu]];
  raiz.innerHTML = `<header class="ds-top"><i class="ds-lo">${svg(I.marca)}</i><h1>Descubre</h1><span class="ds-n"></span></header>
<div class="ds-pg" data-pg="inicio"><div class="ds-ci" role="group" aria-label="Temas"></div><div class="ds-mu"></div></div>
<div class="ds-pg" data-pg="explorar"><form class="ds-bu"><input type="search" enterkeyhint="search" autocomplete="off" maxlength="40" placeholder="Busca lo que sea: Frida, café, trenes…" aria-label="Buscar un tema"></form><div class="ds-fi" role="group" aria-label="Filtrar por tema"></div><div class="ds-re"></div></div>
<div class="ds-pg ds-vi" data-pg="videos"></div>
<div class="ds-pg" data-pg="tu"></div>
<section class="ds-li" hidden><header><button type="button" class="ds-b" data-ds="atras" aria-label="Volver">${svg(I.atras)}</button><h2></h2></header><div class="ds-ls"><div class="ds-mu"></div></div></section>
<nav class="ds-na" aria-label="Secciones de Descubre">${PAG.map(([k, n, d]) => `<button type="button" data-pa="${k}">${svg(d)}<span>${n}</span></button>`).join('')}</nav>
<div class="ds-tem" hidden><div class="ds-in"><h2>¿Qué quieres descubrir?</h2><p>Elige los que quieras. Los que te gusten saldrán más seguido.</p><div class="ds-gs"></div><h3>Algo más</h3><div class="ds-ch ds-mp"></div>
<form class="ds-pf"><input type="text" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="Otro tema: grabado, café…" aria-label="Agregar otro tema"><button aria-label="Agregar tema">+</button></form>
<div><label class="ds-sw"><input type="checkbox" data-op="nuevo"><b>A veces, algo fuera de mis temas</b></label><label class="ds-sw"><input type="checkbox" data-op="videos"><b>Videos (gastan más datos)</b></label><label class="ds-sw"><input type="checkbox" data-op="aviso"><b>Avisarme cada ${AVISO} tarjetas</b></label></div>
<button type="button" class="ds-pri" data-ds="listo">Empezar</button></div></div>
<div class="ds-fo" hidden data-ds="atras"></div><section class="ds-ho" role="dialog" aria-modal="true" hidden></section><p class="ds-av" role="status" hidden></p>`;
  const q = (s, e = raiz) => e.querySelector(s), qq = (s, e = raiz) => [...e.querySelectorAll(s)], pag = k => q(`[data-pg=${k}]`);
  const pIni = pag('inicio'), mIni = q('.ds-mu', pIni), pExp = pag('explorar'), rej = q('.ds-re'), pVid = pag('videos'), pTu = pag('tu'), lis = q('.ds-li'), lisS = q('.ds-ls'), pt = q('.ds-tem'), hoja = q('.ds-ho'), fondo = q('.ds-fo'), av = q('.ds-av'), cont = q('.ds-n');
  let abierta = false, donde = 'inicio', rejilla = [], tA;
  const avisa = t => { av.textContent = t; av.hidden = false; clearTimeout(tA); tA = setTimeout(() => av.hidden = true, 2200); };
  const vibra = p => { try { navigator.vibrate?.(p); } catch {} };
  function dia() { const h = hoy(); if (G.dia !== h) { const a = new Date(); a.setDate(a.getDate() - 1); G.dias = G.dia === a.toLocaleDateString('sv') ? G.dias + 1 : 1; G.dia = h; G.n = 0; G.circ = {}; graba(); } cont.textContent = G.dias > 1 ? `🔥 ${G.dias} días` : ''; }
  // El botón de atrás del teléfono cierra lo que esté encima, en vez de salirse
  const capas = []; const capa = f => { capas.push(f); history.pushState({ ds: capas.length }, ''); }, atras = () => { if (capas.length) history.back(); };
  addEventListener('popstate', () => { if (abierta && capas.length) capas.pop()(); });

  // Foto o video de una tarjeta
  const fondoUrl = u => `background-image:url(&quot;${esc(u.replace(/["()\\\s]/g, x => '%' + x.charCodeAt(0).toString(16)))}&quot;)`;
  const mini = (c, u = c.m) => `<i${c.dib ? ' class="ds-pa"' : ''}><img src="${esc(u)}" data-otra="${esc(u === c.m ? c.i : c.m)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></i>`;
  // Wikimedia rechaza ráfagas de pedidos: si una imagen falla, se vuelve a pedir con calma
  raiz.addEventListener('error', e => {
    const m = e.target; if (m.tagName !== 'IMG') return; const n = m._n = (m._n || 0) + 1; if (n > 4) return m.remove();
    setTimeout(() => { if (!m.isConnected) return; const u = n === 3 && m.dataset.otra || m.getAttribute('src'); m.removeAttribute('src'); m.src = u; }, 900 * 2 ** (n - 1) + alea(900));
  }, true);
  const media = (c, reto) => `<i style="${fondoUrl(c.m)}"></i>` + (c.v ? `<video muted loop playsinline preload="none" poster="${esc(c.i)}" aria-label="${reto ? 'Video del reto' : esc(c.t)}"></video>` : `<img src="${esc(c.i)}" data-otra="${esc(c.m)}" alt="${reto ? 'Foto del reto' : esc(c.d ? `${c.t}: ${c.d}` : c.t)}" decoding="async" referrerpolicy="no-referrer">`);
  const listaImg = e => qq('img', e).forEach(m => { const ya = () => m.classList.add('ds-ya'); m.complete && m.naturalWidth ? ya() : m.onload = ya; });
  const acc = (a, d, t, on) => `<button type="button" class="ds-a" data-ds="${a}" aria-label="${t}"${a === 'like' || a === 'nota' ? ` aria-pressed="${!!on}"` : ''}>${svg(d)}<span></span></button>`;
  const guardado = c => G.guard.some(x => x.id === c.id);
  // Texto con la pregunta abierta: la respuesta sale al tocar
  function texto(c, abierto) {
    const p = pregunta(c), en = c.en ? ' lang="en"' : '';
    if (!p) return `<h3${en}>${esc(c.t)}</h3><p class="ds-r"${en}>${esc(respuesta(c))}</p>${ligas(c)}`;
    return `<h3>${esc(c.t)}</h3><p class="ds-p">${esc(p)}</p>` + (abierto ? `<p class="ds-r ds-sale">${esc(respuesta(c))}</p>${ligas(c)}<div class="ds-sa"><button type="button" data-ds="si">Ya lo sabía</button><button type="button" data-ds="no">No tenía idea</button></div>` : `<button type="button" class="ds-ve" data-ds="revela">Ver respuesta</button>`);
  }
  const ligas = c => `<p class="ds-l"><button type="button" data-ds="mas">Leer más</button></p>`;
  function post(c, fija) {
    const e = document.createElement('article'), T = tema(c.k); e.className = 'ds-po'; e._c = c; e._fija = fija; e.style.setProperty('--dc', T.c);
    const r = Math.min(1.5, Math.max(.8, c.r || 1));
    e.innerHTML = `<div class="ds-pk"><b>${esc(T.n)}</b>${c.o ? '<em>Reto</em>' : c.otro ? '<em>Algo nuevo</em>' : ''}<button type="button" data-ds="menos" aria-label="Ver menos de ${esc(T.n)}">${svg(I.menos)}</button></div>
<div class="ds-im${c.dib ? ' ds-dib' : ''}" style="aspect-ratio:${r.toFixed(2)}">${media(c, c.o)}</div>
<div class="ds-ac">${acc('like', I.cor, 'Me gusta')}${acc('coms', I.com, 'Comentarios')}${acc('nota', I.nota, 'Guardar', guardado(c))}</div>
<div class="ds-te">${c.o ? `<h3>¿Qué es esto?</h3><div class="ds-op">${c.o.map(o => `<button type="button" data-ds="resp">${esc(o)}</button>`).join('')}</div>` : texto(c)}</div><button type="button" class="ds-cp" data-ds="coms" hidden></button>`;
    listaImg(e); return e;
  }
  function vid(c) {
    const e = document.createElement('article'); e.className = 'ds-v'; e._c = c; e.style.setProperty('--dc', tema(c.k).c);
    e.innerHTML = `<div class="ds-im${c.r > .8 ? ' ds-ent' : ''}">${media(c)}</div><div class="ds-te"><b>${esc(tema(c.k).n)}</b><div class="ds-tt">${texto(c)}</div></div><div class="ds-as">${acc('like', I.cor, 'Me gusta')}${acc('coms', I.com, 'Comentarios')}${acc('nota', I.nota, 'Guardar', guardado(c))}</div>`; listaImg(e); return e;
  }

  // ---- Qué estás viendo: reproduce solo ese video y aprende de cuánto tiempo te quedas
  let actual = null, desde = 0, tC, vistasHoy = 0;
  const prepara = e => { const v = e && q('video', e); if (v && !v.src && e._c) { v.preload = 'auto'; v.src = e._c.v; } };
  function suelta() { clearTimeout(tC); if (!actual) return; const s = (Date.now() - desde) / 1000, e = actual; actual = null; e.classList.remove('ds-on1'); q('video', e)?.pause(); if (e._toco) return; if (s < 1) suma(e._c.k, -.06); else if (s > 8) suma(e._c.k, .08); }
  function enfoca(e) {
    if (e === actual) return; suelta(); actual = e; desde = Date.now(); e.classList.add('ds-on1'); prepara(e); const v = q('video', e); if (v) { if (calma.matches) v.controls = true; else v.play().catch(() => {}); }
    let s = e.nextElementSibling; while (s && !s._c) s = s.nextElementSibling; prepara(s);
    if (!e._vista) { e._vista = true; dia(); if (!e._fija || !G.vistos.includes(e._c.id)) { G.n++; vistasHoy++; G.vistos.push(e._c.id); graba(); } }
    // Si te detienes, trae los comentarios para enseñarte el mejor
    tC = setTimeout(() => muestraCom(e), 700); if (abierta) llena();
  }
  async function muestraCom(e) { if (e._com || lenta()) return; e._com = true; try { const r = await comentarios(e._c), n = r.l.length + mios(e._c).length; const s = q('[data-ds=coms] span', e); if (s && n) s.textContent = n; const p = q('.ds-cp', e), m = r.l[0]; if (p && m && !r.de) { const t = plano(e._c.t.split(' ')[0]), f = frases(m.t).find(f => plano(f).includes(t)) || m.t; p.innerHTML = `<b>${esc(m.n.slice(0, 26))}</b> ${esc(corto(f, 110))}`; p.hidden = false; } } catch { e._com = false; } }
  const mira = r => new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting && x.target._c) enfoca(x.target); }, r);
  const oIni = mira({ root: pIni, rootMargin: '-45% 0px -45% 0px' }), oLis = mira({ root: lisS, rootMargin: '-45% 0px -45% 0px' }), oVid = mira({ root: pVid, threshold: .6 });

  // ---- Inicio
  let nIni = 0;
  const pendientes = (m, r) => qq('.ds-po', m).filter(e => e.offsetTop > r.scrollTop + r.clientHeight).length;
  const estado = (m, t, b) => { let e = q(':scope>.ds-es', m); if (!t) return e?.remove(); if (!e) { e = document.createElement('div'); e.className = 'ds-es'; } e.innerHTML = `${b ? '' : '<div class="ds-ca"></div>'}<p>${t}</p>${b ? '<button type="button" class="ds-pri" data-ds="otra">Intentar de nuevo</button>' : ''}`; m.append(e); };
  const vacio = () => navigator.onLine === false ? 'No hay internet. Conéctate para traer cosas nuevas.' : falla ? 'La conexión está fallando.' : 'No encontré más de esto. Prueba con otros temas.';
  function llenaIni() {
    let n = 0; while (pendientes(mIni, pIni) < 4 && n++ < 6) {
      const qv = nIni % 3 === 1 && hayVideo(), reto = nIni > 2 && nIni % 6 === 4, c = saca(qv ? 'video' : 'foto', nIni > 0 && pendientes(mIni, pIni) < 1) || (reserva.length ? saca('', !nIni) : null); if (!c) break;
      estado(mIni, ''); if (reto) haceReto(c); const e = post(c); mIni.append(e); oIni.observe(e); nIni++;
      if (nIni % 8 === 3) estante();
      if (G.aviso && nIni % AVISO === 0) { const d = document.createElement('div'); d.className = 'ds-de'; d.innerHTML = `<h3>Ya van ${AVISO} seguidas</h3><p>Buen momento para una pausa. Si quieres, sigue bajando.</p><button type="button" data-pa="tu">Ver lo que guardé</button>`; mIni.append(d); }
    }
    if (!pendientes(mIni, pIni)) estado(mIni, reponiendo ? 'Trayendo cosas nuevas…' : vacio(), !reponiendo);
  }
  function estante() { // fila de videos para escoger, como en Instagram
    const l = []; for (let i = 0; i < 6; i++) { const c = saca('video', true, true); if (!c) break; l.push(c); } if (l.length < 3) { reserva.push(...l); return; }
    const d = document.createElement('div'); d.className = 'ds-et'; d.innerHTML = `<h3>Videos para ti</h3><div>${l.map((c, i) => `<button type="button" data-es="${i}" style="--dc:${tema(c.k).c}">${mini(c, c.i)}<span>${esc(c.t)}</span></button>`).join('')}</div>`; d._l = l; mIni.append(d);
  }
  function circulos() { q('.ds-ci').innerHTML = elegidos().map(k => { const t = tema(k), c = reserva.find(c => c.k === k && !c.dib) || reserva.find(c => c.k === k); return `<button type="button" data-ci="${esc(k)}" style="--dc:${t.c}" class="${G.circ[k] ? 'ds-ya' : ''}${c ? '' : ' ds-sin'}">${c ? mini(c) : `<i>${esc(t.n[0])}</i>`}<span>${esc(t.n.replace(/ \(.*| y .*/, ''))}</span></button>`; }).join('') + `<button type="button" data-ds="temas"><i>+</i><span>Temas</span></button>`; }

  // ---- Lista: lo que abriste desde Explorar, un tema o tus guardados
  let fuente = null, nLis = 0;
  function abreLista(titulo, l, k) {
    suelta(); oLis.disconnect(); const m = q('.ds-mu', lis); m.replaceChildren(); q('h2', lis).textContent = titulo; fuente = { l: l.slice(), k, fija: !k && titulo === 'Guardados', t: 0 }; nLis = 0; lis.hidden = false; lisS.scrollTop = 0; llenaLis();
    capa(() => { suelta(); if (!fuente.fija) devuelve(fuente.l.filter(c => !rejilla.includes(c))); fuente = null; lis.hidden = true; oLis.disconnect(); m.replaceChildren(); guardaR(); retoma(); });
  }
  async function llenaLis() {
    const f = fuente, m = q('.ds-mu', lis); if (!f) return;
    while (f.l.length && pendientes(m, lisS) < 3) { const c = f.l.shift(); estado(m, ''); const e = post(c, f.fija); m.append(e); oLis.observe(e); nLis++; }
    if (f.l.length || f.fija || !f.k || f.pide) return; const propio = reserva.filter(c => c.k === f.k); if (propio.length) { reserva = reserva.filter(c => c.k !== f.k); f.l.push(...propio); return llenaLis(); }
    f.pide = true; if (!pendientes(m, lisS)) estado(m, 'Trayendo más…');
    try { const l = await trae(f.k, hayVideo() && tema(f.k).v && f.t % 3 === 1); f.l.push(...l.sort((a, b) => b.p - a.p)); f.t = l.length ? f.t + 1 : f.t + 1; f.mal = l.length ? 0 : (f.mal || 0) + 1; } catch { f.mal = 9; } f.pide = false;
    if (fuente !== f) return; if (f.l.length || f.mal < 4) return llenaLis(); if (!pendientes(m, lisS)) { estado(m, vacio(), true); f.mal = 0; }
  }

  // ---- Explorar
  let filtro = '', buscaN = 0;
  const cuadro = (c, i, g) => `<button type="button" data-re="${i}" class="${g ? 'ds-gr' : ''}" style="--dc:${tema(c.k).c}">${mini(c, g ? c.i : c.m)}${c.v ? svg(I.play) : ''}<span>${esc(g && c.pr ? `${c.t}. ${c.pr}` : c.t)}</span></button>`;
  // Lo que buscaste y no es de tus temas no se mezcla con Inicio
  const devuelve = l => { const v = new Set(G.vistos), m = new Set(elegidos()); l.forEach(c => { if (v.has(c.id) || reserva.includes(c)) return; if (TEMAS[c.k] || m.has(c.k)) reserva.push(c); else tengo.delete(c.id); }); };
  function pintaFil() { q('.ds-fi').innerHTML = ['', ...elegidos(), ...(filtro && !elegidos().includes(filtro) ? [filtro] : [])].map(k => `<button type="button" data-fi="${esc(k)}" aria-pressed="${k === filtro}">${k ? esc(tema(k).n) : 'Todo'}</button>`).join(''); }
  function sumaRej(l) {
    estado(rej, ''); const base = rejilla.length; rejilla.push(...l); const h = l.map((c, i) => { const n = base + i, b = n % 18; return cuadro(c, n, b === 1 || b === 9); }).join(''); rej.insertAdjacentHTML('beforeend', h);
  }
  async function llenaExp() {
    if (rejilla.length && rej.scrollHeight - 0 > pExp.scrollTop + pExp.clientHeight * 2) return; const id = buscaN;
    if (!filtro) { const l = []; while (l.length < 18) { const c = saca(l.length % 4 === 1 && hayVideo() ? 'video' : 'foto', true, true) || saca('', true, true); if (!c) break; l.push(c); } if (l.length) sumaRej(l); if (!rejilla.length) estado(rej, reponiendo ? 'Trayendo cosas nuevas…' : vacio(), !reponiendo); return; }
    if (llenaExp.v) return; llenaExp.v = true; if (!rejilla.length) estado(rej, `Buscando ${tema(filtro).n.toLowerCase()}…`); let l = reserva.filter(c => c.k === filtro); reserva = reserva.filter(c => c.k !== filtro);
    try { if (l.length < 9) for (let i = 0; i < 4 && l.length < 9; i++) l.push(...await trae(filtro, i === 1 && hayVideo() && tema(filtro).v)); } catch (e) { falla = e; } llenaExp.v = false;
    if (id !== buscaN) { devuelve(l); return llenaExp(); } if (l.length) sumaRej(l); else if (!rejilla.length) estado(rej, falla ? vacio() : `No encontré nada con fotos de “${esc(tema(filtro).n)}”. Prueba con otra palabra.`, !!falla);
  }
  function filtra(k) { devuelve(rejilla); rejilla = []; filtro = k; buscaN++; falla = null; rej.replaceChildren(); pExp.scrollTop = 0; pintaFil(); llenaExp(); }

  // ---- Videos
  function llenaVid(primero) {
    if (primero) { const e = vid(primero), a = q('.ds-v.ds-on1', pVid); a ? a.after(e) : pVid.prepend(e); oVid.observe(e); e.scrollIntoView(); }
    while (qq('.ds-v', pVid).filter(e => !e._vista).length < 4) { const c = saca('video', true); if (!c) break; estado(pVid, ''); const e = vid(c); pVid.append(e); oVid.observe(e); }
    if (!qq('.ds-v', pVid).some(e => !e._vista && e !== actual)) estado(pVid, !G.videos ? 'Los videos están apagados. Los prendes en Tú → Temas y ajustes.' : !puedeVideo ? 'Este teléfono no puede reproducir estos videos.' : lenta() ? 'Tu internet está lento, así que pausé los videos.' : reponiendo || llenaVid.p ? 'Trayendo videos…' : vacio(), hayVideo() && !reponiendo && !llenaVid.p);
    if (hayVideo() && !llenaVid.p && reserva.filter(c => c.v).length < 4 && Date.now() > (llenaVid.t || 0)) { const l = elegidos().filter(k => tema(k).v); if (l.length) { llenaVid.p = true; Promise.allSettled([pide(sortea(l), true), pide(sortea(l), true)]).then(r => { llenaVid.p = false; const n = r.some(x => x.value > 0); llenaVid.t = n ? 0 : Date.now() + 3000; if (r.every(x => x.reason)) falla = r[0].reason; if (abierta && donde === 'videos') n ? llenaVid() : setTimeout(() => donde === 'videos' && llenaVid(), 3100); }); } }
  }

  // ---- Tú
  const esIOS = /iPhone|iPad/.test(navigator.userAgent);
  function pintaTu() {
    const t = G.si + G.no, top = Object.entries(G.puntos).filter(([k]) => TEMAS[k] || G.propios.includes(k.slice(1))).sort((a, b) => b[1] - a[1]).slice(0, 3).filter(x => x[1] > 1.1), nc = Object.values(G.coms).reduce((a, l) => a + l.length, 0);
    pTu.innerHTML = `<div class="ds-st"><p><b>${G.dias}</b>${G.dias === 1 ? 'día seguido' : 'días seguidos'}</p><p><b>${G.no}</b>cosas que no sabías</p><p><b>${G.mejor}</b>mejor racha de retos</p></div>
${top.length ? `<p class="ds-to">Lo que más te gusta: <b>${top.map(([k]) => esc(tema(k).n)).join(', ')}</b></p>` : ''}<button type="button" class="ds-aj" data-ds="temas">Temas y ajustes</button>${window.dsInstala ? '<button type="button" class="ds-aj" data-ds="instala">Poner Descubre en mi pantalla de inicio</button>' : esIOS && !navigator.standalone ? '<p class="ds-to">Para tenerla como app: abre esta página en Safari, toca Compartir y luego <b>Agregar a inicio</b>.</p>' : ''}
<h2>Guardados</h2>${G.guard.length ? `<div class="ds-re">${G.guard.slice().reverse().map((c, i) => `<button type="button" data-gu="${i}" style="--dc:${tema(c.k).c}">${mini(c)}${c.v ? svg(I.play) : ''}<span>${esc(c.t)}</span></button>`).join('')}</div>` : '<p class="ds-to">Lo que guardes aparecerá aquí.</p>'}${nc ? `<p class="ds-to">Has escrito ${nc} ${nc === 1 ? 'comentario' : 'comentarios'}.</p>` : ''}`;
  }

  function llena() {
    if (!abierta || !pt.hidden) return; const nv = reserva.filter(c => c.v).length;
    if (fuente) llenaLis(); else if (donde === 'inicio') { llenaIni(); if (q('.ds-ci .ds-sin')) circulos(); } else if (donde === 'explorar') llenaExp(); else if (donde === 'videos') llenaVid();
    if (reserva.length < 45 || hayVideo() && nv < 6) repon();
    clearTimeout(llena.g); llena.g = setTimeout(guardaR, 800);
  }
  function retoma() { // vuelve a lo que estaba a la vista
    if (!abierta || fuente) return; const p = pag(donde), m = p.getBoundingClientRect(), y = m.top + m.height / 2, e = qq('.ds-po,.ds-v', p).find(e => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }); if (e) enfoca(e); llena();
  }
  function ve(k) {
    if (k === donde && abierta && ve.ya) { pag(k).scrollTo({ top: 0, behavior: calma.matches ? 'auto' : 'smooth' }); return; }
    ve.ya = true; suelta(); donde = k; qq('.ds-pg').forEach(p => p.classList.toggle('ds-si', p.dataset.pg === k)); qq('[data-pa]').forEach(b => b.dataset.pa === k ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); raiz.dataset.en = k;
    if (k === 'explorar') pintaFil(); if (k === 'tu') pintaTu(); if (k === 'inicio') circulos(); retoma();
  }
  for (const p of [pIni, pExp, lisS]) p.addEventListener('scroll', () => { if (!p._t) p._t = setTimeout(() => { p._t = 0; if (abierta) llena(); }, 150); }, { passive: true });

  // ---- Hojas: comentarios y leer más
  function abreHoja(h, n) { hoja.innerHTML = h; hoja.setAttribute('aria-label', n); hoja.hidden = fondo.hidden = false; const v = actual && q('video', actual); v?.pause(); capa(() => { hoja.hidden = fondo.hidden = true; hoja.replaceChildren(); if (v && actual?.contains(v) && !calma.matches) v.play().catch(() => {}); }); }
  const mios = c => G.coms[c.id] || [];
  const unCom = (c, i) => `<li><i style="background:${color(c.h)}">${esc([...c.n.replace(/[^\p{L}\p{N}]/gu, '') || '?'][0].toUpperCase())}</i><div><p><b>${esc(c.n.slice(0, 40))}</b> <small>${hace(c.ts)}</small></p><p>${esc(c.t)}</p><p class="ds-cl">${c.l ? `<span>${svg(I.cor)}${c.l}</span>` : ''}<a href="${esc(c.u)}" target="_blank" rel="noopener">Ver en Bluesky</a></p></div></li>`;
  const elMio = (c, i) => `<li class="ds-mi"><i>Tú</i><div><p><b>Tú</b> <small>${hace(c.ts)}</small></p><p>${esc(c.t)}</p><p class="ds-cl"><button type="button" data-bo="${i}">Borrar</button></p></div></li>`;
  let deCom = null;
  async function abreCom(T) {
    const c = T._c; deCom = T; T._toco = true;
    abreHoja(`<div class="ds-hc"><h2>Comentarios</h2><button type="button" data-ds="atras">Cerrar</button></div><ul class="ds-co1"></ul><div class="ds-cv"></div><form class="ds-cf"><input type="text" maxlength="280" autocomplete="off" enterkeyhint="send" placeholder="¿Tú qué opinas?" aria-label="Tu comentario"><button>Enviar</button></form><p class="ds-cn">Los demás vienen de Bluesky. El tuyo solo lo ves tú.</p>`, 'Comentarios'); pintaMios();
    const z = q('.ds-cv', hoja); z.innerHTML = '<div class="ds-ca"></div>';
    try { const r = await comentarios(c); if (deCom !== T || hoja.hidden) return; const p = r.de ? r.propios : r.l.length; z.innerHTML = r.l.length ? `<ul>${r.l.slice(0, p).map(unCom).join('')}</ul>${r.de && r.l.length > p ? `<h3>Lo que dicen sobre ${esc(r.de)}</h3><ul>${r.l.slice(p).map(unCom).join('')}</ul>` : ''}` : '<p class="ds-to">Nadie ha hablado de esto todavía. Estrena los comentarios.</p>'; }
    catch { if (deCom === T && !hoja.hidden) z.innerHTML = '<p class="ds-to">No se pudieron traer los comentarios.</p>'; }
  }
  const pintaMios = () => { const u = q('.ds-co1', hoja); if (u) u.innerHTML = mios(deCom._c).map(elMio).reverse().join(''); };
  function abreMas(T) { const c = T._c, en = c.en ? ' lang="en"' : ''; T._toco = true; abreHoja(`<div class="ds-hc"><h2${en}>${esc(c.t)}</h2><button type="button" data-ds="atras">Cerrar</button></div><div class="ds-cv" tabindex="0">${c.la ? `<p class="ds-to">Nombre científico: <i lang="la">${esc(c.la)}</i></p>` : ''}<p class="ds-hx"${en}>${esc(c.x)}</p><p class="ds-l"><a target="_blank" rel="noopener" href="${esc(c.u)}">Ver en ${c.f}</a>${c.en ? `<a target="_blank" rel="noopener" href="https://translate.google.com/?sl=en&tl=es&op=translate&text=${encodeURIComponent((c.t + '\n\n' + c.x).slice(0, 1500))}">Traducir</a>` : ''}${c.cr ? `<a target="_blank" rel="noopener" href="${esc(c.cr)}">Autor del video</a>` : ''}</p></div>`, c.t); }

  // ---- Efectos
  function corazon(T, x, y) { if (calma.matches) return; const h = document.createElement('div'); h.className = 'ds-hh'; h.style.cssText = `left:${x}px;top:${y}px`; h.innerHTML = svg(I.cor); T.append(h); setTimeout(() => h.remove(), 800); }
  function chispas(T) { if (calma.matches) return; const f = document.createElement('div'); f.className = 'ds-fx'; f.innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20 + alea(14)}deg;--l:${90 + alea(110)}px;--e:${(.7 + Math.random() * .8).toFixed(2)}"></i>`).join(''); q('.ds-im', T).append(f); setTimeout(() => f.remove(), 900); }
  function gusta(T, si) { const b = q('[data-ds=like]', T); if ((b.getAttribute('aria-pressed') === 'true') === si) return; b.setAttribute('aria-pressed', si); suma(T._c.k, si ? .4 : -.4); T._toco = true; if (si) vibra(12); }

  // ---- Temas
  let marca = new Set(); const INI = ['arte', 'economia', 'curiosidades', 'estilos', 'dinero', 'espacio'];
  function abreTemas() {
    marca = new Set(G.temas || INI); qq('[data-op]').forEach(i => i.checked = G[i.dataset.op]); pintaTemas(); suelta(); pt.hidden = false; pt.scrollTop = 0; q('[data-ds=listo]').textContent = G.temas ? 'Listo' : 'Empezar';
    if (G.temas) capa(() => { pt.hidden = true; retoma(); }); else if (!reserva.length) { INI.slice(0, 3).forEach(k => pide(k).catch(() => {})); if (hayVideo()) pide('curiosidades', true).catch(() => {}); } // se adelanta mientras eliges
  }
  function pintaTemas() { q('.ds-gs').innerHTML = GRUPOS.map(([g, n]) => `<h3>${n}</h3><div class="ds-ch">${Object.entries(TEMAS).filter(([, t]) => (t.g || '') === g).map(([k, t]) => `<button type="button" data-tk="${k}" aria-pressed="${marca.has(k)}" style="--dc:${t.c}">${esc(t.n)}</button>`).join('')}</div>`).join(''); q('.ds-mp').innerHTML = G.propios.map((p, i) => `<button type="button" data-tq="${i}" aria-pressed="true" aria-label="Quitar ${esc(p)}">${esc(p)} ✕</button>`).join(''); }
  const palabra = t => t.replace(/[:|"\\]/g, ' ').replace(/(^|\s)-+/g, ' ').replace(/\s+/g, ' ').trim();
  const agrega = () => { const i = q('.ds-pf input'), t = palabra(i.value); i.value = ''; if (t.length > 1 && !G.propios.some(p => p.toLowerCase() === t.toLowerCase())) { G.propios.push(t); pintaTemas(); } };
  function listoTemas() {
    agrega(); if (!marca.size && !G.propios.length) return avisa('Elige al menos un tema.');
    const primera = !G.temas; G.temas = [...marca]; qq('[data-op]').forEach(i => G[i.dataset.op] = i.checked); graba();
    // deja solo lo que va con tus temas
    const m = new Set(elegidos()), va = x => (m.has(x.k) || !primera && G.nuevo && TEMAS[x.k] && !TEMAS[x.k].nasa) && (!x.v || G.videos), v = new Set(G.vistos), todo = new Map([...vivas(), ...rejilla, ...reserva, ...qq('.ds-et').flatMap(e => e._l)].map(c => [c.id, c]));
    reserva = [...todo.values()].filter(x => !v.has(x.id) && va(x) || (tengo.delete(x.id), false)); reserva.forEach(c => delete c.o); rejilla = []; rej.replaceChildren(); filtro = ''; oIni.disconnect(); oVid.disconnect(); actual = null; mIni.replaceChildren(); pVid.replaceChildren(); pIni.scrollTop = 0; nIni = 0; luego = 0;
    if (primera) { pt.hidden = true; repon(); ve('inicio'); } else { ve.ya = false; repon(); atras(); setTimeout(() => ve('inicio'), 60); }
  }

  // ---- Toques
  let tT = 0, tX;
  raiz.addEventListener('click', e => { // en la foto: un toque pausa el video, dos dan me gusta
    if (e.target.closest('button,a')) return; const T = e.target.closest('.ds-po,.ds-v'); if (!T || !e.target.closest('.ds-im') && !T.matches('.ds-v') || T._c.o && !T._res) return; const h = Date.now();
    if (h - tT < 320) { clearTimeout(tX); tT = 0; const r = T.getBoundingClientRect(); corazon(T, e.clientX - r.left, e.clientY - r.top); return gusta(T, true); }
    tT = h; const v = q('video', T); if (v) tX = setTimeout(() => v.paused ? v.play().catch(() => {}) : v.pause(), 330);
  });
  raiz.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, i = q('input', f);
    if (f.matches('.ds-pf')) agrega();
    if (f.matches('.ds-bu')) { const t = palabra(i.value); i.blur(); if (t.length > 1) { const k = Object.keys(TEMAS).find(k => plano(TEMAS[k].n) === plano(t)) || '+' + t; filtra(k); } else filtra(''); }
    if (f.matches('.ds-cf')) { const t = i.value.trim(); if (!t) return; i.value = ''; const c = deCom._c; (G.coms[c.id] ??= []).push({ t, ts: Date.now() }); const ks = Object.keys(G.coms); if (ks.length > 400) delete G.coms[ks[0]]; suma(c.k, .4); vibra(12); pintaMios(); hoja.querySelector('.ds-cv').scrollTop = 0; }
  });
  raiz.addEventListener('click', async e => {
    const b = e.target.closest('button,[data-ds]'); if (!b) return; const D = b.dataset;
    if (D.pa) return ve(D.pa);
    if (D.tk) { marca.has(D.tk) ? marca.delete(D.tk) : marca.add(D.tk); return b.setAttribute('aria-pressed', marca.has(D.tk)); }
    if (D.tq) { G.propios.splice(+D.tq, 1); return pintaTemas(); }
    if (D.fi !== undefined) return D.fi === filtro ? 0 : filtra(D.fi);
    if (D.re) { const i = +D.re, k = rejilla[i].k; return abreLista(filtro ? tema(filtro).n : 'Explorar', [rejilla[i], ...rejilla.slice(i + 1), ...rejilla.slice(0, i)].filter((c, j) => !j || !G.vistos.includes(c.id)), filtro || k); }
    if (D.gu) { const l = G.guard.slice().reverse(), i = +D.gu; return abreLista('Guardados', [...l.slice(i), ...l.slice(0, i)]); }
    if (D.ci) { G.circ[D.ci] = 1; graba(); b.classList.add('ds-ya'); const l = reserva.filter(c => c.k === D.ci).sort((a, b) => b.p - a.p); reserva = reserva.filter(c => c.k !== D.ci); return abreLista(tema(D.ci).n, l, D.ci); }
    if (D.es) { const l = b.closest('.ds-et')._l, c = l[+D.es]; ve('videos'); [...qq('.ds-v', pVid)].filter(e => e._c === c).forEach(e => e.remove()); return llenaVid(c); }
    if (D.bo) { mios(deCom._c).splice(+D.bo, 1); if (!mios(deCom._c).length) delete G.coms[deCom._c.id]; graba(); return pintaMios(); }
    const a = D.ds, T = b.closest('.ds-po,.ds-v'), c = T?._c;
    if (a === 'atras') return atras(); if (a === 'temas') return abreTemas(); if (a === 'listo') return listoTemas();
    if (a === 'otra') { falla = null; llenaVid.t = 0; repon(true); return llena(); }
    if (a === 'instala') { const p = window.dsInstala; window.dsInstala = null; await p?.prompt(); return pintaTu(); }
    if (!c) return;
    if (a === 'like') gusta(T, b.getAttribute('aria-pressed') !== 'true');
    if (a === 'coms') abreCom(T);
    if (a === 'mas') { if (!T._leyo) { T._leyo = true; suma(c.k, .15); } abreMas(T); }
    if (a === 'menos') { suma(c.k, -.5); T._toco = true; avisa(`Verás menos de ${tema(c.k).n}.`); if (actual === T) suelta(); T._vista = true; if (!G.vistos.includes(c.id)) G.vistos.push(c.id); graba(); T.remove(); llena(); }
    if (a === 'revela') { const z = T.matches('.ds-v') ? q('.ds-tt', T) : q('.ds-te', T); z.innerHTML = texto(c, true); T._toco = true; vibra(8); if (!T._leyo) { T._leyo = true; suma(c.k, .15); } }
    if (a === 'si' || a === 'no') { G[a]++; graba(); b.parentNode.innerHTML = `<p>${a === 'si' ? '¡Bien ahí!' : G.no === 1 ? 'Tu primera cosa nueva.' : `Ya son ${G.no} cosas nuevas que aprendes.`}</p>`; }
    if (a === 'resp') {
      if (T._res) return; T._res = true; const ok = b.textContent === c.t; qq('.ds-op button', T).forEach(x => { x.disabled = true; if (x.textContent === c.t) x.classList.add('ds-ok'); }); if (!ok) b.classList.add('ds-no');
      G.racha = ok ? G.racha + 1 : 0; G.mejor = Math.max(G.mejor, G.racha); graba(); T._toco = true; if (ok) { chispas(T); vibra([12, 40, 18]); } avisa(ok ? G.racha > 1 ? `¡Correcto! Llevas ${G.racha} seguidas` : '¡Correcto!' : `Era ${c.t}`);
      setTimeout(() => { q('.ds-te', T).innerHTML = texto(c, true); }, 1100);
    }
    if (a === 'nota') {
      if (guardado(c)) { G.guard = G.guard.filter(x => x.id !== c.id); graba(); b.setAttribute('aria-pressed', false); return avisa('Lo quité de Guardados.'); }
      const { o, otro, ...x } = c; G.guard.push(x); G.guard = G.guard.slice(-150); graba(); b.setAttribute('aria-pressed', true); suma(c.k, .3); T._toco = true; vibra(12);
      avisa('Guardado. Lo encuentras en Tú.');
    }
  });
  document.addEventListener('visibilitychange', () => { const v = actual && q('video', actual); if (document.hidden) { v?.pause(); if (abierta) guardaR(); } else if (abierta && hoja.hidden && pt.hidden && !calma.matches) { desde = Date.now(); v?.play().catch(() => {}); } });
  addEventListener('online', () => { if (abierta) { repon(true); llena(); } });
  return {
    // Deja tarjetas listas antes de que abras la sección
    precarga() { if (!abierta && elegidos().length && !lenta() && reserva.length < 30) repon(); },
    ver(si) {
      if (si === abierta) return; abierta = si;
      if (!si) { suelta(); while (capas.length) capas.pop()(); guardaR(); return; }
      dia(); if (!elegidos().length) return abreTemas(); repon(); ve.ya = false; ve(donde);
    },
  };
};
