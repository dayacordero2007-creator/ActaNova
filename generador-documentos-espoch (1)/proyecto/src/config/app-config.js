/* src/config/app-config.js — CONFIGURACIÓN pública del frontend (no contiene secretos).
 * IMPORTANTE: este archivo se publica tal cual en el sitio. Nunca coloques aquí claves de API.
 * Las claves secretas viven únicamente en el backend (ver backend/README.md). */
(function () {
  'use strict';
  window.EspochConfig = {
    crossref: {
      baseUrl: 'https://api.crossref.org/works',
      // Opcional pero recomendado por Crossref ("polite pool"): un correo de contacto del proyecto. Vacío = no se envía.
      mailto: '',
      timeoutMs: 8000,      // tiempo máximo por consulta
      maxRetries: 2,        // reintentos con espera exponencial (500 ms, 1000 ms…)
      rows: 3,              // candidatos que se piden en la búsqueda por texto
      minMatchScore: 40,    // % mínimo de coincidencia para considerar "encontrada" una búsqueda por texto
      concurrency: 3        // consultas simultáneas máximas (la API pública limita la tasa)
    },
    translation: {
      // Endpoint público no documentado de Google Translate (sin clave). Si deja de responder, el texto se muestra sin traducir.
      endpoint: 'https://translate.googleapis.com/translate_a/single'
    }
  };
})();
