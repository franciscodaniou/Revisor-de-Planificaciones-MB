/* Servicio de IA del Revisor de planificaciones (Google Apps Script + Gemini API).
   Propiedades del script: GEMINI_API_KEY (obligatoria), CLAVE (código docentes), MODELO (opcional). */
const PR = PropertiesService.getScriptProperties();
const API = 'https://generativelanguage.googleapis.com/v1beta/models';
const VERSION = '2026-12-22.1'; /* Se muestra al abrir la URL /exec: permite comprobar qué versión está publicada. */

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    const clave = PR.getProperty('CLAVE');
    if (clave && b.clave !== clave) return out({ error: 'clave' });
    /* Acepta un texto (prompt) o una conversación (mensajes: [{role:'user'|'model', text}]). */
    const ms = b.mensajes || (b.prompt ? [{ role: 'user', text: b.prompt }] : []);
    const total = ms.reduce((s, m) => s + String(m.text || '').length, 0);
    if (!ms.length || total > 120000 || ms[ms.length - 1].role !== 'user') return out({ error: 'entrada' });
    const key = PR.getProperty('GEMINI_API_KEY');
    if (!key) return out({ error: 'sin_api_key' });
    const contents = ms.map(m => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: String(m.text || '') }] }));
    const res = generar(contents, key);
    const o = res.error ? res : { text: res.text, modelo: res.modelo };
    /* Si el navegador corta la espera, la página recupera la respuesta con GET ?id= */
    if (b.id) try { CacheService.getScriptCache().put('r_' + String(b.id).slice(0, 40), JSON.stringify(o).slice(0, 90000), 600); } catch (x) {}
    return out(o);
  } catch (err) {
    return out({ error: 'servidor', detalle: String(err).slice(0, 300) });
  }
}

function doGet(e) {
  const id = e && e.parameter && e.parameter.id;
  if (id) { const g = CacheService.getScriptCache().get('r_' + String(id).slice(0, 40)); return out(g ? JSON.parse(g) : { pendiente: true }); }
  return out({ ok: true, servicio: 'revisor-ia', version: VERSION });
}

/* Prueba modelos en orden; ante saturación (503/500) o límite (429) reintenta y pasa al siguiente. */
function generar(contents, key) {
  const pref = PR.getProperty('MODELO');
  let lista = modelos(key);
  if (pref) lista = [pref].concat(lista.filter(m => m !== pref));
  let ultimo = 'sin modelos disponibles', limite = false;
  const t0 = Date.now();
  /* Cada modelo tiene su propia cuota gratuita: ante límite (429) o saturación (503) se pasa al siguiente, incluidos los Flash-Lite. */
  for (const m of lista) {
    for (let i = 0; i < 2; i++) {
      if (Date.now() - t0 > 240000) break;
      let r = pedir(m, contents, key, true), code = r.getResponseCode();
      /* Si el modelo no acepta el ajuste de razonamiento, se repite sin él. */
      if (code === 400 && /think/i.test(r.getContentText())) { r = pedir(m, contents, key, false); code = r.getResponseCode(); }
      const j = JSON.parse(r.getContentText() || '{}');
      if (code === 200) {
        const c = ((j.candidates || [])[0] || {}).content;
        const text = c && c.parts ? c.parts.map(p => p.text || '').join('') : '';
        if (text) return { text: text, modelo: m };
        ultimo = 'respuesta vacía'; break;
      }
      ultimo = (j.error && j.error.message) || ('error ' + code);
      if (code === 429) { limite = true; break; }
      if (code === 400 || code === 401 || code === 403) return { error: 'api', detalle: ultimo.slice(0, 300) };
      if (code === 404) break;
      if (code === 503 || code === 500) break;
      Utilities.sleep(2000 * (i + 1));
    }
  }
  return limite ? { error: 'limite' } : { error: 'api', detalle: ('Gemini ocupado: ' + ultimo).slice(0, 300) };
}

/* Razonamiento mínimo y respuesta acotada: reduce la espera de 1-3 min a segundos. */
function pedir(m, contents, key, rapido) {
  const cfg = { maxOutputTokens: 3000, temperature: 0.3 };
  if (rapido) cfg.thinkingConfig = /^gemini-2\./.test(m) ? { thinkingBudget: 0 } : { thinkingLevel: 'low' };
  return UrlFetchApp.fetch(API + '/' + m + ':generateContent', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'x-goog-api-key': key },
    payload: JSON.stringify({ contents: contents, generationConfig: cfg })
  });
}

/* Modelos Flash que aceptan generateContent, del más nuevo al más antiguo (se guardan 6 h). */
function modelos(key) {
  const cache = CacheService.getScriptCache(), g = cache.get('modelos');
  if (g) return JSON.parse(g);
  const r = UrlFetchApp.fetch(API + '?pageSize=200', { headers: { 'x-goog-api-key': key }, muteHttpExceptions: true });
  const v = n => parseFloat(n.split('-')[1]) || 0;
  const m = (JSON.parse(r.getContentText()).models || [])
    .filter(x => (x.supportedGenerationMethods || []).indexOf('generateContent') >= 0)
    .map(x => x.name.replace('models/', ''))
    .filter(n => /^gemini-[\d.]+-flash(-lite)?$/.test(n))
    .sort((a, b) => (v(b) - v(a)) || (a.length - b.length));
  if (!m.length) m.push('gemini-flash-latest');
  cache.put('modelos', JSON.stringify(m), 21600);
  return m;
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* Ejecuta esta función para comprobar antes de implementar. */
function probar() {
  const key = PR.getProperty('GEMINI_API_KEY');
  Logger.log('Modelos: ' + modelos(key).join(', '));
  const t0 = Date.now();
  Logger.log(JSON.stringify(generar([{ role: 'user', parts: [{ text: 'Responde solo: funciona' }] }], key)).slice(0, 300) + ' · ' + ((Date.now() - t0) / 1000) + ' s');
}
