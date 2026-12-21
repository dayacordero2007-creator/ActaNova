// tests/e2e/smoke.mjs — Pruebas de humo en un navegador real (Chromium sin interfaz) con Playwright.
// Uso:  python3 -m http.server 8000   (en la raíz del proyecto)   y en otra terminal:
//       node tests/e2e/smoke.mjs http://localhost:8000
// Requiere Playwright (npm i -D playwright && npx playwright install chromium). No usa Internet: todos los servicios
// externos (Tailwind CDN, Crossref, traductor) se simulan con page.route() para que los resultados sean reproducibles.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.argv[2] || 'http://localhost:8000';
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (detail ? '  → ' + detail : '')); };

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABQAAAAKCAIAAAA7N+mxAAAAFUlEQVR4nGM4ISdHNmIY1TyqmRACAJaAyyGTMvplAAAAAElFTkSuQmCC', 'base64'); // 20×10 px

const CR_ITEM = { DOI: '10.1109/tla.2025.0001', title: ['Optimización de redes de datos'], author: [{ family: 'Ramírez', given: 'Luis' }], published: { 'date-parts': [[2025]] }, 'container-title': ['IEEE Latin America Transactions'], type: 'journal-article' };
const CR_OTHER = { DOI: '10.1000/otro', title: ['Cooking with gas'], author: [{ family: 'Smith', given: 'John' }], published: { 'date-parts': [[1999]] }, 'container-title': ['Kitchen'], type: 'journal-article' };

const browser = await chromium.launch();
const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1366, height: 900 } });
const page = await ctx.newPage();
const pageErrors = [], consoleErrors = [];
page.on('pageerror', (e) => pageErrors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('dialog', (d) => d.accept());

// ---- Servicios externos simulados ----
await ctx.route('https://cdn.tailwindcss.com/**', (r) => r.fulfill({ contentType: 'application/javascript', body: 'window.tailwind = window.tailwind || {};' }));
await ctx.route(/cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/, (r) => r.abort());
let crCalls = 0;
await ctx.route('https://api.crossref.org/**', (r) => {
  crCalls++;
  const u = decodeURIComponent(r.request().url());
  if (u.includes('/works/10.9999/')) return r.fulfill({ status: 404, body: 'Resource not found.' });
  if (u.includes('/works/10.')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 'ok', message: CR_ITEM }) });
  if (u.includes('ERRORCONEXION')) return r.abort();
  if (u.includes('zzzzinexistente')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 'ok', message: { items: [CR_OTHER] } }) });
  return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 'ok', message: { items: [CR_OTHER, CR_ITEM] } }) });
});
await ctx.route('https://translate.googleapis.com/**', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify([[['[EN] texto traducido', 'x']]]) }));
await ctx.route('https://es.wikipedia.org/**', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ query: { pages: {} } }) }));

const $ = (s) => page.locator(s);
const text = async (s) => (await $(s).innerText()).trim();

// 1) Carga
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForSelector('#btnStartApp');
check('Carga del sitio (sin errores JS no controlados)', pageErrors.length === 0, pageErrors.join(' | '));
const globals = await page.evaluate(() => ['App', 'LogoManager', 'exportWord', 'EspochAssistant', 'CursorFx'].filter((g) => !window[g]));
check('Objetos globales principales presentes', globals.length === 0, 'faltan: ' + globals.join(','));
const failedLocal = [];
page.on('requestfailed', (r) => { if (r.url().startsWith(BASE)) failedLocal.push(r.url()); });

// 2) Pantalla de bienvenida
await $('#welcomeDocSelect').selectOption('Memorando');
await $('#btnStartApp').click();
await page.waitForTimeout(700);
check('Botón de inicio oculta la bienvenida', await $('#welcomeScreen').evaluate((e) => getComputedStyle(e).display === 'none'));
check('Tipo de documento elegido en bienvenida (Memorando)', (await $('#tipoDocSelect').inputValue()) === 'Memorando');

// 3) Estructura académica
await $('#sedeSelect').selectOption({ label: 'SEDE MORONA SANTIAGO' }).catch(async () => { await $('#sedeSelect').selectOption('SEDE MORONA SANTIAGO'); });
const carreras = await $('#carreraSelect option').allInnerTexts();
check('Sede Morona Santiago → 6 carreras', carreras.length === 6, carreras.length + ' carreras');
await page.waitForTimeout(500);
check('Subtítulo de carrera/sede actualizado', (await text('#subHeaderCarrera')).includes('SEDE MORONA SANTIAGO'));
await $('#sedeSelect').selectOption('MATRIZ - RIOBAMBA');
check('Matriz muestra selector de facultad', await $('#facultadContainer').evaluate((e) => !e.classList.contains('hidden')));
await $('#facultadSelect').selectOption({ index: 3 });
check('Facultad cambia la lista de carreras', (await $('#carreraSelect option').count()) >= 3);

// 4) Formularios y vista previa
await $('#memoPara').fill('Ing. Ana Ruiz <b>x</b>');
await $('#memoAsunto').fill('Solicitud de prueba');
await $('#desarrollo').fill('Texto del memorando de prueba.\n\nSegundo párrafo.');
await page.waitForTimeout(500);
const body = await text('#docBodyContent');
check('Vista previa de Memorando refleja los datos', body.includes('Solicitud de prueba') && body.includes('Texto del memorando'));
check('HTML del usuario se escapa en la vista previa', (await $('#docBodyContent').innerHTML()).includes('&lt;b&gt;x'));
await $('#tipoDocSelect').selectOption('Acta');
await page.waitForTimeout(300);
check('Cambiar a Acta muestra campos de acta', await $('#fieldsActa').evaluate((e) => !e.classList.contains('hidden')));
check('Vista previa de Acta con orden del día', (await text('#docBodyContent')).includes('ORDEN DEL DÍA'));
await $('#btnAddFirmante').click();
check('Agregar firmante actualiza la vista previa', (await $('#firmantesContainer input').count()) >= 6);
await $('#tipoDocSelect').selectOption('Tesis');
await $('#referenciasText').fill('Ramírez, L., & Tapia, M. (2025). Optimización de redes de datos. IEEE Latin America Transactions, 23(1), 78-86.');
await page.waitForTimeout(400);
check('Tesis muestra REFERENCIAS BIBLIOGRÁFICAS', (await text('#docBodyContent')).includes('REFERENCIAS BIBLIOGRÁFICAS'));

// 5) Normas de citación (5)
for (const n of ['iso690', 'apa', 'ieee', 'vancouver', 'chicago']) {
  await $(`[data-norma="${n}"]`).click();
  const tpl = await text('#citationTemplateDisplay');
  const ex = await text('#citationExampleDisplay');
  check(`Norma ${n}: plantilla y ejemplo`, tpl.length > 10 && ex.startsWith('Ejemplo'), ex.slice(0, 40));
}
await $('[data-norma="apa"]').click();
await $('#tipoRecursoSelect').selectOption('articulos_journals');
await $('#btnUseExample').click();
check('APA: el ejemplo oficial se valida sin errores', !(await text('#validatorBadge')).includes('error'), await text('#validatorBadge'));
await $('#interactiveCitationInput').fill('Perez, J. 2020. Un libro');
check('APA: detecta año sin paréntesis', (await text('#validatorBadge')).includes('error'));
await $('#btnAutoCorregir').click();
check('Autocorrección APA pone el año entre paréntesis y punto final', (await $('#interactiveCitationInput').inputValue()) === 'Perez, J. (2020). Un libro.', await $('#interactiveCitationInput').inputValue());
await $('[data-norma="iso690"]').click();
await $('#interactiveCitationInput').fill('Garcia Marquez, Gabriel. Cien años. 2007');
await $('#btnAutoCorregir').click();
check('Autocorrección ISO 690 pone el apellido en MAYÚSCULAS', (await $('#interactiveCitationInput').inputValue()).startsWith('GARCIA MARQUEZ,'));
await $('#btnInsertRef').click();
check('Insertar referencia validada la agrega al listado', (await $('#referenciasText').inputValue()).includes('GARCIA MARQUEZ'));

// 6) Crossref
await $('#referenciasText').fill([
  'Ramírez, L., & Tapia, M. (2025). Optimización de redes de datos. IEEE Latin America Transactions, 23(1). https://doi.org/10.1109/tla.2025.0001',
  'Ramírez, Luis y Tapia, Mario. “Optimización de redes de datos”. IEEE Latin America Transactions. 2025.',
  'Autor Inexistente, Pedro. zzzzinexistente obra sin registro alguno en crossref. 1850.',
  'Autor Doi Falso, A. (2020). Obra con doi falso 10.9999/nope y texto zzzzinexistente.',
  'ERRORCONEXION Autor, B. (2021). Referencia que simula caída de la red.'
].join('\n'));
await $('#btnVerifyRefs').click();
await page.waitForFunction(() => !document.getElementById('btnVerifyRefs').disabled, null, { timeout: 60000 });
const cards = await text('#verificationStatus');
check('Crossref: 5 referencias procesadas', (await text('#statTotal')) === '5', 'total=' + (await text('#statTotal')));
check('Crossref: encontrada por DOI muestra título real', cards.includes('Optimización de redes de datos'));
check('Crossref: búsqueda por texto muestra título/autor (no "Sin título")', !cards.includes('Sin título') && cards.includes('Ramírez Luis'));
check('Crossref: referencia inexistente → "Sin coincidencia"', cards.includes('Sin coincidencia'));
check('Crossref: fallo de red → "Error de conexión" sin romper el lote', cards.includes('Error de conexión'));
check('Crossref: estadísticas encontradas=2 / no encontradas=3', (await text('#statFound')) === '2' && (await text('#statNotFound')) === '3', `${await text('#statFound')}/${await text('#statNotFound')}`);
check('Crossref: enlace DOI seguro (noopener)', await $('#verificationStatus a[href^="https://doi.org/"]').first().evaluate((a) => a.rel.includes('noopener')));

// 7) Logos + Word + PDF
const png = path.join(os.tmpdir(), 'logo-test.png'); fs.writeFileSync(png, PNG);
await $('#fileHeaderImg').setInputFiles(png);
await $('#widthHeaderImg').fill('5');
await page.waitForTimeout(400);
const w = await $('#headerImg').evaluate((i) => i.getBoundingClientRect().width);
check('Logo ESPOCH cargado y ancho 5 cm ≈ 189 px', Math.abs(w - 5 * 96 / 2.54) < 2, w.toFixed(1) + ' px');
await $('#widthHeaderImg').fill('30');
check('Ancho máximo limitado a 17 cm', (await page.evaluate(() => LogoManager.imageState.headerImg.widthCm)) === 17);
await $('#tipoDocSelect').selectOption('Acta');
const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), $('#btnExportWord').click()]);
const docxPath = path.join(os.tmpdir(), 'salida.docx'); await dl.saveAs(docxPath);
const buf = fs.readFileSync(docxPath);
check('Exportar Word genera un .docx válido (ZIP "PK")', buf.length > 5000 && buf[0] === 0x50 && buf[1] === 0x4B, buf.length + ' bytes, ' + dl.suggestedFilename());
const zipText = buf.toString('latin1');
check('El .docx contiene imagen y document.xml', zipText.includes('word/document.xml') && zipText.includes('word/media/'));
await page.emulateMedia({ media: 'print' });
const pdf = await page.pdf({ format: 'A4', printBackground: true });
await page.emulateMedia({ media: 'screen' });
check('Imprimir/Guardar PDF: Chromium genera PDF', pdf.slice(0, 4).toString() === '%PDF' && pdf.length > 3000, pdf.length + ' bytes');

// 8) Borradores
await $('#actaCodigo').fill('999-X');
await $('#btnSaveDraftTop').click();
await $('#actaCodigo').fill('');
await $('#btnLoadDraftTop').click();
await page.waitForTimeout(400);
check('Guardar y cargar borrador restaura código y logos', (await $('#actaCodigo').inputValue()) === '999-X' && (await page.evaluate(() => !!LogoManager.imageState.headerImg.dataUrl)));

// 9) Idioma, plantillas, búsqueda, modo oscuro, QR
await $('#langSelect').selectOption('en');
await page.waitForTimeout(900);
check('Idioma inglés traduce el contenido (traductor simulado)', (await text('#docHeaderCarrera')).includes('POLYTECHNIC'));
await $('#langSelect').selectOption('es');
await page.waitForTimeout(500);
await $('[data-template="consejo"]').click();
await page.waitForTimeout(400);
check('Plantilla "consejo" aplica el contenido', (await $('#desarrollo').inputValue()).includes('Consejo de Carrera'));
await page.keyboard.press('Control+k');
check('Ctrl+K abre la búsqueda global', await $('#searchModal').evaluate((e) => e.classList.contains('active')));
await page.keyboard.press('Escape');
await page.keyboard.press('Control+d');
check('Ctrl+D activa modo oscuro y lo recuerda', await page.evaluate(() => document.body.classList.contains('dark-mode') && localStorage.getItem('espoch_dark_mode') === 'true'));
await page.keyboard.press('Control+d');
check('Contador de palabras funciona', Number((await text('#wordCount')).replace(/\D/g, '')) > 0);

// 10) Asistente virtual
await $('#llamaFab').click({ force: true });
await $('#llamaInput').fill('Guía para redactar un memorando');
await $('#llamaForm button[type=submit]').click();
await page.waitForFunction(() => document.querySelectorAll('#llamaLog .llama-msg.bot').length >= 2, null, { timeout: 15000 });
check('Asistente responde una guía de memorando', (await text('#llamaLog')).toLowerCase().includes('memorando'));
await $('#llamaInput').fill('Capital de Francia');
await $('#llamaForm button[type=submit]').click();
await page.waitForFunction(() => document.querySelectorAll('#llamaLog .llama-msg.bot').length >= 3, null, { timeout: 15000 });
check('Asistente: frase exacta fuera de alcance', (await text('#llamaLog')).includes('únicamente puedo ayudarte con consultas relacionadas con documentación institucional'));
await $('#llamaInput').fill('¿Cómo cito en APA?');
await $('#llamaForm button[type=submit]').click();
await page.waitForFunction(() => document.querySelectorAll('#llamaLog .llama-msg.bot').length >= 4, null, { timeout: 15000 });
check('Asistente explica citas APA', (await text('#llamaLog')).includes('APA'));

// 11) Móvil
await page.setViewportSize({ width: 375, height: 800 });
await page.waitForTimeout(300);
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
check('Móvil (375 px): sin desbordamiento horizontal', overflow <= 1, 'overflow=' + overflow + 'px');
await page.setViewportSize({ width: 1366, height: 900 });

// 12) Service worker (solo con http/https)
const sw = await page.evaluate(async () => {
  if (!('serviceWorker' in navigator)) return 'sin-soporte';
  try { await Promise.race([navigator.serviceWorker.ready, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 15000))]); const keys = await caches.keys(); const c = await caches.open(keys[0]); return 'ok:' + keys[0] + ':' + (await c.keys()).length; }
  catch (e) { return 'error:' + e.message; }
});
check('Service Worker instalado y archivos en caché', sw.startsWith('ok:'), sw);

check('Sin recursos locales que fallen al cargar', failedLocal.length === 0, failedLocal.join(','));
const relevantErrors = consoleErrors.filter((e) => !/Failed to load resource|net::ERR|ERR_FAILED|ERR_BLOCKED/i.test(e));
check('Sin errores de consola (excluye recursos CDN bloqueados)', relevantErrors.length === 0, relevantErrors.slice(0, 3).join(' | '));
check('Sin excepciones JS durante toda la sesión', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\nRESUMEN: ${results.length - failed.length}/${results.length} correctas, ${failed.length} fallidas`);
fs.writeFileSync(process.env.E2E_OUT || path.join(os.tmpdir(), 'e2e-result.json'), JSON.stringify(results, null, 2));
process.exit(failed.length ? 1 : 0);
