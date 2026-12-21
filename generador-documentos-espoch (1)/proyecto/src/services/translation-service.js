/* src/services/translation-service.js — SERVICIO EXTERNO: traducción ES→EN del contenido escrito por el usuario.
 * Usa el endpoint público de Google Translate (sin clave API; configurable en src/config/app-config.js).
 * Si falla (sin internet, bloqueo, cambio del endpoint) devuelve el texto original sin lanzar errores. */
(function (global) {
  'use strict';

  const cache = new Map();
  const endpoint = () => (global.EspochConfig && global.EspochConfig.translation && global.EspochConfig.translation.endpoint)
    || 'https://translate.googleapis.com/translate_a/single';

  async function translate(text, targetLang) {
    if (!text || targetLang === 'es') return text;
    const cacheKey = targetLang + '|' + text;
    if (cache.has(cacheKey)) return cache.get(cacheKey);
    try {
      const url = `${endpoint()}?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;
      const response = await global.fetch(url);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      const translated = data[0].map((item) => item[0]).join('') || text;
      cache.set(cacheKey, translated);
      return translated;
    } catch (e) {
      console.warn('[ESPOCH] Error de traducción:', e);
      return text;
    }
  }

  const api = { translate, _cache: cache };
  global.EspochTranslation = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
