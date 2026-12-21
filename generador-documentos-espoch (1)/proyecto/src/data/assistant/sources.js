/* src/data/assistant/sources.js — DATOS ESTÁTICOS: enlaces a fuentes de consulta que Larita cita en sus respuestas.
 * (Son enlaces de referencia que se muestran al usuario; no se consultan automáticamente.) */
(function () {
  'use strict';
  window.EspochData = window.EspochData || {};
  window.EspochData.assistant = window.EspochData.assistant || {};
  window.EspochData.assistant.sources = {
    OWL: { name: 'Purdue OWL', url: 'https://owl.purdue.edu/owl/' },
    APAS: { name: 'APA Style', url: 'https://apastyle.apa.org/' },
    RAE: { name: 'RAE', url: 'https://www.rae.es/' },
    FUN: { name: 'Fundéu (RAE)', url: 'https://www.fundeu.es/' },
    OLE: { name: 'Ortografía de la lengua española (RAE)', url: 'https://www.rae.es/ortografía/' },
    RAE_DLE: (w) => ({ name: 'RAE (Diccionario de la lengua española)', url: 'https://dle.rae.es/' + w }),
    WIKI: (w) => ({ name: 'Wikipedia', url: 'https://es.wikipedia.org/w/index.php?search=' + encodeURIComponent(w) })
  };
})();
