/* src/services/storage-service.js — ALMACENAMIENTO LOCAL del navegador (localStorage), con manejo seguro de errores.
 * No es una base de datos: los datos viven solo en el navegador de cada usuario.
 * localStorage puede lanzar excepciones (modo privado, almacenamiento bloqueado o lleno), por eso todo va en try/catch. */
(function (global) {
  'use strict';

  const KEYS = {
    draft: 'doc_generator_draft_espoch_v2',        // "Guardar / Cargar Borrador"
    draftLegacy: 'doc_generator_draft_espoch',     // formato anterior (solo lectura, compatibilidad)
    autosave: 'espoch_autosave',                   // autoguardado periódico
    darkMode: 'espoch_dark_mode'                   // preferencia de modo oscuro
    // 'espoch_cursor_fx' lo gestiona src/modules/cursor-fx.js de forma independiente
  };

  const Storage = {
    KEYS,
    get(key) { try { return global.localStorage.getItem(key); } catch (_) { return null; } },
    /** @returns {boolean} true si se guardó; false si el almacenamiento no está disponible o está lleno. */
    set(key, value) {
      try { global.localStorage.setItem(key, value); return true; }
      catch (e) { console.warn('[ESPOCH] No se pudo guardar en localStorage:', key, e && e.name); return false; }
    },
    remove(key) { try { global.localStorage.removeItem(key); } catch (_) { /* sin almacenamiento */ } }
  };

  global.EspochStorage = Storage;
  if (typeof module !== 'undefined') module.exports = Storage;
})(typeof window !== 'undefined' ? window : globalThis);
