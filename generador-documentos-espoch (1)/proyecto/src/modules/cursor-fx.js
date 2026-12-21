/* modules/cursor-fx.js — Cursor interactivo con halo y rastro de destellos
 * - No oculta el cursor nativo (accesibilidad): añade halo + rastro decorativo.
 * - Solo en dispositivos con puntero preciso (ratón/touchpad); nunca en pantallas táctiles.
 * - Un solo <canvas> y un bucle rAF que se detiene cuando no hay nada que animar.
 * - Se activa/desactiva con #btnCursorFx; la preferencia se guarda en localStorage. */
(function (global) {
  'use strict';

  const KEY = 'espoch_cursor_fx';
  const COLORS = ['#f59e0b', '#14b8a6', '#ec4899', '#8b5cf6', '#38bdf8', '#fbbf24'];   // visibles sobre fondo claro y oscuro
  const MAX_PARTICLES = 140;
  const fine = global.matchMedia ? global.matchMedia('(pointer: fine)') : { matches: false };
  const reduce = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  let enabled = false, canvas = null, ctx = null, ring = null, styleEl = null;
  let particles = [], raf = 0, dpr = 1, resizeT = 0;
  let mx = -100, my = -100, rx = -100, ry = -100, lastX = -100, lastY = -100, lastEmit = 0;

  const readPref = () => { try { return localStorage.getItem(KEY); } catch (_) { return null; } };
  const savePref = (v) => { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (_) { /* sin almacenamiento */ } };
  const supported = () => !!fine.matches;
  // Por defecto: activo en escritorio salvo que el sistema pida menos animación
  const defaultOn = () => { const p = readPref(); return p ? p === 'on' : (supported() && !reduce.matches); };

  const CSS = `
  #cursorFxCanvas{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9998}
  #cursorFxRing{position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;pointer-events:none;z-index:9999;
    border:2px solid rgba(185,28,28,.55);background:rgba(245,158,11,.10);box-shadow:0 0 14px rgba(185,28,28,.25);
    opacity:0;transition:opacity .2s,width .18s,height .18s,margin .18s,background .18s,border-color .18s;will-change:transform}
  #cursorFxRing.on{opacity:1}
  #cursorFxRing.hover{width:52px;height:52px;margin:-26px 0 0 -26px;background:rgba(185,28,28,.14);border-color:rgba(245,158,11,.9)}
  #cursorFxRing.text{opacity:.25}
  #cursorFxRing.pulse{animation:cfxPulse .45s ease-out}
  @keyframes cfxPulse{0%{box-shadow:0 0 0 0 rgba(245,158,11,.7)}100%{box-shadow:0 0 0 22px rgba(245,158,11,0)}}
  @media print{#cursorFxCanvas,#cursorFxRing{display:none!important}}`;

  const TEXTY = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea,[contenteditable=""],[contenteditable="true"]';
  const CLICKY = 'a,button,select,summary,label,[role=button],input[type=button],input[type=submit],input[type=checkbox],input[type=radio],input[type=file]';

  function sizeCanvas() {
    dpr = Math.min(2, global.devicePixelRatio || 1);
    canvas.width = Math.round(global.innerWidth * dpr);
    canvas.height = Math.round(global.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function emit(x, y, n, burst) {
    for (let i = 0; i < n && particles.length < MAX_PARTICLES; i++) {
      const ang = burst ? Math.random() * Math.PI * 2 : Math.random() * Math.PI * 2;
      const sp = burst ? 1.5 + Math.random() * 3 : 0.2 + Math.random() * 0.9;
      particles.push({
        x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (burst ? 0.5 : 0),
        life: 0, max: burst ? 40 + Math.random() * 20 : 28 + Math.random() * 22,
        size: burst ? 3.5 + Math.random() * 4.5 : 3 + Math.random() * 4.5,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.25, star: Math.random() < 0.45
      });
    }
  }

  function drawStar(r) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : r * 0.38, a = (Math.PI / 4) * i;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill();
  }

  function frame() {
    raf = 0;
    if (!enabled) return;
    rx += (mx - rx) * 0.22; ry += (my - ry) * 0.22;
    ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
    ctx.clearRect(0, 0, global.innerWidth, global.innerHeight);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life++;
      if (p.life >= p.max) { particles.splice(i, 1); continue; }
      p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= 0.985; p.rot += p.vr;
      const t = 1 - p.life / p.max;
      ctx.globalAlpha = t; ctx.fillStyle = p.color;
      const r = p.size * (0.4 + 0.6 * t);
      if (p.star) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); drawStar(r * 1.3); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.7, 0, 6.2832); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    // Seguir animando solo si hay partículas o el halo aún no alcanzó al puntero
    if (particles.length || Math.abs(mx - rx) > 0.4 || Math.abs(my - ry) > 0.4) raf = global.requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && enabled) raf = global.requestAnimationFrame(frame); };

  function onMove(e) {
    mx = e.clientX; my = e.clientY;
    ring.classList.add('on');
    const t = e.target;
    const typing = t && t.closest && t.closest(TEXTY);
    ring.classList.toggle('text', !!typing);
    const now = e.timeStamp || performance.now();
    if (!typing && now - lastEmit > 18) {
      const dist = Math.hypot(mx - lastX, my - lastY);
      if (dist > 3) { emit(mx, my, dist > 30 ? 2 : 1, false); lastEmit = now; }
    }
    lastX = mx; lastY = my;
    kick();
  }
  function onOver(e) { const t = e.target; ring.classList.toggle('hover', !!(t && t.closest && t.closest(CLICKY))); }
  function onDown(e) {
    emit(e.clientX, e.clientY, 14, true);
    ring.classList.remove('pulse'); void ring.offsetWidth; ring.classList.add('pulse');
    kick();
  }
  const onLeave = () => ring && ring.classList.remove('on');
  function onResize() { clearTimeout(resizeT); resizeT = setTimeout(() => canvas && sizeCanvas(), 150); }
  function onVisibility() { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else kick(); }

  function enable(persist) {
    if (enabled || !supported()) return false;
    styleEl = document.createElement('style'); styleEl.textContent = CSS; document.head.appendChild(styleEl);
    canvas = document.createElement('canvas'); canvas.id = 'cursorFxCanvas'; canvas.className = 'no-print'; canvas.setAttribute('aria-hidden', 'true');
    ring = document.createElement('div'); ring.id = 'cursorFxRing'; ring.className = 'no-print'; ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas); document.body.appendChild(ring);
    ctx = canvas.getContext('2d'); sizeCanvas();
    document.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver, { passive: true });
    document.addEventListener('mousedown', onDown, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    global.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    enabled = true;
    if (persist !== false) savePref(true);
    syncButton();
    return true;
  }

  function disable(persist) {
    if (!enabled) { if (persist !== false) { savePref(false); syncButton(); } return; }
    enabled = false;
    if (raf) cancelAnimationFrame(raf); raf = 0;
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseover', onOver);
    document.removeEventListener('mousedown', onDown);
    document.documentElement.removeEventListener('mouseleave', onLeave);
    global.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);
    clearTimeout(resizeT);
    [canvas, ring, styleEl].forEach(n => n && n.remove());
    canvas = ctx = ring = styleEl = null; particles = [];
    if (persist !== false) savePref(false);
    syncButton();
  }

  function syncButton() {
    const b = document.getElementById('btnCursorFx');
    if (!b) return;
    b.setAttribute('aria-pressed', String(enabled));
    b.title = enabled ? 'Desactivar efectos del cursor' : 'Activar efectos del cursor';
    const lbl = b.querySelector('span'); if (lbl) lbl.textContent = enabled ? 'Cursor: sí' : 'Cursor: no';
  }

  function init() {
    const b = document.getElementById('btnCursorFx');
    if (!supported()) { if (b) b.classList.add('hidden'); return; }   // táctil: sin efecto ni botón
    if (b) b.addEventListener('click', () => (enabled ? disable() : enable()));
    if (defaultOn()) enable(false); else syncButton();
  }

  const api = { init, enable, disable, isEnabled: () => enabled, _stats: () => ({ particles: particles.length, running: !!raf }) };
  global.CursorFx = api;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
