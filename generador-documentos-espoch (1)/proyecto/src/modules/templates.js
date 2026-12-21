/* src/modules/templates.js — Aplica las plantillas rápidas de documento ([data-template]).
 * Los datos de las plantillas están en src/data/document-templates.js. */
(function (global) {
  'use strict';
  const Templates = {
      init() {
          document.querySelectorAll('[data-template]').forEach(btn => {
              btn.addEventListener('click', (e) => this.apply(e.currentTarget.dataset.template));
          });
      },
      apply(key) {
          const t = window.EspochData.documentTemplates[key];
          if (!t) return;
          if (!confirm(`¿Aplicar plantilla "${key}"? Esto reemplazará campos actuales.`)) return;
          if (t.tipoDoc) {
              document.getElementById('tipoDocSelect').value = t.tipoDoc;
              window.App.switchDocType();
          }
          if (t.tipoSesion) document.getElementById('tipoSesion').value = t.tipoSesion;
          if (t.convocatoria) document.getElementById('convocatoria').value = t.convocatoria;
          if (t.desarrollo) document.getElementById('desarrollo').value = t.desarrollo;
          if (t.memoAsunto) document.getElementById('memoAsunto').value = t.memoAsunto;
          if (t.ordenItems) {
              window.App.state.ordenItems = t.ordenItems.slice();
              window.App.renderOrdenInputs();
          }
          window.App.renderDocument();
          window.App.toast('📎 Plantilla aplicada: ' + key, 'success');
      }
  };

  global.Templates = Templates;
})(window);
