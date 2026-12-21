const test = require('node:test'), assert = require('node:assert');
const { loadBrowserScripts } = require('./helpers');
const w = loadBrowserScripts(['iso690', 'apa', 'ieee', 'vancouver', 'chicago'].map((n) => `src/data/citations/${n}.js`)
  .concat(['src/services/citation-service.js', 'src/modules/citation-validator.js']));
const CS = w.CitationService, CV = w.CitationValidator;
const RESOURCES = ['libros_impresos', 'revista', 'libros_electronicos', 'capitulos_libros', 'diccionarios_enciclopedias', 'articulos_journals', 'articulos_prensa', 'revistas_divulgacion', 'paginas_web', 'articulos_blogs', 'material_audiovisual', 'documentos_legales', 'informes_literatura_gris', 'trabajos_academicos'];

test('las 5 normas existen y cubren los 14 tipos de recurso', () => {
  assert.deepEqual(CS.NORMAS, ['iso690', 'apa', 'ieee', 'vancouver', 'chicago']);
  for (const n of CS.NORMAS) for (const r of RESOURCES) {
    const rule = CS.getRule(n, r);
    assert.ok(rule && rule.template && rule.example, `${n}/${r}`);
  }
});
test('el ejemplo de APA para artículos se valida sin errores', () => {
  const r = CV.validate(CS.getRule('apa', 'articulos_journals').example, 'apa', 'articulos_journals');
  assert.equal(r.errorCount, 0);
});
test('APA: año sin paréntesis es error; autoFix lo corrige', () => {
  assert.equal(CV.validate('Perez, J. 2020. Libro.', 'apa', 'libros_impresos').status, 'errors');
  assert.equal(CV.autoFix('Perez, J. 2020. Libro', 'apa'), 'Perez, J. (2020). Libro.');
});
test('ISO 690: apellido en título es error; autoFix pone MAYÚSCULAS', () => {
  assert.equal(CV.validate('Garcia, Gabriel. Cien años. 2007.', 'iso690', 'libros_impresos').status, 'errors');
  assert.ok(CV.autoFix('Garcia Marquez, Gabriel. Cien años. 2007', 'iso690').startsWith('GARCIA MARQUEZ,'));
});
test('texto vacío → estado empty; recursos digitales piden URL/DOI', () => {
  assert.equal(CV.validate('  ', 'apa', 'revista').status, 'empty');
  const r = CV.validate('Perez, J. (2020). Web.', 'apa', 'paginas_web');
  assert.ok(r.diagnostics.some((d) => d.type === 'warning' && d.text.includes('Enlace')));
});
