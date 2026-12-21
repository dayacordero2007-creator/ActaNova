/* src/modules/ui/word-counter.js — Contador de palabras, caracteres y tiempo de lectura del campo "Desarrollo".
 * Se inicializa desde src/app.js (App.init) y se expone como window.WordCounter. */
(function (global) {
  'use strict';
  const WordCounter = {
      init() {
          const el = document.getElementById('desarrollo');
          if (!el) return;
          el.addEventListener('input', () => this.update());
          this.update();
      },
      update() {
          const text = (document.getElementById('desarrollo')?.value || '').trim();
          const words = text ? text.split(/\s+/).filter(w => w.length > 0).length : 0;
          const chars = text.length;
          const readMin = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));
          const wc = document.getElementById('wordCount');
          const cc = document.getElementById('charCount');
          const rt = document.getElementById('readTime');
          const badge = document.getElementById('wordCountBadge');
          if (wc) wc.textContent = words.toLocaleString();
          if (cc) cc.textContent = chars.toLocaleString();
          if (rt) rt.textContent = readMin;
          if (badge) {
              if (words === 0) { badge.textContent = 'Vacío'; badge.className = 'font-bold text-slate-400'; }
              else if (words < 50) { badge.textContent = 'Muy corto'; badge.className = 'font-bold text-amber-600'; }
              else if (words < 200) { badge.textContent = 'Aceptable'; badge.className = 'font-bold text-blue-600'; }
              else if (words < 500) { badge.textContent = 'Bueno'; badge.className = 'font-bold text-emerald-600'; }
              else { badge.textContent = 'Excelente'; badge.className = 'font-bold text-emerald-700'; }
          }
      }
  };

  global.WordCounter = WordCounter;
})(window);
