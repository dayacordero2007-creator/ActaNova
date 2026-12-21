/* src/services/citation-service.js — Acceso de SOLO LECTURA al catálogo de normas de citación (src/data/citations/*.js).
 * No valida ni consulta Internet: únicamente entrega plantillas y ejemplos por norma y tipo de recurso. */
(function (global) {
  'use strict';

  const ORDER = ['iso690', 'apa', 'ieee', 'vancouver', 'chicago'];
  const catalog = () => (global.EspochData && global.EspochData.citations) || {};

  const CitationService = {
    NORMAS: ORDER,
    /** @returns {{name:string, rules:Object}|undefined} */
    getNorma(key) { return catalog()[key]; },
    /** @returns {{template:string, example:string}|undefined} */
    getRule(norma, recurso) { const n = catalog()[norma]; return n && n.rules ? n.rules[recurso] : undefined; },
    listResources(norma) { const n = catalog()[norma]; return n && n.rules ? Object.keys(n.rules) : []; }
  };

  global.CitationService = CitationService;
  if (typeof module !== 'undefined') module.exports = CitationService;
})(typeof window !== 'undefined' ? window : globalThis);
