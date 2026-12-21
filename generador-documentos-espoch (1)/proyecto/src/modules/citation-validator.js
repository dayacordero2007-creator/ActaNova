/* src/modules/citation-validator.js — REGLAS DE VALIDACIÓN de citas por norma (APA, IEEE, ISO 690, Vancouver, Chicago).
 * Lógica pura: recibe texto y devuelve diagnósticos; no toca el DOM ni Internet.
 * Es una validación formal heurística (autor, año, enlace, punto final), no una verificación de que la obra exista
 * (eso lo hace src/services/crossref-service.js). */
(function (global) {
  'use strict';

  const DIGITAL_RESOURCES = ['libros_electronicos', 'articulos_journals', 'paginas_web', 'articulos_blogs', 'material_audiovisual'];

  /** @returns {{status:'empty'|'valid'|'errors'|'warnings', errorCount:number, warnCount:number, diagnostics:{type:'success'|'error'|'warning', text:string}[]}} */
  function validate(rawText, norma, recursoKey) {
    const text = String(rawText || '').trim();
    if (!text) return { status: 'empty', errorCount: 0, warnCount: 0, diagnostics: [] };

    const diagnostics = [];
    let errorCount = 0, warnCount = 0;

    if (norma === 'iso690') {
      const isoAuthorMatch = text.match(/^([A-ZÁÉÍÓÚÑ]{2,}(?:[\s\-]+[A-ZÁÉÍÓÚÑ]{2,})*)\s*,\s*([A-Za-záéíóúñÁÉÍÓÚÑ\.\s]+)/);
      const titleCaseAuthorMatch = text.match(/^([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:[\s\-]+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)*)\s*,\s*([A-Za-z\.\s]+)/);
      if (isoAuthorMatch) diagnostics.push({ type: 'success', text: '<strong>Autor (ISO 690):</strong> Apellido en MAYÚSCULAS.' });
      else if (titleCaseAuthorMatch) { errorCount++; diagnostics.push({ type: 'error', text: '<strong>Error de Autor:</strong> El apellido debe ir en MAYÚSCULAS.' }); }
      else { warnCount++; diagnostics.push({ type: 'warning', text: '<strong>Autor:</strong> Formato "APELLIDO(S), Nombre."' }); }
    } else if (norma === 'apa') {
      const apaAuthorMatch = text.match(/^([A-ZÁÉÍÓÚÑ][a-záéíóúñA-Z\s\-]+),\s*([A-ZÁÉÍÓÚÑ]\.\s*)+/);
      if (apaAuthorMatch) diagnostics.push({ type: 'success', text: '<strong>Autor (APA):</strong> Formato correcto.' });
      else { warnCount++; diagnostics.push({ type: 'warning', text: '<strong>Autor:</strong> Formato "Apellido, N."' }); }
    } else if (norma === 'ieee') {
      const ieeeMatch = text.match(/^(?:\[\d+\]\s*)?([A-ZÁÉÍÓÚÑ]\.\s*)+[A-ZÁÉÍÓÚÑ]/);
      if (ieeeMatch) diagnostics.push({ type: 'success', text: '<strong>Autor (IEEE):</strong> Correcto.' });
      else { warnCount++; diagnostics.push({ type: 'warning', text: '<strong>Autor (IEEE):</strong> "[#] N. Apellido"' }); }
    } else if (norma === 'vancouver') {
      const vancWithComma = text.match(/^(?:\d+\.\s*)?([A-ZÁÉÍÓÚÑ][a-záéíóúñA-Z]+),\s*([A-ZÁÉÍÓÚÑ]{1,2})\b/);
      if (vancWithComma) { warnCount++; diagnostics.push({ type: 'warning', text: '<strong>Vancouver:</strong> Sin coma entre apellido e inicial.' }); }
      else diagnostics.push({ type: 'success', text: '<strong>Autor (Vancouver):</strong> Correcto.' });
    }

    const yearMatch = text.match(/\b(19\d{2}|20\d{2})\b/);
    const parensYearMatch = text.match(/\((19\d{2}|20\d{2}|s\.f\.)\)/);
    if (norma === 'apa') {
      if (parensYearMatch) diagnostics.push({ type: 'success', text: `<strong>Año (APA):</strong> (${parensYearMatch[1]}).` });
      else if (yearMatch) { errorCount++; diagnostics.push({ type: 'error', text: '<strong>Año (APA):</strong> Debe ir entre paréntesis.' }); }
      else { errorCount++; diagnostics.push({ type: 'error', text: '<strong>Año:</strong> Falta el año.' }); }
    } else if (yearMatch) diagnostics.push({ type: 'success', text: `<strong>Año:</strong> (${yearMatch[0]}).` });
    else { errorCount++; diagnostics.push({ type: 'error', text: '<strong>Año:</strong> No detectado.' }); }

    if (DIGITAL_RESOURCES.includes(recursoKey)) {
      if (/https?:\/\/[^\s]+|doi:\s*[^\s]+/i.test(text)) diagnostics.push({ type: 'success', text: '<strong>Enlace:</strong> URL/DOI detectado.' });
      else { warnCount++; diagnostics.push({ type: 'warning', text: '<strong>Enlace:</strong> Incluya URL o DOI.' }); }
    }

    if (!text.endsWith('.')) { warnCount++; diagnostics.push({ type: 'warning', text: '<strong>Puntuación:</strong> Debe concluir con punto final.' }); }
    else diagnostics.push({ type: 'success', text: '<strong>Puntuación:</strong> Correcta.' });

    const status = errorCount === 0 && warnCount === 0 ? 'valid' : errorCount > 0 ? 'errors' : 'warnings';
    return { status, errorCount, warnCount, diagnostics };
  }

  /** Correcciones automáticas seguras: apellido en mayúsculas (ISO 690), año entre paréntesis (APA) y punto final. */
  function autoFix(rawText, norma) {
    let text = String(rawText || '').trim();
    if (!text) return text;
    if (norma === 'iso690') {
      text = text.replace(/^([A-Za-záéíóúñÁÉÍÓÚÑ]+(?:[\s\-]+[A-Za-záéíóúñÁÉÍÓÚÑ]+)*)(\s*,)/, (m, surname, comma) => surname.toUpperCase() + comma);
    }
    if (norma === 'apa' && !/\((19\d{2}|20\d{2})\)/.test(text)) text = text.replace(/\b(19\d{2}|20\d{2})\b/, '($1)');
    if (!text.endsWith('.')) text += '.';
    return text;
  }

  const api = { validate, autoFix, DIGITAL_RESOURCES };
  global.CitationValidator = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
