/* src/modules/reference-verifier.js — INTERFAZ del "Verificador Académico CrossRef".
 * Solo orquesta la pantalla (botón, progreso, tarjetas). La consulta a Crossref y el cálculo de coincidencia
 * están en src/services/crossref-service.js. */
(function (global) {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const App = () => global.App;
  const esc = (s) => App().escapeHtml(s);
  const cfgConcurrency = () => (global.EspochConfig && global.EspochConfig.crossref && global.EspochConfig.crossref.concurrency) || 3;

  /** Ejecuta fn sobre cada elemento con un máximo de `limit` tareas simultáneas (respeta el límite de tasa de la API). */
  async function mapLimit(list, limit, fn) {
    const out = new Array(list.length);
    let next = 0;
    const worker = async () => { while (next < list.length) { const i = next++; out[i] = await fn(list[i], i); } };
    await Promise.all(Array.from({ length: Math.min(limit, list.length) }, worker));
    return out;
  }

  function renderCard(index, refText, r) {
    const n = index + 1;
    if (r.status === 'error') {
      return `<div class="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5 animate-fade-in"><div class="flex items-center gap-1.5"><span class="w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-[10px] font-black flex items-center justify-center tabular-nums">${n}</span><span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Error de conexión</span></div><p class="text-[10px] text-slate-500 italic">${esc(refText.substring(0, 100))}...</p></div>`;
    }
    if (r.status === 'not_found') {
      return `<div class="bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-1.5 animate-fade-in"><div class="flex items-center justify-between gap-2"><div class="flex items-center gap-1.5"><span class="w-6 h-6 rounded-full bg-amber-200 text-amber-800 text-[10px] font-black flex items-center justify-center tabular-nums">${n}</span><span class="text-[10px] font-bold text-amber-800 uppercase tracking-wider">Sin coincidencia</span></div><span class="text-[9px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">${Number(r.score) || 0}%</span></div><p class="text-[10px] text-slate-600 italic leading-relaxed">${esc(refText.substring(0, 140))}${refText.length > 140 ? '...' : ''}</p><p class="text-[10px] text-amber-700"><i class="fa-solid fa-triangle-exclamation mr-1" aria-hidden="true"></i>No se encontró en CrossRef.</p></div>`;
    }
    const item = r.item, score = r.score;
    const title = (item.title && item.title[0]) || 'Sin título';
    const authors = (item.author || []).slice(0, 3).map((a) => `${a.family || ''} ${a.given || ''}`.trim()).filter(Boolean).join(', ') || 'Autor no especificado';
    const journal = (item['container-title'] && item['container-title'][0]) || item.type || '—';
    const dp = item.published && item.published['date-parts'];
    const year = (dp && dp[0] && dp[0][0]) || '—';
    const doi = item.DOI ? 'https://doi.org/' + encodeURI(item.DOI) : null;

    let scoreColor = 'bg-red-100 text-red-800 border-red-300', scoreIcon = 'fa-circle-exclamation';
    if (score >= 70) { scoreColor = 'bg-emerald-100 text-emerald-800 border-emerald-300'; scoreIcon = 'fa-circle-check'; }
    else if (score >= 40) { scoreColor = 'bg-amber-100 text-amber-800 border-amber-300'; scoreIcon = 'fa-circle-half-stroke'; }

    return `<div class="bg-white border border-emerald-200 rounded-lg p-3 space-y-2 animate-fade-in shadow-soft hover:shadow-card transition-shadow"><div class="flex items-center justify-between gap-2"><div class="flex items-center gap-1.5"><span class="w-6 h-6 rounded-full bg-emerald-200 text-emerald-800 text-[10px] font-black flex items-center justify-center tabular-nums">${n}</span><span class="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Verificada en CrossRef</span></div><span class="text-[9px] font-bold ${scoreColor} border px-1.5 py-0.5 rounded-full"><i class="fa-solid ${scoreIcon} text-[8px]" aria-hidden="true"></i> ${Number(score)}% match</span></div><div class="space-y-1 text-[11px]"><p class="font-bold text-slate-900 leading-snug"><i class="fa-solid fa-book-open text-emerald-700 mr-1" aria-hidden="true"></i>${esc(title.length > 120 ? title.substring(0, 120) + '...' : title)}</p><p class="text-slate-600"><i class="fa-solid fa-user-pen text-slate-400 mr-1" aria-hidden="true"></i>${esc(authors)}</p><p class="text-slate-600"><i class="fa-solid fa-bookmark text-slate-400 mr-1" aria-hidden="true"></i>${esc(journal)} • ${esc(year)}</p></div>${doi ? `<a href="${esc(doi)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 hover:text-blue-900 underline transition"><i class="fa-solid fa-link" aria-hidden="true"></i> Abrir DOI ↗</a>` : ''}</div>`;
  }

  async function verify() {
    const statusDiv = $('verificationStatus'), statsDiv = $('crossrefStats');
    const btn = $('btnVerifyRefs'), btnText = $('verifyBtnText'), btnIcon = $('verifyIcon');
    const refsText = $('referenciasText').value.trim();

    if (!refsText) {
      App().toast('Ingrese al menos una referencia bibliográfica.', 'warning');
      statusDiv.classList.remove('hidden');
      statusDiv.innerHTML = '<div class="bg-amber-50 border border-amber-200 rounded-lg p-3 text-[11px] text-amber-800 flex items-start gap-2"><i class="fa-solid fa-triangle-exclamation mt-0.5" aria-hidden="true"></i><span>El campo de referencias está vacío.</span></div>';
      return;
    }
    const lines = refsText.split('\n').map((l) => l.trim()).filter((l) => l.length > 10);
    if (lines.length === 0) { App().toast('Las referencias son demasiado cortas.', 'warning'); return; }

    btn.disabled = true;
    btnText.textContent = `Verificando ${lines.length}...`;
    btnIcon.className = 'fa-solid fa-spinner fa-spin';
    statusDiv.classList.remove('hidden');
    statsDiv.classList.add('hidden');
    statusDiv.innerHTML = `<div class="bg-white border border-slate-200 rounded-lg p-3 space-y-2 shadow-soft"><div class="flex items-center gap-2 text-[11px] text-slate-600"><i class="fa-solid fa-spinner fa-spin text-red-700" aria-hidden="true"></i><span>Consultando CrossRef (<span id="crossrefProgress">0</span>/${lines.length})...</span></div><div class="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden"><div id="crossrefProgressBar" class="bg-gradient-to-r from-red-700 to-red-500 h-full transition-all duration-300 rounded-full"></div></div></div>`;

    let completed = 0;
    const progressBar = $('crossrefProgressBar'), progressText = $('crossrefProgress');
    const results = await mapLimit(lines, cfgConcurrency(), async (refText) => {
      let r;
      try { r = await global.CrossrefService.verify(refText); }
      catch (e) { r = { status: 'error', error: e }; }      // nunca debe romper el lote completo
      completed++;
      if (progressBar) progressBar.style.width = `${(completed / lines.length) * 100}%`;
      if (progressText) progressText.textContent = completed;
      return r;
    });

    const found = results.filter((r) => r.status === 'found').length;
    const errors = results.filter((r) => r.status === 'error').length;
    $('statTotal').textContent = results.length;
    $('statFound').textContent = found;
    $('statNotFound').textContent = results.length - found;
    statsDiv.classList.remove('hidden');

    const html = results.map((r, i) => renderCard(i, lines[i], r)).join('');
    const rate = Math.round((found / results.length) * 100);
    const finalBadge = rate >= 80
      ? `<span class="text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full"><i class="fa-solid fa-award text-[8px]" aria-hidden="true"></i> Excelente: ${rate}%</span>`
      : rate >= 50
        ? `<span class="text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 px-2 py-0.5 rounded-full"><i class="fa-solid fa-circle-half-stroke text-[8px]" aria-hidden="true"></i> Parcial: ${rate}%</span>`
        : `<span class="text-[10px] font-bold bg-red-100 text-red-800 border border-red-300 px-2 py-0.5 rounded-full"><i class="fa-solid fa-circle-exclamation text-[8px]" aria-hidden="true"></i> Bajo: ${rate}%</span>`;
    statusDiv.innerHTML = `<div class="flex items-center justify-between pt-1 border-t border-slate-200"><span class="text-[10px] font-bold text-slate-700 uppercase tracking-wider"><i class="fa-solid fa-list-check text-red-700 mr-1" aria-hidden="true"></i>Resultados</span>${finalBadge}</div>${html}`;

    btn.disabled = false;
    btnText.textContent = 'Verificar Referencias con CrossRef';
    btnIcon.className = 'fa-solid fa-magnifying-glass';
    if (errors === results.length) App().toast('No se pudo conectar con CrossRef. Revise su conexión e intente de nuevo.', 'error');
    else App().toast(`✓ Verificación: ${found}/${results.length} encontradas.`, found === results.length ? 'success' : 'info');
  }

  global.ReferenceVerifier = {
    verify, _mapLimit: mapLimit, _renderCard: renderCard,
    init() { $('btnVerifyRefs').addEventListener('click', () => verify()); }
  };
})(window);
