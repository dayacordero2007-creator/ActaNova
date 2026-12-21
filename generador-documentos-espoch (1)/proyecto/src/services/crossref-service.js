/* src/services/crossref-service.js — SERVICIO EXTERNO: API pública de Crossref (https://api.crossref.org).
 * Responsabilidad ÚNICA: extraer metadatos de una referencia, consultarla en Crossref y calcular el % de coincidencia.
 * No toca el DOM (la interfaz está en src/modules/reference-verifier.js). Configuración: src/config/app-config.js.
 *
 * Resultado de verify(): { status: 'found' | 'not_found' | 'error', via: 'doi' | 'search', item, score, metadata, error }
 *   found      → hay un registro en Crossref (por DOI, o por búsqueda con coincidencia >= minMatchScore)
 *   not_found  → Crossref respondió pero no hay coincidencia suficiente
 *   error      → no se pudo consultar (sin conexión, tiempo agotado, HTTP 4xx/5xx tras los reintentos) */
(function (global) {
  'use strict';

  const DEFAULTS = {
    baseUrl: 'https://api.crossref.org/works', mailto: '', timeoutMs: 8000, maxRetries: 2, rows: 3, minMatchScore: 40
  };
  const cfg = () => Object.assign({}, DEFAULTS, (global.EspochConfig && global.EspochConfig.crossref) || {});
  const FIELDS = 'DOI,title,author,published,container-title,type,URL';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- 1) Metadatos de la referencia escrita por el usuario ---------- */
  function extractMetadata(refText) {
    const metadata = { raw: String(refText || '').trim(), doi: null, year: null, title: null, firstAuthor: null };
    const text = metadata.raw;
    const doiMatch = text.match(/10\.\d{4,9}\/[-._;()/:A-Z0-9]+/i);
    if (doiMatch) {
      let doi = doiMatch[0].replace(/[.,;]+$/, '');
      // Quita ")" finales solo si sobran (p. ej. "(doi:10.1234/abc)"); un DOI con paréntesis balanceados se conserva
      while (doi.endsWith(')') && (doi.match(/\(/g) || []).length < (doi.match(/\)/g) || []).length) doi = doi.slice(0, -1).replace(/[.,;]+$/, '');
      metadata.doi = doi;
    }
    const yearMatch = text.match(/\b(19\d{2}|20\d{2})\b/);
    if (yearMatch) metadata.year = yearMatch[1];
    // Título entre comillas rectas, tipográficas o angulares: "…" “…” «…»
    const quotedTitle = text.match(/["“”«»]([^"“”«»]{10,150})["“”«»]/);
    if (quotedTitle) metadata.title = quotedTitle[1].trim();
    else {
      const candidates = text.split(/\.\s+/).filter((p) => p.length > 15 && p.length < 200);
      if (candidates.length > 0) metadata.title = candidates.sort((a, b) => b.length - a.length)[0].trim();
    }
    const authorMatch = text.match(/^([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑa-záéíóúñ\s\-]{2,40})/);
    if (authorMatch) metadata.firstAuthor = authorMatch[1].trim();
    return metadata;
  }

  /* ---------- 2) Porcentaje de coincidencia (0-100): año 30 + título 50 + autor 20 ---------- */
  function calculateMatchScore(metadata, item) {
    let score = 0, checks = 0;
    if (metadata.year && item.published) {
      checks += 30;
      const y = item.published['date-parts'] && item.published['date-parts'][0] && item.published['date-parts'][0][0];
      const cy = y != null ? String(y) : '';
      if (cy === metadata.year) score += 30;
      else if (cy && Math.abs(parseInt(cy, 10) - parseInt(metadata.year, 10)) <= 1) score += 15;
    }
    if (metadata.title && item.title && item.title[0]) {
      checks += 50;
      const clean = (s) => s.toLowerCase().replace(/[^\w\sáéíóúñ]/g, '');
      const words = (s) => new Set(clean(s).split(/\s+/).filter((w) => w.length > 3));
      const a = words(metadata.title), b = words(item.title[0]);
      const inter = [...a].filter((w) => b.has(w)).length;
      const union = new Set([...a, ...b]).size;
      score += Math.round((union > 0 ? inter / union : 0) * 50);
    }
    if (metadata.firstAuthor && item.author && item.author[0]) {
      checks += 20;
      const authorStr = `${item.author[0].family || ''} ${item.author[0].given || ''}`.toLowerCase();
      const parts = metadata.firstAuthor.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
      const matched = parts.filter((w) => authorStr.includes(w)).length;
      if (matched > 0) score += Math.round((matched / Math.max(parts.length, 1)) * 20);
    }
    if (checks === 0) return 50;
    return Math.round((score / checks) * 100);
  }

  /* ---------- 3) Petición HTTP con tiempo límite y reintentos ---------- */
  async function fetchJson(url, opts) {
    const { timeoutMs, maxRetries } = Object.assign({}, cfg(), opts || {});
    let lastError = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await global.fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
        clearTimeout(timer);
        if (response.status === 404) return { ok: false, notFound: true };
        if (!response.ok) {
          const err = new Error('HTTP ' + response.status);
          err.status = response.status;
          throw err;
        }
        return { ok: true, data: await response.json() };
      } catch (err) {
        clearTimeout(timer);
        lastError = err.name === 'AbortError' ? new Error('Timeout') : err;
        const retriable = !lastError.status || lastError.status === 429 || lastError.status >= 500;
        if (!retriable) break;                                       // 400/403…: reintentar no ayuda
        if (attempt < maxRetries) await sleep(500 * Math.pow(2, attempt));
      }
    }
    return { ok: false, error: lastError };
  }

  const withMailto = (url) => { const m = cfg().mailto; return m ? url + (url.includes('?') ? '&' : '?') + 'mailto=' + encodeURIComponent(m) : url; };
  const doiUrl = (doi) => withMailto(`${cfg().baseUrl}/${encodeURIComponent(doi)}`);
  const searchUrl = (text) => withMailto(`${cfg().baseUrl}?query.bibliographic=${encodeURIComponent(text)}&rows=${cfg().rows}&select=${FIELDS}`);

  /* ---------- 4) Verificación de una referencia ---------- */
  async function lookupByDoi(doi, metadata) {
    const r = await fetchJson(doiUrl(doi));
    if (r.ok) return { status: 'found', via: 'doi', item: r.data.message, score: calculateMatchScore(metadata, r.data.message), metadata };
    if (r.notFound) return { status: 'not_found', via: 'doi', metadata };
    return { status: 'error', via: 'doi', error: r.error, metadata };
  }

  async function searchByText(text, metadata) {
    const r = await fetchJson(searchUrl(text));
    if (!r.ok) return r.notFound ? { status: 'not_found', via: 'search', metadata } : { status: 'error', via: 'search', error: r.error, metadata };
    // La búsqueda por texto devuelve message.items[] (hasta "rows" candidatos): se elige el de mayor coincidencia.
    const items = (r.data && r.data.message && r.data.message.items) || [];
    let best = null, bestScore = -1;
    for (const it of items) { const s = calculateMatchScore(metadata, it); if (s > bestScore) { best = it; bestScore = s; } }
    if (!best || bestScore < cfg().minMatchScore) return { status: 'not_found', via: 'search', metadata, score: Math.max(bestScore, 0) };
    return { status: 'found', via: 'search', item: best, score: bestScore, metadata };
  }

  async function verify(refText) {
    const metadata = extractMetadata(refText);
    if (metadata.doi) {
      const r = await lookupByDoi(metadata.doi, metadata);
      if (r.status !== 'not_found') return r;          // encontrada o error de conexión (sin plan B)
      // DOI inexistente en Crossref: se intenta por texto completo
    }
    return searchByText(String(refText || '').trim(), metadata);
  }

  const api = { extractMetadata, calculateMatchScore, fetchJson, lookupByDoi, searchByText, verify, doiUrl, searchUrl };
  global.CrossrefService = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
