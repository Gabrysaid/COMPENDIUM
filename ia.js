// IA para calorías (opcional): usa tu propia llave gratuita de Google Gemini.
// La llave y las fotos en espera se quedan en este dispositivo: no van en las copias ni en el guardado en la nube.
{
  const L = window.RUMBO_LOCAL, K = 'compendium-ia', URLB = 'https://generativelanguage.googleapis.com/v1beta/models/';
  // Si un modelo ya no existe, está lleno o se acabó su cuota, sigue con el siguiente
  const MODELOS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest'];
  const leeC = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } };
  let c = leeC();
  const pone = o => { c = o; try { o.llave ? localStorage.setItem(K, JSON.stringify(o)) : localStorage.removeItem(K); } catch {} oyen.forEach(f => f()); };
  const oyen = new Set();

  // Fotos que esperan internet
  let bd;
  const abre = () => bd ??= new Promise((ok, mal) => { const r = indexedDB.open('compendium-ia', 1); r.onupgradeneeded = () => r.result.createObjectStore('fotos'); r.onsuccess = () => ok(r.result); r.onerror = () => { bd = null; mal(r.error); }; });
  const usa = async (modo, f) => { const d = await abre(); return new Promise((ok, mal) => { const t = d.transaction('fotos', modo), r = f(t.objectStore('fotos')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => mal(t.error); }); };
  const foto = {
    pon: (id, b) => usa('readwrite', s => s.put(b, id)), lee: id => usa('readonly', s => s.get(id)),
    quita: id => usa('readwrite', s => s.delete(id)).catch(() => {}), ids: () => usa('readonly', s => s.getAllKeys()),
  };
  // Achica la foto: gasta menos datos y no lleva la ubicación
  async function chica(f, max = 1024) {
    let b; try { b = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch { throw { code: 'image_rejected' }; }
    const q = Math.min(1, max / Math.max(b.width, b.height)), l = document.createElement('canvas');
    l.width = Math.max(1, Math.round(b.width * q)); l.height = Math.max(1, Math.round(b.height * q));
    const x = l.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, l.width, l.height); x.drawImage(b, 0, 0, l.width, l.height); b.close();
    return new Promise((ok, mal) => l.toBlob(r => r ? ok(r) : mal({ code: 'image_rejected' }), 'image/jpeg', .82));
  }
  const b64 = b => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = () => mal({ code: 'image_rejected' }); r.readAsDataURL(b); });

  async function pide(partes, { signal, llave = c.llave } = {}) {
    if (!llave) throw { code: 'sin_llave' };
    let ult = { code: 'fallo' };
    for (const m of MODELOS) {
      const t = new AbortController(), alto = setTimeout(() => t.abort(), 45000), corta = () => t.abort();
      if (signal?.aborted) throw { code: 'cancelled' };
      signal?.addEventListener('abort', corta);
      let r, j;
      try {
        r = await fetch(`${URLB}${m}:generateContent`, { method: 'POST', signal: t.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': llave }, body: JSON.stringify({ contents: [{ role: 'user', parts: partes }], generationConfig: { responseMimeType: 'application/json' } }) });
        j = await r.json().catch(() => null);
      } catch { throw { code: signal?.aborted ? 'cancelled' : 'sin_red' }; } finally { clearTimeout(alto); signal?.removeEventListener('abort', corta); }
      if (r.ok) {
        const d = j?.candidates?.[0], x = (d?.content?.parts || []).filter(p => p.text && !p.thought).map(p => p.text).join('');
        if (!x) throw { code: 'refused' };
        try { return JSON.parse(x.slice(x.indexOf('{'), x.lastIndexOf('}') + 1)); } catch { ult = { code: 'fallo' }; continue; }
      }
      const e = JSON.stringify(j?.error || '');
      if (r.status === 401 || r.status === 403 || /API_KEY_INVALID|API key not valid/i.test(e)) throw { code: 'llave_mala' };
      if (r.status === 429) { ult = { code: 'rate_limited' }; continue; }
      if (r.status === 404 || r.status >= 500) { if (ult.code !== 'rate_limited') ult = { code: 'fallo' }; continue; }
      throw { code: partes.length > 1 ? 'image_rejected' : 'fallo' };
    }
    throw ult;
  }

  window.RUMBO_IA = {
    hay: () => !!c.llave, foto, chica, alCambiar: f => oyen.add(f),
    json: async (texto, { signal, images } = {}) => pide([{ text: texto }, ...(images ? [{ inline_data: { mime_type: 'image/jpeg', data: await b64(await chica(images)) } }] : [])], { signal }),
    limits: async () => ({ images: true }),
    mala: () => pone({ ...c, mal: true }),
  };

  addEventListener('DOMContentLoaded', () => {
    const $ = i => document.getElementById(i);
    const pinta = (t = '') => {
      const si = !!c.llave;
      $('ia-s').textContent = !si ? 'Sin conectar' : c.mal ? 'Revisar llave' : 'Conectada';
      $('ia-estado').textContent = t || (!si ? 'Tómale foto a tu comida y calcula las calorías aquí mismo.' : c.mal ? 'Google no aceptó tu llave. Desconéctala y pega una nueva.' : 'Lista. Sin internet, tus comidas esperan y se calculan cuando vuelva la conexión.');
      $('ia-pasos').hidden = si; $('ia-on').hidden = !si;
    };
    oyen.add(() => pinta()); pinta();
    $('ia-form').addEventListener('submit', async e => {
      e.preventDefault(); const k = $('ia-llave').value.trim();
      if (!/^[\w.-]{20,300}$/.test(k)) return pinta('Esa llave está incompleta. Cópiala otra vez.');
      $('ia-ok').disabled = true; pinta('Probando la llave…');
      try { await pide([{ text: 'Responde solo con JSON: {"ok":true}' }], { llave: k }); $('ia-llave').value = ''; pone({ llave: k }); L?.toast?.('IA conectada.'); }
      catch (x) {
        if (x.code === 'rate_limited' || x.code === 'fallo' || x.code === 'refused') { $('ia-llave').value = ''; pone({ llave: k }); pinta('Llave guardada, pero Google está ocupado ahora. Prueba en unos minutos.'); }
        else pinta(x.code === 'llave_mala' ? 'Google no aceptó esa llave. Revisa que la copiaste completa.' : 'No hay conexión. Conéctate a internet e intenta otra vez.');
      }
      $('ia-ok').disabled = false;
    });
    $('ia-off').onclick = () => pone({});
  });
}
