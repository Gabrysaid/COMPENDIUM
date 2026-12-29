// Meta de calorías de Compendium, sin IA. Todo se calcula en el teléfono con tus datos, tus comidas y tu ejercicio.
// Reposo: ecuación de Mifflin-St Jeor. Ejercicio: MET por kilo y hora, descontando el reposo. Un kilo de grasa ronda 7,700 kcal.
'use strict';
window.CompendiumPerfil = (() => {
  const DIA = 864e5, ms = d => { const [a, b, c] = d.split('-').map(Number); return Date.UTC(a, b - 1, c); }, entre = (a, b) => Math.round((ms(b) - ms(a)) / DIA), mas = (d, n) => new Date(ms(d) + n * DIA).toISOString().slice(0, 10);
  const MET = { Correr: [7, 8.8, 10.5], Caminar: [2.8, 3.5, 4.3], Calistenia: [3.5, 4.5, 6], Bici: [4, 6.8, 8.5], Futbol: [5, 7, 9], 'Natación': [5, 6.5, 8.5], Baile: [3.5, 5, 7] }, OTRA = [3, 4.5, 6.5], PESAS = 3.5;
  // Actividades que escribes tú: se reconocen por palabras, sin IA
  const OTRAS = [[/yoga|estira|pilates|movilidad/, [2.3, 2.8, 4]], [/box|kick|karate|judo|taekwondo|lucha|jiu|mma/, [5, 7.5, 10]], [/basquet|basket|tenis|squash|padel|frontenis/, [5, 7, 8.5]], [/voli|voley|beis|softbol|ping|boliche|golf/, [3, 4, 6]], [/escal|senderis|cerro|montaña|excursi/, [5, 6.5, 8]], [/cuerda|hiit|crossfit|funcional|circuito|insanity/, [6, 8, 11]], [/spinning|eliptica|remo|escaler|escaladora/, [5, 7, 9]], [/patin|skate|surf/, [4, 6, 8]], [/limpi|barrer|trapear|lavar|jardin|mudanza|cargar|carga|obra|albañil/, [2.8, 4, 6.5]], [/pesas|gym|gimnasio|mancuerna|fuerza|abdominal|lagartij|dominada|sentadilla/, [3, 4, 5.5]], [/corr|trot|maraton/, MET.Correr], [/camin|pasear|paseo/, MET.Caminar], [/bici|cicl/, MET.Bici], [/fut|soccer/, MET.Futbol], [/nad|natac|alberca/, MET['Natación']], [/bail|zumba|danza/, MET.Baile]];
  const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), otra = n => { const t = llano(n || ''); return (OTRAS.find(([re]) => re.test(t) || re.test((n || '').toLowerCase())) || [0, OTRA])[1]; };
  const ACT = { bajo: 1.2, medio: 1.35, alto: 1.5 }, RIT = { suave: .1, normal: .15, rapido: .2 };
  const edad = (n, h) => { const [a, b, c] = n.split('-').map(Number), [x, y, z] = h.split('-').map(Number); return x - a - (y < b || y === b && z < c ? 1 : 0); };
  // En una rutina solo cuentan las series que marcaste: si te saltas ejercicios o dejas abierto el cronómetro, no infla el número
  const quema = (s, kg) => { const se = (s.ej || []).reduce((a, x) => a + (x.sets?.length || 0), 0), min = Math.min(300, s.min || 0, se ? se * 6 : 1e3), t = se ? PESAS : s.met >= 1.5 && s.met <= 16 ? s.met : (MET[s.nombre] || otra(s.nombre))[{ Suave: 0, Medio: 1, Intenso: 2 }[s.esf] ?? 1]; return Math.max(0, t - 1) * kg * min / 60; };
  const m5 = x => Math.round(x / 10) * 10, f = x => Math.round(x).toLocaleString('es-MX');
  const pesos = p => (p?.pesos || []).filter(x => x.kg > 0 && x.d).slice().sort((a, b) => a.d.localeCompare(b.d));
  const completo = p => !!(p && p.alto && p.nac && p.sexo && p.act && p.obj && pesos(p).length);
  // Pendiente del peso en kg por día: una línea entre todos los puntos, para no hacer caso a un solo día raro
  function tendencia(l) { if (l.length < 3 || entre(l[0].d, l.at(-1).d) < 14) return null; const x = l.map(p => entre(l[0].d, p.d)), y = l.map(p => p.kg), mx = x.reduce((a, b) => a + b) / x.length, my = y.reduce((a, b) => a + b) / y.length; return x.reduce((a, v, i) => a + (v - mx) * (y[i] - my), 0) / x.reduce((a, v) => a + (v - mx) ** 2, 0); }

  function calcula(p, comidas, sesiones, hoy) {
    if (!completo(p)) return null;
    const ps = pesos(p), kg = ps.at(-1).kg, e = edad(p.nac, hoy), imc = kg / (p.alto / 100) ** 2, reposo = 10 * kg + 6.25 * p.alto - 5 * e + (p.sexo === 'h' ? 5 : -161), diario = reposo * (ACT[p.act] - 1);
    // Ejercicio: promedio de las últimas dos semanas, para que la meta no brinque cada día
    const s = sesiones.filter(x => x.dia > mas(hoy, -14) && x.dia <= hoy), viejo = sesiones.reduce((a, x) => x.dia < a ? x.dia : a, hoy), ventana = Math.min(14, Math.max(7, entre(viejo, hoy) + 1)), ejer = Math.min(900, s.reduce((a, x) => a + quema(x, kg), 0) / ventana);
    const porDia = {}; comidas.forEach(c => { if (!c.pend && c.kcal > 0) porDia[c.dia] = (porDia[c.dia] || 0) + c.kcal; });
    let gasto = reposo + diario + ejer, real = null; const formula = gasto;
    // Con suficientes pesos y comidas, compara lo que comiste con lo que cambió tu peso
    const rec = ps.filter(x => x.d >= mas(hoy, -35)), ten = tendencia(rec);
    if (ten !== null) { const d0 = rec[0].d, d1 = rec.at(-1).d, n = entre(d0, d1), l = Object.entries(porDia).filter(([d, k]) => d >= d0 && d < d1 && k >= 800).map(x => x[1]); if (l.length >= 10 && l.length >= n * .6) { real = l.reduce((a, b) => a + b) / l.length - ten * 7700; gasto = (formula + Math.min(formula * 1.2, Math.max(formula * .8, real))) / 2; } }
    const semana = ten === null ? null : ten * 7, avisos = []; let obj = p.obj, dif = 0;
    const piso = Math.max(reposo, p.sexo === 'h' ? 1500 : 1200);
    if (obj === 'bajar' && e < 18) { obj = 'igual'; avisos.push('Antes de los 18 no te calculo una meta para bajar de peso. Eso va con un médico o nutriólogo.'); }
    else if (obj === 'bajar' && imc < 18.5) { obj = 'igual'; avisos.push('Tu peso ya está bajo para tu altura, así que te pongo una meta para mantenerte. Platícalo con un médico.'); }
    if (obj === 'bajar') { dif = -Math.min(600, gasto * (RIT[p.rit] || .15)); if (semana !== null && semana < -kg * .01) { dif /= 2; avisos.push('Estás bajando muy rápido. Te subí la meta para cuidar tu músculo y tu energía.'); } if (gasto + dif < piso) dif = Math.min(0, piso - gasto); }
    if (obj === 'subir') dif = gasto * .08;
    return { kg, edad: e, imc, reposo, diario, ejer, formula, real, gasto, dif, obj, meta: m5(gasto + dif), prote: [m5(kg * 1.3), m5(kg * 1.6)], semana, avisos, porDia, sesiones: s.length };
  }

  // El día de hoy: lo que comiste contra lo que gastas. La meta ya trae tu ejercicio promedio, así que aquí solo entra la diferencia con lo que hiciste hoy.
  // El cuerpo compensa parte del ejercicio gastando menos en lo demás: de cada 100 kcal quedan unas 72 (Careau y otros, Current Biology, 2021)
  const NETO = .72;
  function balance(r, comidas, sesiones, hoy, hora) {
    const l = comidas.filter(c => c.dia === hoy), k = l.reduce((a, c) => a + (c.kcal || 0), 0), pend = l.filter(c => c.pend).length;
    if (!r || !(k > 0)) return null;
    const se = sesiones.filter(x => x.dia === hoy), hizo = se.reduce((a, x) => a + quema(x, r.kg), 0), min = se.reduce((a, x) => a + Math.min(300, x.min || 0), 0), gasto = r.gasto + (hizo - r.ejer) * NETO, sobra = k - Math.max(r.meta, gasto);
    const d7 = [1, 2, 3, 4, 5, 6, 7].map(i => r.porDia[mas(hoy, -i)]).filter(x => x >= 800), prom = d7.length >= 3 ? d7.reduce((a, b) => a + b) / d7.length : null, poco = prom !== null && prom < r.reposo;
    const o = { k, meta: r.meta, gasto, hizo, sobra, tipo: '', titulo: '', valor: '', texto: '', semana: '' };
    if (k <= r.meta) Object.assign(o, { tipo: 'queda', titulo: 'Te quedan hoy', valor: `${f(r.meta - k)} kcal`, texto: 'Tu meta ya incluye el ejercicio que sueles hacer.' });
    else if (r.obj === 'subir') Object.assign(o, { tipo: 'subir', titulo: 'Pasaste tu meta', valor: `+${f(k - r.meta)} kcal`, texto: 'Para subir de peso, pasarte un poco está bien.' });
    else if (sobra <= 0) Object.assign(o, { tipo: 'bien', titulo: 'Pasaste tu meta', valor: `+${f(k - r.meta)} kcal`, texto: `Aun así, hoy gastas unas ${f(m5(gasto))}: sigues comiendo menos de lo que gastas. No tienes que compensar nada.` });
    else if (sobra < 100) Object.assign(o, { tipo: 'mano', titulo: 'Quedaste casi a mano', valor: `+${f(m5(sobra))} kcal`, texto: 'Es tan poco que cabe en el margen de error. No hace falta quemarlo.' });
    else {
      Object.assign(o, { tipo: 'sobra', titulo: 'Hoy te sobran', valor: `unas ${f(m5(sobra))} kcal` });
      const xmin = 3.3 * r.kg / 60 * NETO, t = Math.min(40, Math.max(10, Math.ceil(sobra / xmin / 5) * 5));
      if (r.edad < 18 || r.imc < 18.5 || poco) o.texto = 'Un día así no cambia nada. Mañana sigue normal, sin saltarte comidas.';
      else if (min >= 60) o.texto = `Y eso que ya cuenta tu ejercicio de hoy. Ya te moviste ${f(min)} minutos: descansa y mañana vuelve a tu meta.`;
      else if (hora >= 21.5 || hora < 5) o.texto = 'Ya es tarde: mejor duerme bien. Mañana vuelve a tu meta, sin saltarte comidas.';
      else o.texto = `Caminar rápido ${t} minutos gasta unas ${f(m5(t * xmin))}. ${t * xmin >= sobra ? 'Con eso quedas a mano, si se te antoja.' : 'Lo demás no lo persigas con ejercicio: mañana vuelve a tu meta y ya.'}`;
    }
    if (prom !== null) o.semana = `Últimos 7 días: ${f(m5(prom))} al día. ${poco ? 'Es poco para tu cuerpo: come un poco más.' : prom <= r.meta + 50 ? 'Vas en tu meta.' : prom <= r.gasto ? 'Pasas tu meta, pero comes menos de lo que gastas.' : r.obj === 'subir' ? 'Vas bien para subir.' : 'Es más de lo que gastas: baja un poco las porciones.'}`;
    if (pend) o.texto += ` Falta calcular ${pend === 1 ? '1 comida' : `${pend} comidas`}.`;
    return o;
  }

  // Proteína del día. Entre 1.3 y 1.6 g por kilo: arriba de eso ya no suma más músculo (Morton y otros, 2018)
  // g: gramos de hoy. faltan: alimentos de hoy sin dato. prom: promedio de la semana. al: tus alimentos, del más usado al menos
  function proteina(r, g, faltan, prom, al) {
    const o = { titulo: 'Proteína de hoy', valor: `${f(g)} g`, texto: '', semana: '', parte: 0 };
    if (!r) o.texto = 'Completa tu perfil para saber cuánta necesitas.';
    else {
      const [lo, hi] = r.prote; o.valor = `${f(g)} de ${lo} g`; o.parte = Math.min(1, g / lo);
      if (g >= hi) o.texto = 'Ya tienes de sobra. Comer más ya no da más músculo.';
      else if (g >= lo - 3) o.texto = 'Ya llegaste a lo que necesitas hoy.';
      else if (!g && !faltan) o.texto = `Reparte unos ${f(lo / 4 / 5) * 5} g en cada comida.`;
      else if (!g) o.texto = `Necesitas entre ${lo} y ${hi} g al día.`;
      else {
        // Ideas de lo que ya comes: con buena proteína para sus calorías
        const id = al.filter(a => a.pr >= 5 && a.pr * 4 / Math.max(1, a.k) >= .25 && a.u !== '100 g').slice(0, 2).map(a => `${a.nombre.slice(0, 30)} (${f(a.pr)} g por ${a.u})`);
        o.texto = `Te faltan unos ${f(lo - g)} g. ${id.length ? `De lo que ya comes: ${id.join(' o ')}.` : 'Ideas: huevo, pollo, atún, yogur griego o frijoles.'}`;
      }
      if (prom !== null) o.semana = `Últimos 7 días: ${f(prom)} g al día.${prom < lo * .85 ? ' Súbela poco a poco.' : ''}`;
    }
    if (faltan) o.texto += ` Sin contar ${faltan === 1 ? '1 alimento' : `${faltan} alimentos`} sin ese dato.`;
    return o;
  }

  // Lo que conviene cambiar, del más importante al menos
  function consejos(p, r, comidas, sesiones, hoy) {
    const l = [], d7 = [1, 2, 3, 4, 5, 6, 7].map(i => mas(hoy, -i)), con = d7.filter(d => r.porDia[d] >= 500), sem = comidas.filter(c => !c.pend && c.dia >= d7[6] && c.dia < hoy);
    if (con.length < 3) l.push(['Anota unos días más', `Con 3 días completos ya puedo decirte cuánto ajustar. Llevas ${con.length}.`]);
    else {
      const pr = con.reduce((a, d) => a + r.porDia[d], 0) / con.length, x = pr - r.meta;
      if (pr < r.reposo * .85) l.push(['Estás comiendo muy poco', `Tu promedio es de ${f(pr)} kcal, menos de lo que tu cuerpo usa en reposo. Sube poco a poco hasta ${f(r.meta)}. Si no te faltó anotar nada y te cuesta comer, háblalo con un médico.`]);
      else if (x > 100) {
        l.push([`Baja unas ${f(m5(Math.min(300, x)))} kcal al día`, `Esta semana comiste ${f(pr)} en promedio y tu meta es ${f(r.meta)}.${x > 350 ? ' No lo hagas de golpe: empieza con eso y la otra semana ajustas más.' : ''}`]);
        const g = {}; sem.flatMap(c => c.items?.length ? c.items.map(i => ({ nombre: i.n, kcal: i.kc || 0 })) : [c]).forEach(c => { const k = c.nombre.trim().toLowerCase(); (g[k] ??= { n: c.nombre, k: 0, v: 0 }); g[k].k += c.kcal; g[k].v++; }); const t = Object.values(g).sort((a, b) => b.k - a.k)[0];
        if (t && t.k > 600) l.push([`Lo que más sumó: ${t.n.slice(0, 40)}`, `${f(t.k)} kcal en ${t.v === 1 ? 'una vez' : `${t.v} veces`}. Una porción más chica ahí pesa más que quitar varias cosas.`]);
      }
      else if (x < -150) l.push([`Puedes comer unas ${f(m5(-x))} kcal más`, `Tu promedio es de ${f(pr)} y tu meta es ${f(r.meta)}. Quedarte muy abajo cansa y te quita músculo.`]);
      else l.push(['Vas justo en tu meta', `Tu promedio de la semana es de ${f(pr)} kcal. Sigue así.`]);
    }
    if (r.semana !== null) { const c = Math.abs(r.semana).toFixed(1); l.push(Math.abs(r.semana) < .1 ? ['Tu peso está estable', r.obj === 'bajar' ? 'Si sigue igual dos semanas más, revisa si se te pasa anotar bebidas, salsas o antojos.' : 'Tu meta te está funcionando.'] : [`${r.semana < 0 ? 'Bajas' : 'Subes'} cerca de ${c} kg por semana`, r.obj === 'bajar' && r.semana > 0 ? 'Puede ser agua, sobre todo si tomas creatina. Mira también tu cintura.' : r.obj === 'bajar' && !r.avisos.length ? 'Es un buen ritmo.' : 'Es lo que marcan tus últimos registros.']); }
    else l.push(['Pésate una o dos veces por semana', 'En dos semanas comparo tu peso con lo que comes y ajusto la meta a tu cuerpo.']);
    const fz = sesiones.filter(s => s.dia >= d7[6] && (s.ej?.length || s.nombre === 'Calistenia')).length;
    if (r.obj === 'bajar' && fz < 2) l.push(['Haz fuerza al menos 2 días', 'Ayuda a que lo que bajes sea grasa y no músculo.']);
    return l.slice(0, 4);
  }
  return { quema, calcula, balance, proteina, consejos, pesos, completo, edad };
})();
