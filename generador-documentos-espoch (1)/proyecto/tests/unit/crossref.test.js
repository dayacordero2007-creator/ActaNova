const test = require('node:test'), assert = require('node:assert');
const { loadBrowserScripts } = require('./helpers');
const ITEM = { DOI: '10.1234/a', title: ['Optimización de redes de datos'], author: [{ family: 'Ramírez', given: 'Luis' }], published: { 'date-parts': [[2025]] } };
const OTHER = { DOI: '10.1234/b', title: ['Cooking with gas'], author: [{ family: 'Smith', given: 'John' }], published: { 'date-parts': [[1999]] } };
function svc(handler) {
  const calls = [];
  const fetch = async (url) => { calls.push(url); return handler(url); };
  const w = loadBrowserScripts(['src/services/crossref-service.js'], { fetch, EspochConfig: { crossref: { maxRetries: 1, timeoutMs: 500, minMatchScore: 40 } } });
  return { S: w.CrossrefService, calls };
}
const ok = (body) => ({ ok: true, status: 200, json: async () => body });
const st = (status) => ({ ok: false, status, json: async () => ({}) });

test('extractMetadata: DOI, año, título entre comillas tipográficas y autor', () => {
  const { S } = svc(() => ok({}));
  const m = S.extractMetadata('Ramírez, Luis. “Optimización de redes de datos”. Revista. 2025. doi:10.1109/abc.2025.1).');
  assert.equal(m.doi, '10.1109/abc.2025.1'); assert.equal(m.year, '2025');
  assert.equal(m.title, 'Optimización de redes de datos'); assert.match(m.firstAuthor, /^Ramírez/);
  assert.equal(S.extractMetadata('x 10.1016/S0140-6736(20)30183-5').doi, '10.1016/S0140-6736(20)30183-5');
});
test('verify por DOI → found con score', async () => {
  const { S, calls } = svc(() => ok({ message: ITEM }));
  const r = await S.verify('Ramírez, L. (2025). Optimización de redes de datos. 10.1234/a');
  assert.equal(r.status, 'found'); assert.equal(r.via, 'doi'); assert.ok(r.score >= 70); assert.match(calls[0], /\/works\/10\.1234%2Fa/);
});
test('verify por texto elige el mejor candidato de message.items (bug original)', async () => {
  const { S } = svc(() => ok({ message: { items: [OTHER, ITEM] } }));
  const r = await S.verify('Ramírez, Luis. Optimización de redes de datos. 2025.');
  assert.equal(r.status, 'found'); assert.equal(r.item.DOI, '10.1234/a');
});
test('búsqueda sin coincidencia suficiente → not_found', async () => {
  const { S } = svc(() => ok({ message: { items: [OTHER] } }));
  assert.equal((await S.verify('Autor Z. zzzz obra inexistente totalmente distinta. 1850.')).status, 'not_found');
});
test('DOI 404 → se intenta búsqueda por texto', async () => {
  const { S, calls } = svc((u) => (u.includes('/works/10.') ? st(404) : ok({ message: { items: [ITEM] } })));
  const r = await S.verify('Ramírez, Luis. Optimización de redes de datos. 2025. 10.9999/x');
  assert.equal(r.status, 'found'); assert.equal(calls.length, 2);
});
test('error de red / 500 → status error tras reintentos; 400 no se reintenta', async () => {
  let a = svc(() => { throw new Error('net'); });
  assert.equal((await a.S.verify('Autor, A. (2020). Titulo largo de prueba.')).status, 'error'); assert.equal(a.calls.length, 2);
  a = svc(() => st(400));
  assert.equal((await a.S.verify('Autor, A. (2020). Titulo largo de prueba.')).status, 'error'); assert.equal(a.calls.length, 1);
});
