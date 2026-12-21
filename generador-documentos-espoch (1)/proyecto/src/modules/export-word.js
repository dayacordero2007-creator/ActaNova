/* modules/export-word.js — Exportación a .docx (Fase 1)
 * Requiere la librería `docx` (UMD) cargada localmente en /vendor/docx.umd.js
 * y LogoManager. Tamaño de logos = el mismo widthCm de la vista previa. */
(function (global) {
  'use strict';
  const txt = (id) => (document.getElementById(id)?.textContent || '').trim();

  function logoRun(d, key) {
    const L = global.LogoManager;
    if (!L.imageState[key].dataUrl) return null;
    const { width, height } = L.sizeInPx(key);
    return new d.ImageRun({
      type: L.imageType(key),                 // tipo explícito exigido por docx
      data: L.toBytes(key),                   // bytes originales, sin reducir resolución
      transformation: { width, height }
    });
  }

  function headerParagraph(d) {
    const runs = [], a = logoRun(d, 'headerImg'), b = logoRun(d, 'facultyImg');
    if (a) runs.push(a);
    if (a && b) runs.push(new d.TextRun({ text: '      ' }));
    if (b) runs.push(b);
    return runs.length ? new d.Paragraph({ children: runs, spacing: { after: 200 } }) : null;
  }

  function footerParagraph(d) {
    const r = logoRun(d, 'footerImg');
    return r ? new d.Paragraph({ alignment: d.AlignmentType.CENTER, children: [r] }) : null;
  }

  /* ---- Conversor DOM → Word: respeta negritas, alineación, tamaños, colores, listas, tablas y firmas ---- */
  const COLORS = { 'text-slate-900': '0F172A', 'text-slate-800': '1E293B', 'text-slate-700': '334155', 'text-slate-600': '475569', 'text-slate-500': '64748B', 'text-red-700': 'B91C1C' };
  const BLOCKS = /^(P|DIV|H[1-6]|UL|OL|TABLE|SECTION|HR)$/;
  const hasCls = (el, c) => el.classList && el.classList.contains(c);
  const clsStart = (el, pre) => el.classList ? Array.from(el.classList).find((c) => c.startsWith(pre)) : null;

  function styleOf(el, inh) {     // hereda estilos de texto de la plantilla (clases Tailwind)
    const s = { ...inh };
    if (!el.classList) return s;
    if (hasCls(el, 'font-bold') || hasCls(el, 'font-black') || /^(H[1-6]|STRONG|B)$/.test(el.tagName)) s.bold = true;
    if (hasCls(el, 'italic') || /^(EM|I)$/.test(el.tagName)) s.italics = true;
    if (el.tagName === 'U') s.underline = true;
    if (hasCls(el, 'uppercase')) s.upper = true;
    if (hasCls(el, 'text-xs')) s.size = 18; else if (hasCls(el, 'text-sm')) s.size = 21; else if (hasCls(el, 'text-lg')) s.size = 27;
    const px = (clsStart(el, 'text-[') || '').match(/text-\[(\d+)px\]/); if (px) s.size = Math.round(px[1] * 1.5);
    const col = Object.keys(COLORS).find((c) => hasCls(el, c)); if (col) s.color = COLORS[col];
    if (hasCls(el, 'text-center')) s.align = 'center'; else if (hasCls(el, 'text-right')) s.align = 'right'; else if (hasCls(el, 'text-justify')) s.align = 'justify'; else if (hasCls(el, 'text-left')) s.align = 'left';
    if (hasCls(el, 'whitespace-pre-line')) s.pre = true;
    if (hasCls(el, 'space-y-1')) s.gap = 50;
    if (hasCls(el, 'leading-relaxed')) s.line = 312;
    return s;
  }

  function runsOf(d, node, st, out) {   // contenido en línea → TextRun[]
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) {
        let t = n.textContent; t = st.pre ? t : t.replace(/\s+/g, ' ');
        if (st.upper) t = t.toUpperCase();
        t.split('\n').forEach((line, i) => { if (line !== '' || i > 0) out.push(new d.TextRun({ text: line, break: i > 0 ? 1 : 0, bold: !!st.bold, italics: !!st.italics, underline: st.underline ? {} : undefined, size: st.size || 21, color: st.color || '1E293B' })); });
      } else if (n.nodeType === 1) {
        if (n.tagName === 'BR') out.push(new d.TextRun({ break: 1 }));
        else if (!BLOCKS.test(n.tagName)) runsOf(d, n, styleOf(n, st), out);
      }
    });
    return out;
  }

  const ALIGN = (d, a) => ({ center: d.AlignmentType.CENTER, right: d.AlignmentType.RIGHT, justify: d.AlignmentType.JUSTIFIED, left: d.AlignmentType.LEFT }[a] || d.AlignmentType.LEFT);
  const LINE = (c = '94A3B8', sz = 6) => ({ style: 'single', size: sz, color: c, space: 4 });

  function paragraph(d, el, st, extra = {}) {
    const runs = runsOf(d, el, st, []);
    return new d.Paragraph({ children: runs.length ? runs : [new d.TextRun({ text: '' })], alignment: ALIGN(d, st.align),
      spacing: { before: extra.before || 0, after: extra.after ?? (st.gap ?? 120), line: st.line || 276 }, ...extra.opts });
  }

  function cellBlocks(d, el, st) { const b = blocksOf(d, el, st); return b.length ? b : [new d.Paragraph({ children: [] })]; }
  const noB = (d) => ({ style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' });
  const lineB = (d, c = 'CBD5E1') => ({ style: d.BorderStyle.SINGLE, size: 4, color: c });

  function blocksOf(d, el, inh) {
    const out = [], st0 = styleOf(el, inh), kids = Array.from(el.children);
    const spaced = hasCls(el, 'space-y-1') ? 40 : 120;
    // Contenedor con solo contenido en línea (texto, strong, br…) = un párrafo
    if (!kids.some((k) => BLOCKS.test(k.tagName))) {
      if (el.textContent.trim()) {
        const body = st0.pre ? el.textContent.replace(/\r/g, '').trim().split(/\n{2,}/) : null;
        if (body && body.length > 1) body.forEach((t) => { const f = document.createElement('div'); f.textContent = t; out.push(paragraph(d, f, st0)); });
        else out.push(paragraph(d, el, st0));
      }
      return out;
    }
    kids.forEach((k, i) => {
      const st = styleOf(k, st0), tag = k.tagName, last = i === kids.length - 1;
      if (tag === 'UL' || tag === 'OL') {
        Array.from(k.children).filter((x) => x.tagName === 'LI').forEach((li, n) => {
          const runs = [new d.TextRun({ children: [tag === 'OL' ? (n + 1) + '.' : '•', new d.Tab()], size: st.size || 21, color: '1E293B' })];
          runsOf(d, li, st, runs);
          out.push(new d.Paragraph({ children: runs, indent: { left: 720, hanging: 360 }, spacing: { after: 40, line: 276 } }));
        });
        out.push(new d.Paragraph({ children: [], spacing: { after: 60 } }));
      } else if (tag === 'TABLE') {
        const rows = Array.from(k.querySelectorAll('tr')).map((tr) => new d.TableRow({ children: Array.from(tr.children).map((c) => new d.TableCell({
          shading: c.tagName === 'TH' ? { type: d.ShadingType.CLEAR, fill: 'F1F5F9', color: 'auto' } : undefined,
          margins: { top: 60, bottom: 60, left: 100, right: 100 }, children: cellBlocks(d, c, c.tagName === 'TH' ? { ...st, bold: true } : st) })) }));
        if (rows.length) { const b = lineB(d); out.push(new d.Table({ rows, width: { size: 100, type: d.WidthType.PERCENTAGE }, borders: { top: b, bottom: b, left: b, right: b, insideHorizontal: b, insideVertical: b } })); out.push(new d.Paragraph({ children: [] })); }
      } else if (hasCls(k, 'grid')) {    // firmantes: cuadrícula de 2 columnas sin bordes
        const cells = Array.from(k.children), nb = noB(d), none = { top: nb, bottom: nb, left: nb, right: nb };
        const rows = []; for (let r = 0; r < cells.length; r += 2) {
          const pair = [cells[r], cells[r + 1]];
          rows.push(new d.TableRow({ cantSplit: true, children: pair.map((c) => new d.TableCell({ borders: none, width: { size: 50, type: d.WidthType.PERCENTAGE },
            children: c ? cellBlocks(d, c, { ...st, align: 'center' }) : [new d.Paragraph({ children: [] })] })) }));
        }
        out.push(new d.Table({ rows, width: { size: 100, type: d.WidthType.PERCENTAGE }, borders: { top: nb, bottom: nb, left: nb, right: nb, insideHorizontal: nb, insideVertical: nb } }));
      } else if (tag === 'HR') {
        out.push(new d.Paragraph({ children: [], border: { bottom: LINE('CBD5E1') }, spacing: { after: 120 } }));
      } else if (hasCls(k, 'bg-slate-50') && hasCls(k, 'border')) {   // recuadro gris (datos de la sesión)
        const b = lineB(d);
        out.push(new d.Table({ width: { size: 100, type: d.WidthType.PERCENTAGE }, borders: { top: b, bottom: b, left: b, right: b, insideHorizontal: b, insideVertical: b },
          rows: [new d.TableRow({ children: [new d.TableCell({ shading: { type: d.ShadingType.CLEAR, fill: 'F8FAFC', color: 'auto' }, margins: { top: 100, bottom: 100, left: 160, right: 160 }, children: cellBlocks(d, k, st) })] })] }));
        out.push(new d.Paragraph({ children: [], spacing: { after: 80 } }));
      } else if (/^H[1-6]$/.test(tag)) {
        const lineKind = hasCls(k, 'border-b') ? { border: { bottom: LINE('CBD5E1', 4) } } : {};
        out.push(paragraph(d, k, { ...st, bold: true }, { before: 200, after: 80, opts: { keepNext: true, ...lineKind } }));
      } else if (tag === 'DIV' && hasCls(k, 'w-48') && hasCls(k, 'border-t')) {   // línea de firma
        out.push(new d.Paragraph({ children: [], spacing: { before: 700, after: 40 }, indent: { left: 900, right: 900 }, border: { top: LINE('1E293B', 6) } }));
      } else if (tag === 'DIV' || tag === 'SECTION' || tag === 'P') {
        const inner = blocksOf(d, k, st);
        if (tag === 'P' && inner.length === 1 && hasCls(k, 'pt-2')) { out.push(inner[0]); }
        else out.push(...inner);
        if (hasCls(k, 'border-b-2') && out.length) out.push(new d.Paragraph({ children: [], border: { bottom: LINE('1E293B', 12) }, spacing: { after: 160 } }));
        else if (tag === 'DIV' && !hasCls(k, 'flex') && !last) out.push(new d.Paragraph({ children: [], spacing: { after: 60 } }));
      }
    });
    return out;
  }

  function bodyBlocks(d, container) { return blocksOf(d, container, { size: 21 }); }

  function loadScript(src) {
    return new Promise((res, rej) => {
      const el = document.createElement('script');
      el.src = src; el.onload = res; el.onerror = () => rej(new Error('No se pudo cargar ' + src));
      document.head.appendChild(el);
    });
  }
  /* Orden: copia local (offline) → CDN de respaldo */
  async function ensureDocx() {
    if (global.docx) return global.docx;
    const sources = ['vendor/docx.umd.js', 'https://cdn.jsdelivr.net/npm/docx@9.0.2/build/index.umd.js'];
    for (const src of sources) {
      try { await loadScript(src); if (global.docx) return global.docx; } catch (_) { /* siguiente */ }
    }
    throw new Error('No se pudo cargar la librería docx. Revisa la carpeta vendor/.');
  }

  async function exportWord() {
    const d = await ensureDocx();
    const L = global.LogoManager;
    const children = [];
    const h = headerParagraph(d); if (h) children.push(h);

    [['docHeaderCarrera', 27, '0F172A'], ['docHeaderSub', 18, '475569'], ['docHeaderFacultad', 21, '1E293B'], ['docHeaderCarreraTitle', 18, 'B91C1C'], ['docMainTitle', 21, '1E293B']].forEach(([id, size, color]) => {
      const t = txt(id).toUpperCase(); if (!t) return;
      const plate = id === 'docMainTitle';
      children.push(new d.Paragraph({ alignment: d.AlignmentType.CENTER,
        spacing: { before: plate ? 160 : 0, after: plate ? 280 : 40 },
        indent: plate ? { left: 1200, right: 1200 } : undefined,
        border: plate ? { top: { style: 'single', size: 6, color: 'CBD5E1', space: 6 }, bottom: { style: 'single', size: 6, color: 'CBD5E1', space: 6 }, left: { style: 'single', size: 6, color: 'CBD5E1', space: 8 }, right: { style: 'single', size: 6, color: 'CBD5E1', space: 8 } } : undefined,
        shading: plate ? { type: d.ShadingType.CLEAR, fill: 'F8FAFC', color: 'auto' } : undefined,
        children: [new d.TextRun({ text: t, bold: true, size, color })] }));
    });
    children.push(...bodyBlocks(d, document.getElementById('docBodyContent')));

    const footerP = footerParagraph(d);
    const useRealFooter = L.footerMode === 'word';
    if (footerP && !useRealFooter) children.push(footerP);
    const footerText = new d.Paragraph({ alignment: d.AlignmentType.CENTER,
      children: [new d.TextRun({ text: txt('docFooterText'), size: 15, color: '64748B' })] });

    const doc = new d.Document({
      styles: { default: { document: { run: { font: 'Calibri', size: 21 } } } },
      sections: [{
        properties: { page: { size: { width: 11906, height: 16838 },           // A4
          margin: { top: 1247, bottom: 1247, left: 1134, right: 1134 } } },    // 2.2 / 2.0 cm
        footers: { default: new d.Footer({ children: useRealFooter && footerP ? [footerP, footerText] : [footerText] }) },
        children
      }]
    });
    const blob = await d.Packer.toBlob(doc);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (txt('docMainTitle') || 'documento').replace(/[^\w\-]+/g, '_') + '.docx';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);   // evita fuga de memoria
  }

  global.exportWord = exportWord;
})(window);
