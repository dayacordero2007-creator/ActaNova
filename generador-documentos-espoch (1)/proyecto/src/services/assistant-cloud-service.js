/* src/services/assistant-cloud-service.js — SERVICIO EXTERNO OPCIONAL: backend propio (Cloudflare Worker → API de Claude).
 * Solo se usa si src/config/assistant-config.js define un "endpoint". Sin endpoint, el asistente funciona con su base local.
 * Este archivo NUNCA contiene claves de API: la clave vive en el Worker (ver backend/README.md). */
(function (global) {
  'use strict';

  const history = [];   // últimos turnos de la conversación (el Worker toma los 6 más recientes)

  /** @returns {Promise<{text:string, kind:string}|null>} null = no disponible → el asistente usa su conocimiento local */
  async function ask(question) {
    const url = global.LLAMITA_CONFIG && global.LLAMITA_CONFIG.endpoint;
    if (!url || !global.navigator.onLine) return null;
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 20000);
    try {
      const r = await global.fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, history: history.slice(-6) }), signal: ac.signal
      });
      if (!r.ok) return null;
      const j = await r.json();
      const text = (j.reply || '').trim();
      if (!text) return null;
      history.push({ role: 'user', content: question }, { role: 'assistant', content: text });
      return { text, kind: /^Lo siento, únicamente/.test(text) ? 'refuse' : 'kb' };
    } catch (_) { return null; } finally { clearTimeout(t); }
  }

  global.AssistantCloudService = { ask, _history: history };
  if (typeof module !== 'undefined') module.exports = global.AssistantCloudService;
})(typeof window !== 'undefined' ? window : globalThis);
