/* sw.js — Service Worker: precachea la aplicación (modo offline) y guarda en caché las librerías CDN al primer uso.
 * Debe estar en la RAÍZ del sitio para controlar todas las rutas.
 * MANTENIMIENTO: si agregas, mueves o eliminas un archivo cargado por index.html, actualiza CORE y sube el número de V
 * (el test tests/unit/project-integrity.test.js comprueba que CORE coincide con index.html). */
const V = 'espoch-v8';
const CORE = [
  './',
  'index.html',
  'css/styles.css',
  'src/config/tailwind-config.js',
  'src/config/app-config.js',
  'src/config/assistant-config.js',
  'src/data/academic-structure.js',
  'src/data/i18n.js',
  'src/data/document-templates.js',
  'src/data/citations/iso690.js',
  'src/data/citations/apa.js',
  'src/data/citations/ieee.js',
  'src/data/citations/vancouver.js',
  'src/data/citations/chicago.js',
  'src/data/assistant/sources.js',
  'src/data/assistant/platform-kb.js',
  'src/data/assistant/document-sheets.js',
  'src/data/assistant/expert-knowledge.js',
  'src/services/storage-service.js',
  'src/services/translation-service.js',
  'src/services/citation-service.js',
  'src/services/crossref-service.js',
  'src/services/wikipedia-service.js',
  'src/services/assistant-cloud-service.js',
  'src/modules/citation-validator.js',
  'src/modules/citation-helper.js',
  'src/modules/reference-verifier.js',
  'src/modules/voice-recorder.js',
  'src/modules/drafts.js',
  'src/modules/autosave.js',
  'src/modules/templates.js',
  'src/modules/logos.js',
  'src/modules/export-word.js',
  'src/modules/cursor-fx.js',
  'src/modules/ui/dark-mode.js',
  'src/modules/ui/word-counter.js',
  'src/modules/ui/progress-tracker.js',
  'src/modules/ui/zoom-control.js',
  'src/modules/ui/global-search.js',
  'src/modules/ui/text-to-speech.js',
  'src/modules/ui/qr-generator.js',
  'src/modules/ui/document-stats.js',
  'src/modules/assistant/assistant.js',
  'src/modules/assistant/assistant-brain.js',
  'src/app.js',
  'vendor/docx.umd.js',
  'manifest.webmanifest'
];
const CDN = [
  'https://cdn.tailwindcss.com',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://fonts.googleapis.com/css2?family=Carlito:ital,wght@0,400;0,700;1,400;1,700&family=Inter:wght@300;400;500;600;700;800;900&display=swap'
];
// Consultas en vivo a servicios externos: nunca se cachean
const LIVE_HOSTS = ['wikipedia.org', 'crossref', 'translate.googleapis.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then(async (c) => {
    await c.addAll(CORE);
    await Promise.all(CDN.map((u) => fetch(u, { mode: 'no-cors' }).then((r) => c.put(u, r)).catch(() => {})));
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (LIVE_HOSTS.some((h) => u.hostname.endsWith(h) || u.hostname.includes(h))) return;
  e.respondWith(caches.match(r, { ignoreSearch: false }).then((hit) => {
    const net = fetch(r).then((res) => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; });
    return hit ? (net.catch(() => {}), hit) : net.catch(() => r.mode === 'navigate' ? caches.match('index.html') : Response.error());
  }));
});
