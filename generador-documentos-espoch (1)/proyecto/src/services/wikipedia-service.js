/* src/services/wikipedia-service.js — SERVICIO EXTERNO: API pública de Wikipedia en español (sin clave).
 * Lo usa el asistente (src/modules/assistant/assistant-brain.js) solo como último recurso para temas sin ficha local.
 * Devuelve null si no hay internet, no hay resultados o la consulta falla. */
(function (global) {
  'use strict';

  async function once(term, signal) {
    const u = 'https://es.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=3&gsrsearch='
      + encodeURIComponent(term) + '&prop=extracts|info&exintro=1&explaintext=1&exsentences=3&inprop=url';
    const j = await (await global.fetch(u, { signal })).json();
    const pages = j.query ? Object.values(j.query.pages).filter((p) => p.extract && p.extract.length > 60).sort((x, y) => x.index - y.index) : [];
    return pages[0] ? { title: pages[0].title, text: pages[0].extract, url: pages[0].fullurl } : null;
  }

  /** @returns {Promise<{title:string,text:string,url:string}|null>} */
  async function lookup(term) {
    if (!global.navigator.onLine) return null;
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 8000);
    try { return (await once(term, ac.signal)) || (await once(term + ' documento', ac.signal)) || (await once(term + ' redacción', ac.signal)); }
    catch (_) { return null; } finally { clearTimeout(t); }
  }

  global.WikipediaService = { lookup };
  if (typeof module !== 'undefined') module.exports = global.WikipediaService;
})(typeof window !== 'undefined' ? window : globalThis);
