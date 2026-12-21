const test = require('node:test'), assert = require('node:assert');
const path = require('node:path');
const url = 'file://' + path.resolve(__dirname, '../../backend/worker.js');
const env = { ANTHROPIC_API_KEY: 'sk-test', ALLOWED_ORIGIN: 'https://a.github.io, http://localhost:8000' };
const req = (o = {}) => new Request('https://w.dev/', { method: 'POST', headers: { Origin: 'https://a.github.io', 'content-type': 'application/json' }, body: JSON.stringify({ message: 'hola' }), ...o });
async function load() { return import(url); }

test('rechaza origen no permitido y entorno sin ALLOWED_ORIGIN / sin clave', async () => {
  const { default: w } = await load();
  assert.equal((await w.fetch(req({ headers: { Origin: 'https://evil.com' } }), env)).status, 403);
  assert.equal((await w.fetch(req(), { ANTHROPIC_API_KEY: 'k' })).status, 500);
  assert.equal((await w.fetch(req(), { ALLOWED_ORIGIN: '*' })).status, 500);
});
test('preflight OPTIONS y método no permitido', async () => {
  const { default: w } = await load();
  const o = await w.fetch(new Request('https://w.dev/', { method: 'OPTIONS', headers: { Origin: 'http://localhost:8000' } }), env);
  assert.equal(o.status, 204); assert.equal(o.headers.get('Access-Control-Allow-Origin'), 'http://localhost:8000');
  assert.equal((await w.fetch(new Request('https://w.dev/', { method: 'GET', headers: { Origin: 'https://a.github.io' } }), env)).status, 405);
});
test('valida el cuerpo (JSON, message, tamaño)', async () => {
  const { default: w } = await load();
  assert.equal((await w.fetch(req({ body: '{no' }), env)).status, 400);
  assert.equal((await w.fetch(req({ body: '{}' }), env)).status, 400);
  assert.equal((await w.fetch(req({ body: JSON.stringify({ message: 'x'.repeat(20000) }) }), env)).status, 413);
});
test('reenvía a Anthropic con la clave solo en el encabezado y devuelve {reply}', async () => {
  const { default: w } = await load();
  let sent;
  global.fetch = async (u, o) => { sent = { u, o }; return new Response(JSON.stringify({ content: [{ text: 'Hola ' }, { text: 'mundo' }] }), { status: 200 }); };
  const r = await w.fetch(req({ body: JSON.stringify({ message: 'hola', history: [{ role: 'assistant', content: 'x' }, { role: 'user', content: 'a' }, { role: 'system', content: 'malo' }] }) }), env);
  assert.equal(r.status, 200); assert.deepEqual(await r.json(), { reply: 'Hola mundo' });
  assert.equal(sent.o.headers['x-api-key'], 'sk-test'); assert.ok(!sent.o.body.includes('sk-test'));
  const msgs = JSON.parse(sent.o.body).messages;
  assert.equal(msgs[0].role, 'user'); assert.ok(!msgs.some((m) => m.role === 'system'));
});
test('fallo de la API → 502 sin filtrar detalles', async () => {
  const { default: w } = await load();
  global.fetch = async () => new Response('secret detail', { status: 401 });
  const r = await w.fetch(req(), env); assert.equal(r.status, 502); assert.ok(!(await r.text()).includes('secret'));
});
