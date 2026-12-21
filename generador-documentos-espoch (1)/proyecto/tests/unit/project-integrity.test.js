// Integridad del proyecto: rutas del HTML, precaché del Service Worker, ids del DOM, secretos y sintaxis.
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { ROOT } = require('./helpers');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (['node_modules', '.git'].includes(e.name)) continue; const p = path.join(d, e.name); e.isDirectory() ? walk(p, out) : out.push(p); } return out; };
const html = read('index.html');
const scripts = [...html.matchAll(/<script src="(src\/[^"]+)"/g)].map((m) => m[1]);

test('todos los scripts/estilos locales de index.html existen', () => {
  const refs = [...html.matchAll(/(?:src|href)="((?:src|css|vendor)\/[^"]+|manifest\.webmanifest)"/g)].map((m) => m[1]);
  assert.ok(refs.length > 30);
  for (const r of refs) assert.ok(fs.existsSync(path.join(ROOT, r)), 'no existe ' + r);
});
test('el precaché del Service Worker coincide con index.html', () => {
  const core = [...read('sw.js').match(/const CORE = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  for (const s of scripts) assert.ok(core.includes(s), 'falta en sw.js: ' + s);
  for (const c of core) if (c !== './') assert.ok(fs.existsSync(path.join(ROOT, c)), 'sw.js referencia inexistente: ' + c);
});
test('todo archivo de src/ está referenciado en index.html (sin huérfanos)', () => {
  const all = walk(path.join(ROOT, 'src')).map((p) => path.relative(ROOT, p).split(path.sep).join('/'));
  for (const f of all) assert.ok(scripts.includes(f), 'huérfano: ' + f);
});
test('los ids que usa el JS existen en index.html', () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const dyn = new Set(['crossrefProgress', 'crossrefProgressBar', 'searchInput', 'qrcode-lib']);   // creados dinámicamente
  const missing = new Set();
  for (const f of scripts.filter((s) => !s.includes('assistant/') && !s.includes('cursor-fx'))) {
    for (const m of read(f).matchAll(/getElementById\('([^']+)'\)/g)) if (!ids.has(m[1]) && !dyn.has(m[1])) missing.add(f + ' → #' + m[1]);
    for (const m of read(f).matchAll(/\$\('([A-Za-z]+)'\)/g)) if (!ids.has(m[1]) && !dyn.has(m[1])) missing.add(f + ' → #' + m[1]);
  }
  assert.deepEqual([...missing], []);
});
test('no hay ids duplicados en index.html', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), []);
});
test('sintaxis válida en todos los .js propios', () => {
  for (const f of walk(ROOT).filter((p) => p.endsWith('.js') && !p.includes('vendor') && !p.includes('node_modules'))) {
    cp.execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  }
});
test('no hay claves/secretos en el código', () => {
  const bad = /sk-ant-[A-Za-z0-9_-]{10,}|api[_-]?key\s*[:=]\s*['"][A-Za-z0-9_-]{16,}/i;
  for (const f of walk(ROOT).filter((p) => /\.(js|mjs|html|md|json|toml|example)$/.test(p) && !p.includes('vendor'))) assert.ok(!bad.test(fs.readFileSync(f, 'utf8')), 'posible secreto en ' + f);
  assert.equal(/endpoint:\s*'https?:/.test(read('src/config/assistant-config.js')), false);
});
