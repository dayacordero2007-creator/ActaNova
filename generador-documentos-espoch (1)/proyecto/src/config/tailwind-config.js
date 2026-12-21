/* src/config/tailwind-config.js — Configuración de Tailwind (CDN "Play").
 * Debe cargarse DESPUÉS de https://cdn.tailwindcss.com y ANTES de cualquier otro script de la aplicación.
 * Si el CDN no está disponible (sin internet y sin caché), se omite sin romper el resto de la aplicación. */
(function () {
  'use strict';
  if (typeof tailwind === 'undefined') { console.warn('[ESPOCH] Tailwind CDN no disponible: se omite su configuración.'); return; }
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          espoch: {
            50: '#fdf2f2', 100: '#fde6e6', 200: '#fbd0d0', 300: '#f7a9a9', 400: '#f07474',
            500: '#e54343', 600: '#ce2424', 700: '#b91c1c', 800: '#991b1b', 900: '#7f1d1d', 950: '#450a0a'
          }
        },
        /* Escala tipográfica y sombras multicapa personalizadas */
        fontFamily: {
          sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
          doc: ['Carlito', 'Calibri', 'Segoe UI', 'Arial', 'sans-serif']
        },
        boxShadow: {
          'soft': '0 1px 2px rgba(15,23,42,.04), 0 2px 6px rgba(15,23,42,.06)',
          'card': '0 1px 2px rgba(15,23,42,.04), 0 4px 12px rgba(15,23,42,.06), 0 12px 32px -8px rgba(15,23,42,.08)',
          'lift': '0 2px 4px rgba(15,23,42,.06), 0 12px 24px -6px rgba(15,23,42,.12), 0 24px 48px -12px rgba(15,23,42,.18)',
          'glow-red': '0 0 0 3px rgba(185,28,28,.15), 0 1px 3px rgba(185,28,28,.25)',
          'inset-top': 'inset 0 1px 0 rgba(255,255,255,.08)',
          'paper': '0 1px 1px rgba(15,23,42,.05), 0 8px 20px -8px rgba(15,23,42,.12), 0 20px 48px -12px rgba(15,23,42,.15)'
        }
      }
    }
  };
  /* Fuerza a Tailwind CDN a recompilar con la configuración anterior */
  document.documentElement.classList.add('tw-config-ready');
})();
