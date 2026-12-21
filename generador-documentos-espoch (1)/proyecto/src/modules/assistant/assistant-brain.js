/* src/modules/assistant/assistant-brain.js — Cerebro ampliado de Larita la Llamita (LÓGICA)
 * Capas: 1) conocimiento local curado (funciona sin internet) 2) correcciones amables
 * 3) consulta en vivo a Wikipedia (solo con internet) 4) fuera de alcance → frase exacta.
 * Opcional: con endpoint configurado (src/config/assistant-config.js) responde primero con IA en la nube.
 * Datos: src/data/assistant/*   ·   Red: src/services/wikipedia-service.js y assistant-cloud-service.js */
(function (global) {
  'use strict';
  const A = global.EspochAssistant; if (!A) return;
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9+\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const { D, EX, DIFF, FACETS, FIX, R, WIDE } = global.EspochData.assistant.documentSheets;
  const EXPERT = global.EspochData.assistant.expert;
  const APAS = global.EspochData.assistant.sources.APAS;

  let last = { key: null };
  const QTXT = { c: (n) => `¿Qué es un ${n}?`, u: (n) => `¿Para qué sirve un ${n}?`, i: (n) => `¿Por qué es importante un ${n}?`, e: (n) => `¿Cuál es la estructura de un ${n}?`, x: (n) => `Muéstrame un ejemplo de ${n}` };
  const NAME = { articulo: 'artículo científico', monografia: 'monografía' };
  const nm = (k) => NAME[k] || k;

  const HOW = /(redact|escrib|empiez|comienz|inici|elabor|arm|hago|hacer|como se hace|empezar|plantear|iniciar|parafras|citar)/;
  const inScope = (q) => WIDE.some(w => (w.length <= 4 ? q.includes(' ' + w + ' ') : q.includes(' ' + w)));

  function related(key, done) {
    const o = [];
    ['c', 'u', 'i', 'e', 'x'].forEach(f => { if (!done.includes(f)) o.push(QTXT[f](nm(key))); });
    const others = Object.keys(D).filter(k => k !== key);
    o.push(`¿Qué es un ${nm(others[(key.length * 7) % others.length])}?`);
    return o.slice(0, 4);
  }

  async function smart(question) {
    const c = global.AssistantCloudService ? await global.AssistantCloudService.ask(question) : null;   // con endpoint: IA libre
    if (c) return { ...c, next: [], sources: [] };
    return local(question);                                                                                // sin endpoint, sin internet o si falla: conocimiento local
  }
  async function local(question) {
    const q = ' ' + norm(question) + ' ';
    const base = A.reply(question);
    for (const [re, txt, key] of FIX) if (re.test(q)) return { text: '⚠️ ' + txt, next: key ? related(key, []) : [], sources: [], kind: 'fix' };

    const keysFound = Object.keys(D).filter(k => D[k].w.some(w => q.includes(' ' + w + ' ')));
    if (/(diferencia|distingue|distinguir|versus| vs | o )/.test(q) && keysFound.length >= 2) {
      const pair = [keysFound[0], keysFound[1]].sort().join('|'), dd = DIFF[pair];
      if (dd) { last.key = keysFound[0]; return { text: 'Diferencia entre ' + nm(keysFound[0]) + ' y ' + nm(keysFound[1]) + ': ' + dd, next: [QTXT.c(nm(keysFound[0])), QTXT.c(nm(keysFound[1]))], sources: D[keysFound[0]].s, kind: 'kb' }; }
    }
    if (/(referencias).*(bibliografia)|(bibliografia).*(referencias)/.test(q) && /(diferencia|distingue| y | vs )/.test(q))
      return { text: 'Las referencias incluyen únicamente las obras citadas en el texto; la bibliografía incluye además las obras consultadas aunque no se citen. En APA se pide "Referencias".', next: ['¿Cómo citar en APA?'], sources: [APAS], kind: 'kb' };
    if (/(tipos de documentos|que documentos|documentos (hay|puedo|existen)|que puedo (hacer|generar|redactar))/.test(q))
      return { text: 'Puedo explicarte estos documentos: memorando, acta, informe, oficio, resumen, ensayo, tesis, solicitud, certificado, convocatoria, circular, carta, monografía y artículo científico. En la plataforma puedes generar actas, memorandos, resúmenes, tesis y ensayos. ¿Cuál te interesa?', next: ['¿Qué es un memorando?', '¿Qué es un acta?', '¿Qué es un informe?', '¿Qué es una tesis?'], sources: [], kind: 'kb' };
    const ex = EXPERT.find(e => e[1].test(q));
    if (ex) { return { text: ex[2], next: ex[3], sources: ex[4], kind: 'kb' }; }
    // Guía de redacción de una sección (introducción, conclusión, título…)
    const rg = R.find(([, re]) => re.test(q));
    if (!rg && keysFound[0]) last.key = keysFound[0];
    if (rg && (HOW.test(q) || /que (es|debe llevar|lleva)|estructura|partes/.test(q))) {
      const others = R.filter(x => x !== rg).map(x => '¿' + x[2] + '?').slice(0, 3);
      return { text: rg[2] + ':\n\n' + rg[3], next: others, sources: rg[4], kind: 'kb' };
    }
    // Ficha por documento + faceta (concepto / uso / importancia / estructura)
    let key = keysFound[0];
    const facets = FACETS.filter(([, re]) => re.test(q)).map(f => f[0]);
    if (!key && facets.length && last.key && !rg) key = last.key;                 // «¿y su estructura?» → sigue el tema anterior
    if (!key && !rg && facets.length && /^ (cual es |que es |para que sirve |dime |explicame )?(la |el |su |sus |los |las )?(estructura|concepto|importancia|uso|usos|partes|ejemplo|utilidad|definicion)( de(l)? (documento|texto|escrito))? $/.test(q))
      return { text: '¿De qué documento quieres saber? Por ejemplo: memorando, acta, informe, oficio, resumen, ensayo o tesis.', next: ['¿Qué es un memorando?', '¿Qué es un acta?', '¿Qué es un resumen?', '¿Qué es una tesis?'], sources: [], kind: 'kb' };
    const sideTopic = /( coma | tilde| puntuacion| ortograf| gramatic| sangria| interlineado| margen)/.test(q);
    if (key && !sideTopic && (facets.length || base.kind !== 'guide')) {
      const d = D[key], fs = facets.length ? facets : ['c', 'u'];
      const label = { c: 'Concepto', u: 'Para qué sirve', i: 'Importancia', e: 'Estructura', x: 'Ejemplo' };
      const val = (f) => f === 'x' ? (EX[key] ? 'Ejemplo de ' + nm(key) + ':\n\n' + EX[key] : 'Aún no tengo un ejemplo breve de ' + nm(key) + '. Te sirve la estructura: ' + d.e) : d[f];
      const text = fs.map(f => (fs.length > 1 && f !== 'x' ? label[f] + ': ' : '') + val(f)).join('\n\n');
      last.key = key;
      return { text, next: related(key, fs), sources: d.s, kind: 'kb' };
    }
    if (base.kind === 'guide' && key) return { ...base, sources: D[key].s, next: related(key, ['e']) };
    if (base.kind === 'chat' || (!sideTopic && (base.kind === 'kb' || base.kind === 'guide'))) {
      return { ...base, next: base.kind === 'chat' ? [] : base.next };
    }
    // Pregunta de información dentro del tema, sin ficha local → fuentes confiables en línea
    if (inScope(q) || base.kind === 'help') {
      const term = norm(question).replace(/\b(que|es|son|para|sirve|el|la|los|las|un|una|de|del|me|como|se|cual|cuales|explicame|dime|importancia|concepto|estructura)\b/g, ' ').replace(/\s+/g, ' ').trim();
      const w = term ? await global.WikipediaService.lookup(term) : null;
      if (w) return { text: `Según Wikipedia (${w.title}): ${w.text}\n\nTe recomiendo contrastarlo con fuentes oficiales o académicas.`, next: [], sources: [{ name: 'Wikipedia: ' + w.title, url: w.url }], kind: 'kb' };
      if (!global.navigator.onLine) return { text: 'Estoy sin internet y no tengo ese tema en mi memoria local 📴. Puedo ayudarte con memorandos, actas, informes, oficios, resúmenes, ensayos, tesis, citas y el uso de la plataforma. Prueba de nuevo cuando vuelvas a conectarte.', next: [], sources: [], kind: 'help' };
      return { text: base.kind === 'help' ? base.text : 'No encontré información confiable sobre eso. Intenta reformular indicando el tipo de documento o el tema (por ejemplo: concepto, estructura o uso de un memorando).', next: [], sources: [], kind: 'help' };
    }
    return { text: A.OUT_OF_SCOPE, next: [], sources: [], kind: 'refuse' };
  }
  A.smart = smart;
  A.smart = smart;
})(window);
