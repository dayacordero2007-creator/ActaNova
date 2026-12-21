/* src/modules/assistant/assistant.js — Asistente virtual "Larita la Llamita" (núcleo + interfaz flotante, funciona sin internet).
 * Se inyecta solo (HTML + CSS). Responde con la base de conocimiento local de src/data/assistant/platform-kb.js.
 * Fuera de alcance → frase exacta definida abajo. Lo amplía src/modules/assistant/assistant-brain.js. */
(function (global) {
  'use strict';

  const OUT_OF_SCOPE = 'Lo siento, únicamente puedo ayudarte con consultas relacionadas con documentación institucional y el uso de esta plataforma.';
  const NAME = 'Larita la Llamita';
  const GREETING = '¡Hola! 👋 Soy Larita la Llamita 🦙. ¿Qué deseas realizar hoy?';
  const { KB, GUIDES, DOCS } = global.EspochData.assistant.platform;

  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9+\s]/g, ' ').replace(/\s+/g, ' ').trim();

  const INTENT = /(redact|escrib|hac[eo]|hag[oa]|haci|elabor|crear|creo|genera|armar|prepar|guia|paso a paso|empez|comenz|ayud|orient|pasos|estructura|partes|como se )/;
  const STARTERS = ['Guía para redactar un memorando', '¿Cómo redacto un marco teórico?', '¿Cómo cito en APA?', '¿Cómo exporto a Word?'];
  const hasWord = (q, kw) => (kw.length <= 5 ? q.includes(' ' + kw + ' ') : q.includes(' ' + kw));

  const GENERIC = new Set(['documento', 'documentos']);
  const SCOPE_WORDS = ['documento', 'documentos', 'tesis', 'ensayo', 'informe', 'academic', 'universidad', 'espoch', 'trabajo de', 'investigacion', 'proyecto', 'bibliograf', 'plantilla', 'formato', 'redactar', 'redaccion', 'institucional', 'facultad', 'carrera', 'plataforma', 'pagina', 'sistema', 'formulario', 'texto del', 'seccion', 'apartado', 'campo', 'acta', 'memorando', 'certificado', 'solicitud', 'convocatoria', 'oficio', 'resumen', 'abstract', 'referencia', 'norma apa', 'ieee', 'vancouver', 'chicago'];
  const SCOPE_HELP = 'Con gusto te oriento. Cuéntame con qué parte necesitas ayuda, por ejemplo: marco teórico, introducción, objetivos, metodología, resultados, conclusiones, resumen o referencias; o el tipo de documento: acta, memorando, informe, solicitud, certificado o convocatoria. También puedo explicarte cómo usar cada módulo de la plataforma.';

  function reply(question) {
    const q = ' ' + norm(question) + ' ';
    if (!q.trim()) return { text: OUT_OF_SCOPE, next: STARTERS, kind: 'refuse' };
    const greet = /^ (hola|buenas|buenos dias|buenas tardes|buenas noches|hey|saludos)\b/.test(q);
    if (greet && !q.replace(/^ (hola|buenas|buenos dias|buenas tardes|buenas noches|hey|saludos)\b/, '').trim()) return { text: GREETING, next: STARTERS, kind: 'chat' };
    if (/^ (gracias|muchas gracias|ok gracias|te agradezco)\b/.test(q)) return { text: '¡Con gusto! 😊 Si necesitas algo más sobre tus documentos o la plataforma, aquí estoy.', next: STARTERS, kind: 'chat' };
    if (/^ (como estas|que tal|como te va|como andas)\b/.test(q)) return { text: '¡Muy bien, gracias por preguntar! 😊 ¿En qué puedo ayudarte hoy con tus documentos?', next: STARTERS, kind: 'chat' };
    if (/^ (adios|chao|hasta luego|nos vemos|hasta pronto)\b/.test(q)) return { text: '¡Hasta pronto! Aquí estaré cuando necesites ayuda con tus documentos.', next: [], kind: 'chat' };

    // Guía: nombre de documento + intención de redactar/hacer/ayuda
    if (INTENT.test(q)) {
      const hit = DOCS.find(([, kws]) => kws.some(kw => hasWord(q, kw)));
      if (hit) return { text: GUIDES[hit[0]].a, next: GUIDES[hit[0]].n, kind: 'guide' };
    }

    let best = null, bestScore = 0;
    KB.forEach(e => {
      let s = 0;
      e.k.forEach(kw => {
        // Palabras cortas (<=5 letras): palabra completa, para que "ayuda" no calce con "ayúdame" ni "apa" con "apagar"
        if (hasWord(q, kw)) s += GENERIC.has(kw) ? 0.5 : (kw.length > 12 ? 4 : kw.length > 6 ? 2 : 1);
      });
      if (s > 0) s += (e.b || 0);
      if (s > bestScore) { bestScore = s; best = e; }
    });
    if (best) return { text: best.a, next: best.n || STARTERS, kind: 'kb' };
    if (SCOPE_WORDS.some(w => q.includes(' ' + w))) return { text: SCOPE_HELP, next: STARTERS, kind: 'help' };
    return { text: OUT_OF_SCOPE, next: STARTERS, kind: 'refuse' };
  }
  const answer = (question) => reply(question).text;

  /* ---------- UI (solo en navegador) ---------- */
  const CSS = `
  #llamaRoot{position:fixed;right:16px;bottom:16px;z-index:45;font-family:Inter,system-ui,sans-serif}
  #llamaFab{width:72px;height:84px;border:0;background:transparent;cursor:pointer;padding:0;filter:drop-shadow(0 6px 10px rgba(15,23,42,.25));animation:llamaFloat 3.2s ease-in-out infinite}
  #llamaFab:focus-visible{outline:3px solid #b91c1c;outline-offset:3px;border-radius:16px}
  #llamaFab svg{width:100%;height:100%;overflow:visible}
  .llama-ear{transform-box:fill-box;transform-origin:50% 100%;animation:llamaEar 4s ease-in-out infinite}
  .llama-ear.r{animation-delay:.4s}
  .llama-eyes{transform-box:fill-box;transform-origin:50% 50%;animation:llamaBlink 5s infinite}
  .llama-mouth{display:none}
  #llamaRoot[data-mood=happy] .m-happy,#llamaRoot[data-mood=think] .m-think,#llamaRoot[data-mood=talk] .m-talk,#llamaRoot[data-mood=sorry] .m-sorry{display:block}
  #llamaRoot[data-mood=talk] .m-talk{animation:llamaTalk .35s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}
  #llamaRoot[data-mood=sorry] .llama-ear{transform:rotate(18deg);animation:none}
  @keyframes llamaFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  @keyframes llamaEar{0%,90%,100%{transform:rotate(0)}95%{transform:rotate(-8deg)}}
  @keyframes llamaBlink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
  @keyframes llamaTalk{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.55)}}
  #llamaPanel{position:absolute;right:0;bottom:92px;width:min(360px,calc(100vw - 32px));max-height:min(520px,70vh);display:none;flex-direction:column;background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-radius:18px;box-shadow:0 20px 50px -12px rgba(15,23,42,.35);overflow:hidden}
  #llamaRoot.open #llamaPanel{display:flex}
  .llama-head{background:#7f1d1d;color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:14px}
  .llama-head button{background:transparent;border:0;color:#fff;font-size:20px;cursor:pointer;line-height:1;padding:2px 8px;border-radius:8px}
  .llama-head button:focus-visible{outline:2px solid #fde047}
  #llamaLog{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:#f8fafc}
  .llama-msg{max-width:88%;padding:8px 11px;border-radius:12px;font-size:13px;line-height:1.45;white-space:pre-wrap}
  .llama-msg.bot{background:#fff;border:1px solid #e2e8f0;align-self:flex-start}
  .llama-msg.user{background:#7f1d1d;color:#fff;align-self:flex-end}
  #llamaChips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px 0;background:#f8fafc}
  #llamaChips button{font-size:11px;border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;padding:4px 9px;cursor:pointer}
  #llamaChips button:hover{background:#fef2f2;border-color:#b91c1c}
  #llamaForm{display:flex;gap:6px;padding:10px 12px;border-top:1px solid #e2e8f0;background:#fff}
  #llamaInput{flex:1;border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;font-size:13px;background:#fff;color:#0f172a}
  #llamaForm button{background:#7f1d1d;color:#fff;border:0;border-radius:10px;padding:0 14px;font-weight:700;font-size:13px;cursor:pointer}
  #llamaForm button:focus-visible,#llamaInput:focus-visible{outline:2px solid #b91c1c;outline-offset:1px}
  body.dark-mode #llamaPanel,body.dark-mode #llamaForm,body.dark-mode .llama-msg.bot,body.dark-mode #llamaChips button{background:#111c33!important;color:#e2e8f0!important;border-color:#243352!important}
  body.dark-mode #llamaLog,body.dark-mode #llamaChips{background:#0b1120!important}
  body.dark-mode #llamaInput{background:#0b1120!important;color:#e2e8f0!important;border-color:#243352!important}
  @media(max-width:480px){#llamaFab{width:60px;height:70px}#llamaPanel{bottom:80px}}
  @keyframes llamaPop{0%{opacity:0;transform:translateY(8px) scale(.97)}100%{opacity:1;transform:none}}
  .llama-msg{animation:llamaPop .32s ease-out both}
  .llama-msg.bot{box-shadow:0 2px 10px rgba(127,29,29,.10);border-left:3px solid #fca5a5}
  #llamaChips button{transition:transform .15s,box-shadow .15s,background .15s;animation:llamaPop .35s ease-out both}
  #llamaChips button:hover{transform:translateY(-2px);box-shadow:0 4px 10px rgba(127,29,29,.18)}
  #llamaFab:hover{transform:scale(1.07) rotate(-3deg)}
  @media(prefers-reduced-motion:reduce){.llama-msg,#llamaChips button{animation:none!important}#llamaFab,.llama-ear,.llama-eyes,.m-talk{animation:none!important}}
  @media print{#llamaRoot{display:none!important}}`;

  const LLAMA_SVG = `
  <svg viewBox="0 0 100 118" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Larita la Llamita">
    <path d="M34 118 C34 92 38 70 44 50 L64 50 C70 72 74 96 74 118 Z" fill="#f1e2cc"/>
    <path d="M34 118 C34 98 36 84 40 72 C46 90 48 104 48 118 Z" fill="#e3cdb0" opacity=".7"/>
    <path d="M36 92 Q54 100 72 92 L73 104 Q54 112 35 104 Z" fill="#7f1d1d"/>
    <rect x="49" y="95" width="9" height="11" rx="1.5" fill="#fff"/><path d="M51 99h5M51 102h5" stroke="#7f1d1d" stroke-width="1" stroke-linecap="round"/>
    <g class="llama-ear l"><ellipse cx="42" cy="17" rx="5" ry="15" fill="#f1e2cc" transform="rotate(-14 42 17)"/><ellipse cx="42" cy="18" rx="2.4" ry="10" fill="#e8b9a6" transform="rotate(-14 42 18)"/></g>
    <g class="llama-ear r"><ellipse cx="62" cy="17" rx="5" ry="15" fill="#f1e2cc" transform="rotate(14 62 17)"/><ellipse cx="62" cy="18" rx="2.4" ry="10" fill="#e8b9a6" transform="rotate(14 62 18)"/></g>
    <ellipse cx="52" cy="34" rx="21" ry="19" fill="#f6ead7"/>
    <circle cx="44" cy="22" r="6" fill="#f6ead7"/><circle cx="53" cy="19" r="7" fill="#f6ead7"/><circle cx="61" cy="23" r="6" fill="#f6ead7"/>
    <ellipse cx="53" cy="48" rx="15" ry="12" fill="#f1e2cc"/>
    <ellipse cx="53" cy="44" rx="6.5" ry="4.2" fill="#d9a89a"/>
    <circle cx="47.6" cy="43.6" r="1" fill="#7f1d1d"/><circle cx="58.4" cy="43.6" r="1" fill="#7f1d1d"/>
    <g class="llama-eyes"><circle cx="43" cy="33" r="3.6" fill="#1e293b"/><circle cx="61" cy="33" r="3.6" fill="#1e293b"/><circle cx="44.2" cy="31.8" r="1.1" fill="#fff"/><circle cx="62.2" cy="31.8" r="1.1" fill="#fff"/></g>
    <circle cx="37" cy="40" r="3" fill="#f0a8a0" opacity=".55"/><circle cx="67" cy="40" r="3" fill="#f0a8a0" opacity=".55"/>
    <path class="llama-mouth m-happy" d="M47 51 Q53 56 59 51" stroke="#7f1d1d" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <ellipse class="llama-mouth m-talk" cx="53" cy="52" rx="3.6" ry="3.2" fill="#7f1d1d"/>
    <path class="llama-mouth m-think" d="M49 52 H57" stroke="#7f1d1d" stroke-width="1.8" stroke-linecap="round"/>
    <path class="llama-mouth m-sorry" d="M48 54 Q53 49 58 54" stroke="#7f1d1d" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  </svg>`;

  function mount() {
    if (document.getElementById('llamaRoot')) return;
    const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
    const root = document.createElement('div');
    root.id = 'llamaRoot'; root.className = 'no-print'; root.dataset.mood = 'happy';
    root.innerHTML = `
      <div id="llamaPanel" role="dialog" aria-label="Larita la Llamita, asistente virtual ESPOCH" aria-modal="false">
        <div class="llama-head"><span>🦙 Larita la Llamita <small id="llamaNet" style="font-weight:400;opacity:.85"></small></span><button type="button" id="llamaClose" aria-label="Cerrar asistente">×</button></div>
        <div id="llamaLog" role="log" aria-live="polite" aria-relevant="additions"></div>
        <div id="llamaChips"></div>
        <form id="llamaForm" autocomplete="off">
          <label for="llamaInput" class="sr-only">Escribe tu consulta</label>
          <input id="llamaInput" type="text" maxlength="300" placeholder="Pregúntame lo que quieras sobre documentos…">
          <button type="submit">Enviar</button>
        </form>
      </div>
      <button type="button" id="llamaFab" aria-label="Abrir a Larita la Llamita, asistente virtual" aria-expanded="false" aria-controls="llamaPanel">${LLAMA_SVG}</button>`;
    document.body.appendChild(root);

    const log = root.querySelector('#llamaLog'), input = root.querySelector('#llamaInput'), fab = root.querySelector('#llamaFab');
    const setMood = (m) => { root.dataset.mood = m; };
    const add = (text, who, src) => {
      const d = document.createElement('div'); d.className = 'llama-msg ' + who; d.textContent = text;
      if (src && src.length) { const f = document.createElement('div'); f.style.cssText = 'margin-top:6px;font-size:11px;opacity:.85'; f.append('Fuentes: ');
        src.forEach((x, i) => { const a = document.createElement('a'); a.href = x.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = x.name; a.style.textDecoration = 'underline'; if (i) f.append(' · '); f.append(a); }); d.appendChild(f); }
      log.appendChild(d); log.scrollTop = log.scrollHeight;
    };
    const open = (v) => {
      root.classList.toggle('open', v); fab.setAttribute('aria-expanded', String(v));
      if (v) { if (!log.children.length) add(GREETING, 'bot'); input.focus(); } else fab.focus();
    };
    fab.addEventListener('click', () => open(!root.classList.contains('open')));
    root.querySelector('#llamaClose').addEventListener('click', () => open(false));
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('open')) open(false); });

    const chipBox = root.querySelector('#llamaChips');
    function setChips(list) {
      chipBox.textContent = '';
      (list || []).slice(0, 4).forEach(c => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = c;
        b.addEventListener('click', () => ask(c)); chipBox.appendChild(b);
      });
    }
    setChips([]);
    const OPENERS = ['¡Claro! ', '¡Con gusto! ', '¡Buena pregunta! ', 'Te cuento: '];
    let rot = 0;

    async function ask(q) {
      add(q, 'user'); setMood('think'); setChips([]);
      const r = await (api.smart ? api.smart(q) : Promise.resolve(reply(q)));
      const pre = (r.kind === 'kb' || r.kind === 'guide') ? OPENERS[rot++ % OPENERS.length] : '';
      setMood('talk'); add(pre + r.text, 'bot', r.sources); setChips(r.next);
      setTimeout(() => setMood(r.kind === 'refuse' ? 'sorry' : 'happy'), Math.min(2500, 400 + r.text.length * 8));
    }
    const net = root.querySelector('#llamaNet');
    const upd = () => { net.textContent = navigator.onLine ? '' : '· sin internet'; };
    addEventListener('online', upd); addEventListener('offline', upd); upd();
    root.querySelector('#llamaForm').addEventListener('submit', (e) => {
      e.preventDefault(); const q = input.value.trim(); if (!q) return; input.value = ''; ask(q);
    });
  }

  const api = { NAME, answer, reply, OUT_OF_SCOPE, GREETING, mount };
  global.EspochAssistant = api;
  if (typeof module !== 'undefined') module.exports = api;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  }
})(typeof window !== 'undefined' ? window : globalThis);
