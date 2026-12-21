/* src/modules/ui/progress-tracker.js — Barra de progreso de completitud del formulario.
 * Se inicializa desde src/app.js (App.init) y se expone como window.ProgressTracker. */
(function (global) {
  'use strict';
  const ProgressTracker = {
      init() {
          const form = document.getElementById('meetingForm');
          if (form) form.addEventListener('input', () => this.update());
          this.update();
      },
      update() {
          const fields = [
              { id: 'actaCodigo', label: 'Código', weight: 1 },
              { id: 'periodoAcademico', label: 'Periodo', weight: 1 },
              { id: 'desarrollo', label: 'Desarrollo', weight: 3, minLength: 50 },
              { id: 'fecha', label: 'Fecha', weight: 1 },
              { id: 'carreraSelect', label: 'Carrera', weight: 1 }
          ];
          let total = 0, completed = 0;
          const missing = [];
          fields.forEach(f => {
              total += f.weight;
              const el = document.getElementById(f.id);
              if (!el) return;
              const val = (el.value || '').trim();
              const ok = f.minLength ? val.length >= f.minLength : val.length > 0;
              if (ok) completed += f.weight;
              else missing.push(f.label);
          });
          total += 2;
          if (window.App?.getFirmantesItems && window.App.getFirmantesItems().length > 0) completed += 2;
          const pct = Math.round((completed / total) * 100);
          const fill = document.getElementById('progressFill');
          const pctEl = document.getElementById('progressPercent');
          const hints = document.getElementById('progressHints');
          const ariaBar = document.getElementById('progressBarAria');
          if (fill) fill.style.width = pct + '%';
          if (ariaBar) ariaBar.setAttribute('aria-valuenow', String(pct));
          if (pctEl) {
              pctEl.textContent = pct + '%';
              pctEl.className = pct >= 100 ? 'text-[11px] font-black text-emerald-700 tabular-nums' : pct >= 60 ? 'text-[11px] font-black text-blue-700 tabular-nums' : 'text-[11px] font-black text-red-700 tabular-nums';
          }
          if (hints) {
              if (pct >= 100) hints.textContent = '✅ Documento completo';
              else if (missing.length > 0) hints.textContent = 'Falta: ' + missing.slice(0, 3).join(', ') + (missing.length > 3 ? '...' : '');
              else hints.textContent = 'Casi listo';
          }
      }
  };

  global.ProgressTracker = ProgressTracker;
})(window);
