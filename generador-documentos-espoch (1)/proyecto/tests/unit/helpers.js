// Carga archivos de navegador (scripts clásicos) en un contexto aislado de Node, sin DOM.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
function loadBrowserScripts(files, extra = {}) {
  const window = { navigator: { onLine: false }, ...extra };
  window.window = window; window.globalThis = window;
  const ctx = vm.createContext({ window, console, setTimeout, clearTimeout, AbortController, URL, ...extra });
  ctx.window = window;
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  return window;
}
module.exports = { ROOT, loadBrowserScripts };
