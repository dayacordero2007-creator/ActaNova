/* src/modules/ui/global-search.js — Búsqueda global de campos del formulario (Ctrl+K).
 * Se inicializa desde src/app.js (App.init) y se expone como window.GlobalSearch. */
(function (global) {
  'use strict';
  const GlobalSearch = {
      fields: [
          { id: 'actaCodigo', label: 'Código / N.°', section: 'Documento' },
          { id: 'periodoAcademico', label: 'Periodo Académico', section: 'Documento' },
          { id: 'memoPara', label: 'Para', section: 'Memorando' },
          { id: 'memoDe', label: 'De', section: 'Memorando' },
          { id: 'memoAsunto', label: 'Asunto', section: 'Memorando' },
          { id: 'lugar', label: 'Lugar', section: 'Acta' },
          { id: 'fecha', label: 'Fecha', section: 'Acta' },
          { id: 'horaInicio', label: 'Hora Inicio', section: 'Acta' },
          { id: 'horaFin', label: 'Hora Fin', section: 'Acta' },
          { id: 'convocatoria', label: 'Convocatoria', section: 'Acta' },
          { id: 'desarrollo', label: 'Desarrollo', section: 'Documento' },
          { id: 'asuntosVarios', label: 'Asuntos Varios', section: 'Acta' },
          { id: 'horaCierre', label: 'Hora Cierre', section: 'Acta' },
          { id: 'referenciasText', label: 'Referencias', section: 'Tesis/Ensayo' },
          { id: 'liveTranscript', label: 'Transcripción', section: 'Grabación' }
      ],
      init() {
          const btn = document.getElementById('btnOpenSearch');
          const modal = document.getElementById('searchModal');
          const input = document.getElementById('searchInput');
          if (btn) btn.addEventListener('click', () => this.open());
          if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) this.close(); });
          if (input) {
              input.addEventListener('input', (e) => this.search(e.target.value));
              input.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.close(); });
          }
          document.addEventListener('keydown', (e) => {
              if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); this.open(); }
              if (e.key === 'Escape') this.close();
          });
      },
      open() {
          const modal = document.getElementById('searchModal');
          if (modal) {
              modal.classList.add('active');
              setTimeout(() => {
                  const input = document.getElementById('searchInput');
                  if (input) { input.value = ''; input.focus(); this.search(''); }
              }, 100);
          }
      },
      close() { const modal = document.getElementById('searchModal'); if (modal) modal.classList.remove('active'); },
      search(query) {
          const results = document.getElementById('searchResults');
          if (!results) return;
          const q = (query || '').toLowerCase().trim();
          const filtered = this.fields.filter(f => !q || f.label.toLowerCase().includes(q) || f.section.toLowerCase().includes(q));
          if (filtered.length === 0) { results.innerHTML = '<p class="text-center text-slate-400 text-sm py-6">Sin resultados</p>'; return; }
          results.innerHTML = filtered.map((f, i) => {
              const el = document.getElementById(f.id);
              const value = window.App.escapeHtml(el ? (el.value || '').substring(0, 60) : '');   // escapado: el valor lo escribe el usuario
              return `<div class="search-result-item p-2.5 rounded-lg mb-1 ${i === 0 ? 'selected' : ''}" data-target="${f.id}" role="option"><div class="flex items-center justify-between"><div class="flex-1 min-w-0"><p class="text-xs font-bold text-slate-800">${f.label}</p><p class="text-[10px] text-slate-500 truncate">${value || '<em class="text-slate-400">vacío</em>'}</p></div><span class="text-[9px] bg-red-100 text-red-800 font-bold px-1.5 py-0.5 rounded ml-2">${f.section}</span></div></div>`;
          }).join('');
          results.querySelectorAll('.search-result-item').forEach(item => {
              item.addEventListener('click', () => {
                  const target = document.getElementById(item.dataset.target);
                  if (target) {
                      this.close();
                      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      setTimeout(() => target.focus(), 400);
                      target.classList.add('input-valid');
                      setTimeout(() => target.classList.remove('input-valid'), 1500);
                  }
              });
          });
      }
  };

  global.GlobalSearch = GlobalSearch;
})(window);
