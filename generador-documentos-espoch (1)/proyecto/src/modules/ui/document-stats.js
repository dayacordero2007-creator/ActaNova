/* src/modules/ui/document-stats.js — Estadísticas del documento: secciones, firmantes, referencias y última edición.
 * Se inicializa desde src/app.js (App.init) y se expone como window.DocumentStats. */
(function (global) {
  'use strict';
  const DocumentStats = {
      lastEdit: Date.now(),
      init() {
          document.getElementById('meetingForm').addEventListener('input', () => {
              this.lastEdit = Date.now();
              this.update();
          });
          setInterval(() => this.update(), 30000);
          this.update();
      },
      update() {
          const sections = document.querySelectorAll('#docBodyContent > div, #docBodyContent > h4').length;
          const signers = window.App?.getFirmantesItems ? window.App.getFirmantesItems().length : 0;
          const refs = (document.getElementById('referenciasText')?.value || '').split('\n').filter(l => l.trim().length > 5).length;
          const elapsed = Math.floor((Date.now() - this.lastEdit) / 1000);
          let timeAgo = 'ahora';
          if (elapsed < 60) timeAgo = `hace ${elapsed}s`;
          else if (elapsed < 3600) timeAgo = `hace ${Math.floor(elapsed / 60)}min`;
          else timeAgo = `hace ${Math.floor(elapsed / 3600)}h`;
          const statSections = document.getElementById('statSections');
          const statSigners = document.getElementById('statSigners');
          const statRefs = document.getElementById('statRefs');
          const statEdited = document.getElementById('statEdited');
          if (statSections) statSections.textContent = sections;
          if (statSigners) statSigners.textContent = signers;
          if (statRefs) statRefs.textContent = refs;
          if (statEdited) statEdited.textContent = timeAgo;
      }
  };

  global.DocumentStats = DocumentStats;
})(window);
