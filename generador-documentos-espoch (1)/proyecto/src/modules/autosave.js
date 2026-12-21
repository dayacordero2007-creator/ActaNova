/* src/modules/autosave.js — Autoguardado periódico del formulario en localStorage (cada 30 s y tras cada renderizado).
 * NOTA: se guarda pero la aplicación aún no lo restaura al abrir (ver docs/mantenimiento.md). */
(function (global) {
  'use strict';
  const AutoSave = {
      init() { setInterval(() => this.save(), 30000); },
      save() {
          try {
              const data = global.Drafts.collect();
              global.EspochStorage.set(global.EspochStorage.KEYS.autosave, JSON.stringify(data));
          } catch (e) {
              console.warn('[ESPOCH] AutoSave error:', e);
          }
      }
  };

  global.AutoSave = AutoSave;
})(window);
