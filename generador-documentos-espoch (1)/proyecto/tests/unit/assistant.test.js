const test = require('node:test'), assert = require('node:assert');
const { loadBrowserScripts } = require('./helpers');
const w = loadBrowserScripts(['sources', 'platform-kb', 'document-sheets', 'expert-knowledge'].map((n) => `src/data/assistant/${n}.js`)
  .concat(['src/modules/assistant/assistant.js', 'src/services/assistant-cloud-service.js', 'src/modules/assistant/assistant-brain.js']));
const A = w.EspochAssistant;
const QS = ['hola', 'Guía para redactar un memorando', 'cómo hago un acta', '¿Cómo cito en APA?', 'formato IEEE', 'ISO 690', '¿Cómo redacto un marco teórico?', '¿Qué es un memorando?', 'diferencia entre memorando y oficio', 'el memorando es para entidades externas', 'diferencia entre referencias y bibliografía', 'qué documentos puedes hacer', 'cómo parafraseo', 'ejemplo de acta', 'gracias'];

test('el asistente responde sin lanzar errores a consultas de todas las capas (sin internet)', async () => {
  for (const q of QS) { const r = await A.smart(q); assert.ok(r && typeof r.text === 'string' && r.text.length > 10, q); }
});
test('fuera de alcance → frase exacta', async () => {
  for (const q of ['Capital de Francia', 'ayúdame con mi tarea de física']) assert.equal((await A.smart(q)).text, A.OUT_OF_SCOPE);
});
