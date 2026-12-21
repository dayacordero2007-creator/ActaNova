/* src/modules/ui/zoom-control.js — Zoom de la vista previa del documento (botones .zoom-btn).
 * Se inicializa desde src/app.js (App.init) y se expone como window.ZoomControl. */
(function (global) {
  'use strict';
  const ZoomControl = {
      init() {
          document.querySelectorAll('.zoom-btn').forEach(btn => {
              btn.addEventListener('click', (e) => this.setZoom(parseInt(e.currentTarget.dataset.zoom)));
          });
      },
      setZoom(zoom) {
          const preview = document.getElementById('documentoOutput');
          if (!preview) return;
          preview.style.transition = 'transform 0.3s ease';
          preview.style.transformOrigin = 'top center';
          preview.style.transform = `scale(${zoom / 100})`;
          preview.style.marginBottom = zoom > 100 ? `${(zoom - 100) * 3}px` : '0';
          document.querySelectorAll('.zoom-btn').forEach(btn => {
              const isActive = parseInt(btn.dataset.zoom) === zoom;
              btn.className = isActive
                  ? 'zoom-btn text-[10px] bg-gradient-to-b from-red-700 to-red-800 text-white font-bold px-2.5 py-1 rounded-md transition shadow-soft active:scale-95'
                  : 'zoom-btn text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-2.5 py-1 rounded-md transition active:scale-95';
          });
      }
  };

  global.ZoomControl = ZoomControl;
})(window);
