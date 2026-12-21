/* src/modules/ui/dark-mode.js — Modo oscuro (botón #btnToggleDark y atajo Ctrl+D). Guarda la preferencia con EspochStorage.
 * Se inicializa desde src/app.js (App.init) y se expone como window.DarkMode. */
(function (global) {
  'use strict';
  const DarkMode = {
      init() {
          if (window.EspochStorage.get(window.EspochStorage.KEYS.darkMode) === 'true') this.enable();
          const btn = document.getElementById('btnToggleDark');
          if (btn) btn.addEventListener('click', () => this.toggle());
          document.addEventListener('keydown', (e) => {
              if (e.ctrlKey && e.key.toLowerCase() === 'd') { e.preventDefault(); this.toggle(); }
          });
      },
      toggle() { document.body.classList.contains('dark-mode') ? this.disable() : this.enable(); },
      enable() {
          document.body.classList.add('dark-mode');
          const icon = document.getElementById('iconDark');
          if (icon) icon.className = 'fa-solid fa-sun text-yellow-300';
          window.EspochStorage.set(window.EspochStorage.KEYS.darkMode, 'true');
      },
      disable() {
          document.body.classList.remove('dark-mode');
          const icon = document.getElementById('iconDark');
          if (icon) icon.className = 'fa-solid fa-moon text-yellow-200';
          window.EspochStorage.set(window.EspochStorage.KEYS.darkMode, 'false');
      }
  };

  global.DarkMode = DarkMode;
})(window);
