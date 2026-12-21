/* modules/logos.js — Gestión de logos (Fase 1)
 * Regla: el ancho se guarda UNA sola vez en cm (widthCm) y se usa igual
 * en la vista previa (variable CSS) y en Word (cm * 96 / 2.54). */
(function (global) {
  'use strict';

  const MAX_CM = 17;                    // ancho útil A4 con márgenes de 2 cm
  const PX_PER_CM = 96 / 2.54;
  const KEYS = ['headerImg', 'facultyImg', 'footerImg'];
  const DEFAULTS = { headerImg: 2.6, facultyImg: 3.2, footerImg: 10 };
  const CSS_VAR = { headerImg: '--logo-header-ancho', facultyImg: '--logo-faculty-ancho', footerImg: '--logo-footer-ancho' };
  const WIDTH_INPUT = { headerImg: 'widthHeaderImg', facultyImg: 'widthFacultyImg', footerImg: 'widthFooterImg' };
  const MAX_H = 25;
  const HEIGHT_VAR = { headerImg: '--logo-header-alto', facultyImg: '--logo-faculty-alto', footerImg: '--logo-footer-alto' };
  const HEIGHT_INPUT = { headerImg: 'heightHeaderImg', facultyImg: 'heightFacultyImg', footerImg: 'heightFooterImg' };
  const SVG_RENDER_WIDTH = 2048;        // SVG es vectorial: se rasteriza a alta resolución
  const TYPE_BY_MIME = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/gif': 'gif', 'image/bmp': 'bmp' };

  const imageState = {};
  KEYS.forEach(k => { imageState[k] = { dataUrl: '', widthCm: DEFAULTS[k], heightCm: null, ratio: 1 }; });

  function clampWidth(value, fallback) {
    const n = parseFloat(value);
    if (!isFinite(n) || n <= 0) return fallback;
    return Math.min(MAX_CM, Math.max(0.1, Math.round(n * 10) / 10));
  }

  const readAsDataUrl = (file) => new Promise((res, rej) => {
    const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(file);
  });
  const loadImage = (src) => new Promise((res, rej) => {
    const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('Imagen no válida')); im.src = src;
  });

  function svgIntrinsicSize(dataUrl) {
    try {
      const text = decodeURIComponent(escape(atob(dataUrl.split(',')[1])));
      const vb = text.match(/viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
      if (vb && +vb[1] > 0 && +vb[2] > 0) return { w: +vb[1], h: +vb[2] };
    } catch (_) { /* se usa el tamaño del navegador */ }
    return null;
  }

  function rasterize(img, w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/png');
  }

  /* Lee archivo → { dataUrl, ratio }. PNG/JPG/GIF/BMP no se tocan (sin recompresión).
   * SVG/WEBP → PNG por Canvas conservando la resolución natural. */
  async function processFile(file) {
    const original = await readAsDataUrl(file);
    const mime = (original.match(/^data:([^;]+)/) || [])[1] || '';
    const img = await loadImage(original);
    let nw = img.naturalWidth, nh = img.naturalHeight;

    if (mime === 'image/svg+xml') {
      const s = svgIntrinsicSize(original);
      if (s) { nw = s.w; nh = s.h; } else if (!nw || !nh) { nw = 1; nh = 1; }
      const w = SVG_RENDER_WIDTH, h = Math.max(1, Math.round(w * (nh / nw)));
      return { dataUrl: rasterize(img, w, h), ratio: nh / nw };
    }
    if (mime === 'image/webp') {
      return { dataUrl: rasterize(img, nw, nh), ratio: nh / nw };
    }
    if (!TYPE_BY_MIME[mime]) throw new Error('Formato no compatible: ' + mime);
    return { dataUrl: original, ratio: nh / nw };
  }

  function applyToDom(key) {
    const st = imageState[key], el = document.getElementById(key);
    document.documentElement.style.setProperty(CSS_VAR[key], st.widthCm + 'cm');
    const input = document.getElementById(WIDTH_INPUT[key]);
    if (input && document.activeElement !== input) input.value = st.widthCm;
    document.documentElement.style.setProperty(HEIGHT_VAR[key], st.heightCm ? st.heightCm + 'cm' : 'auto');
    const hin = document.getElementById(HEIGHT_INPUT[key]);
    if (hin && document.activeElement !== hin) hin.value = st.heightCm || '';
    if (el) {
      el.style.objectFit = st.heightCm ? 'fill' : '';
      if (st.dataUrl) { el.src = st.dataUrl; el.classList.remove('hidden'); }
      else { el.removeAttribute('src'); el.classList.add('hidden'); }
    }
  }

  const LogoManager = {
    imageState, MAX_CM, PX_PER_CM, KEYS,
    footerMode: 'word',   // 'document' = al final del documento | 'word' = footer real de Word

    async load(key, file) {
      const { dataUrl, ratio } = await processFile(file);
      Object.assign(imageState[key], { dataUrl, ratio });
      applyToDom(key);
      return imageState[key];
    },
    remove(key) { imageState[key].dataUrl = ''; applyToDom(key); },
    setWidth(key, value) {
      imageState[key].widthCm = clampWidth(value, imageState[key].widthCm);
      applyToDom(key);
    },
    setHeight(key, value) {
      const n = parseFloat(value);
      imageState[key].heightCm = (isFinite(n) && n > 0) ? Math.min(MAX_H, Math.max(0.1, Math.round(n * 10) / 10)) : null;
      applyToDom(key);
    },
    cmToPx: (cm) => Math.round(cm * PX_PER_CM),
    /* Tamaño exacto en px para Word: height = width * ratio */
    sizeInPx(key) {
      const st = imageState[key];
      const width = Math.round(st.widthCm * PX_PER_CM);
      return { width, height: st.heightCm ? Math.round(st.heightCm * PX_PER_CM) : Math.round(width * st.ratio) };
    },
    imageType(key) {
      const m = (imageState[key].dataUrl.match(/^data:([^;]+)/) || [])[1];
      return TYPE_BY_MIME[m] || 'png';
    },
    toBytes(key) {
      const bin = atob(imageState[key].dataUrl.split(',')[1]);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    },
    serialize() { return { images: JSON.parse(JSON.stringify(imageState)), footerMode: this.footerMode }; },
    restore(data) {
      if (!data || !data.images) return;
      KEYS.forEach(k => { if (data.images[k]) Object.assign(imageState[k], data.images[k]); });
      if (data.footerMode) this.footerMode = data.footerMode;
      KEYS.forEach(applyToDom);
    },
    async restoreLegacy(key, dataUrl) {   // borradores anteriores: solo guardaban src
      if (!dataUrl || dataUrl.length < 50) return;
      const im = await loadImage(dataUrl);
      Object.assign(imageState[key], { dataUrl, ratio: im.naturalHeight / im.naturalWidth });
      applyToDom(key);
    },
    init() {
      KEYS.forEach((k) => {   // agrega el campo "Alto (cm)" junto a cada "Ancho (cm)"
        const w = document.getElementById(WIDTH_INPUT[k]); if (!w || document.getElementById(HEIGHT_INPUT[k])) return;
        const l = document.createElement('label'); l.htmlFor = HEIGHT_INPUT[k]; l.className = 'text-[11px] font-bold text-slate-700'; l.textContent = 'Alto (cm)';
        const i = document.createElement('input'); i.type = 'number'; i.id = HEIGHT_INPUT[k]; i.step = '0.1'; i.min = '0.1'; i.max = String(MAX_H); i.placeholder = 'auto';
        i.setAttribute('aria-label', 'Alto en centímetros'); i.className = 'w-20 p-1.5 text-xs border border-slate-300 rounded-lg';
        i.addEventListener('input', () => this.setHeight(k, i.value));
        const hint = w.parentNode.querySelector('span'); if (hint) hint.textContent = 'máx. ' + MAX_CM + ' × ' + MAX_H + ' cm · alto vacío = automático';
        w.insertAdjacentElement('afterend', i); w.insertAdjacentElement('afterend', l); w.parentNode.classList.add('flex-wrap');
      });
      const fm = document.getElementById('footerModeSelect'); if (fm) fm.value = this.footerMode;
      KEYS.forEach(applyToDom);
    },
    _clampWidth: clampWidth
  };

  global.LogoManager = LogoManager;
  if (typeof module !== 'undefined') module.exports = LogoManager;
})(typeof window !== 'undefined' ? window : globalThis);
