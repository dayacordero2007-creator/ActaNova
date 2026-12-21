/* src/modules/citation-helper.js — INTERFAZ del "Mini-Ayudante de Normas y Citas".
 * Conecta los botones/selectores de index.html con:
 *   · CitationService   (plantillas y ejemplos por norma)         → src/services/citation-service.js
 *   · CitationValidator (diagnóstico en vivo y autocorrección)     → src/modules/citation-validator.js */
(function (global) {
  'use strict';

  let activeNorma = 'iso690';
  const $ = (id) => document.getElementById(id);
  const App = () => global.App;

  const BADGE_BASE = 'text-[10px] font-bold px-2 py-0.5 rounded-full ';
  const ITEM_CLASS = {
    success: ['text-emerald-700 flex items-start gap-1.5', 'fa-circle-check'],
    error: ['text-red-700 font-medium flex items-start gap-1.5', 'fa-circle-xmark'],
    warning: ['text-amber-800 flex items-start gap-1.5', 'fa-triangle-exclamation']
  };

  const CitationHelper = {
    getActiveNorma: () => activeNorma,

    select(normaKey) {
      activeNorma = normaKey;
      document.querySelectorAll('.norma-btn').forEach((btn) => {
        btn.classList.remove('bg-red-700', 'text-white');
        btn.classList.add('bg-white', 'text-slate-700', 'border', 'border-slate-300');
      });
      const activeBtn = document.querySelector(`[data-norma="${normaKey}"]`);
      if (activeBtn) {
        activeBtn.classList.remove('bg-white', 'text-slate-700', 'border', 'border-slate-300');
        activeBtn.classList.add('bg-red-700', 'text-white');
      }
      this.onResourceChange();
    },

    onResourceChange() {
      const rule = global.CitationService.getRule(activeNorma, $('tipoRecursoSelect').value);
      const norma = global.CitationService.getNorma(activeNorma);
      if (rule && norma) {
        $('citationTemplateDisplay').textContent = rule.template;
        $('citationExampleDisplay').innerHTML = `<strong>Ejemplo ${App().escapeHtml(norma.name)}:</strong> ${App().escapeHtml(rule.example)}`;
      }
      this.runLive();
    },

    useExample() {
      const rule = global.CitationService.getRule(activeNorma, $('tipoRecursoSelect').value);
      if (rule) { $('interactiveCitationInput').value = rule.example; this.runLive(); }
    },

    runLive() {
      const badge = $('validatorBadge'), container = $('liveFeedbackContainer');
      const res = global.CitationValidator.validate($('interactiveCitationInput').value, activeNorma, $('tipoRecursoSelect').value);

      if (res.status === 'empty') {
        badge.className = BADGE_BASE + 'bg-slate-200 text-slate-700';
        badge.textContent = 'Escribe algo...';
        container.innerHTML = '<p class="text-slate-400 italic">Escribe en el cuadro superior. El asistente analizará tu cita.</p>';
        return;
      }
      if (res.status === 'valid') { badge.className = BADGE_BASE + 'bg-emerald-100 text-emerald-800 border border-emerald-300'; badge.textContent = '✓ Válido'; }
      else if (res.status === 'errors') { badge.className = BADGE_BASE + 'bg-red-100 text-red-800 border border-red-300'; badge.textContent = `✗ ${res.errorCount} error(es)`; }
      else { badge.className = BADGE_BASE + 'bg-amber-100 text-amber-800 border border-amber-300'; badge.textContent = `⚠ ${res.warnCount} sugerencia(s)`; }

      // Los textos de diagnóstico son fijos del validador (no contienen entrada del usuario sin filtrar)
      container.innerHTML = '<ul class="space-y-1.5">' + res.diagnostics.map((d) => {
        const [cls, icon] = ITEM_CLASS[d.type];
        return `<li class="${cls}"><i class="fa-solid ${icon} text-xs mt-0.5" aria-hidden="true"></i> <span>${d.text}</span></li>`;
      }).join('') + '</ul>';
    },

    autoFix() {
      const input = $('interactiveCitationInput');
      if (!input.value.trim()) return;
      input.value = global.CitationValidator.autoFix(input.value, activeNorma);
      this.runLive();
    },

    insertReference() {
      const text = $('interactiveCitationInput').value.trim();
      if (!text) { App().toast('Escriba una referencia primero.', 'warning'); return; }
      const refs = $('referenciasText');
      refs.value = refs.value.trim() === '' ? text : refs.value.trim() + '\n' + text;
      App().renderDocument();
      App().toast('✓ Referencia insertada.', 'success');
    },

    init() {
      document.querySelectorAll('.norma-btn').forEach((btn) => btn.addEventListener('click', (e) => this.select(e.currentTarget.dataset.norma)));
      $('tipoRecursoSelect').addEventListener('change', () => this.onResourceChange());
      $('btnUseExample').addEventListener('click', () => this.useExample());
      $('interactiveCitationInput').addEventListener('input', () => this.runLive());
      $('btnAutoCorregir').addEventListener('click', () => this.autoFix());
      $('btnInsertRef').addEventListener('click', () => this.insertReference());
      this.onResourceChange();
    }
  };

  global.CitationHelper = CitationHelper;
})(window);
