/* src/modules/drafts.js — Borradores: recoge el estado del formulario, lo guarda y lo restaura (localStorage).
 * Botones "Guardar Borrador" / "Cargar Borrador". El almacenamiento está en src/services/storage-service.js.
 * collect() también lo usa el autoguardado (src/modules/autosave.js). */
(function (global) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const val = (id) => { const el = $(id); return el ? el.value : undefined; };
  const setVal = (id, v, fallback = '') => { $(id).value = v || fallback; };

  const Drafts = {
    collect() {
      const App = global.App;
      return {
        sede: val('sedeSelect'), facultad: val('facultadSelect'), carrera: val('carreraSelect'),
        tipoDoc: val('tipoDocSelect'), codigo: val('actaCodigo'), periodo: val('periodoAcademico'),
        tipoSesion: val('tipoSesion'), lugar: val('lugar'), fecha: val('fecha'),
        horaInicio: val('horaInicio'), horaFin: val('horaFin'), convocatoria: val('convocatoria'),
        desarrollo: val('desarrollo'), asuntosVarios: val('asuntosVarios'), horaCierre: val('horaCierre'),
        memoPara: val('memoPara'), memoDe: val('memoDe'), memoAsunto: val('memoAsunto'),
        referencias: val('referenciasText'),
        logos: global.LogoManager ? global.LogoManager.serialize() : null,
        activeNorma: global.CitationHelper ? global.CitationHelper.getActiveNorma() : 'iso690',
        ordenItems: App.state.ordenItems,
        firmantesItems: App.state.firmantesItems,
        lang: App.state.lang,
        timestamp: Date.now()
      };
    },

    save() {
      try {
        const ok = global.EspochStorage.set(global.EspochStorage.KEYS.draft, JSON.stringify(this.collect()));
        if (ok) global.App.toast('💾 Borrador guardado.', 'success');
        else global.App.toast('No se pudo guardar el borrador (almacenamiento lleno o bloqueado por el navegador).', 'error');
      } catch (e) {
        console.warn('[ESPOCH] Error al guardar borrador:', e);
        global.App.toast('Error al guardar: ' + e.message, 'error');
      }
    },

    load() {
      const App = global.App;
      try {
        const K = global.EspochStorage.KEYS;
        const saved = global.EspochStorage.get(K.draft) || global.EspochStorage.get(K.draftLegacy);
        if (!saved) { App.toast('No hay borrador guardado.', 'warning'); return; }
        const data = JSON.parse(saved);

        if (data.sede) $('sedeSelect').value = data.sede;
        App.onSedeChange();
        if (data.facultad) { $('facultadSelect').value = data.facultad; App.onFacultadChange(); }
        if (data.carrera) $('carreraSelect').value = data.carrera;
        setVal('tipoDocSelect', data.tipoDoc, 'Acta');
        setVal('actaCodigo', data.codigo);
        setVal('periodoAcademico', data.periodo);
        setVal('tipoSesion', data.tipoSesion, 'Ordinaria');
        setVal('lugar', data.lugar);
        setVal('fecha', data.fecha);
        setVal('horaInicio', data.horaInicio);
        setVal('horaFin', data.horaFin);
        setVal('convocatoria', data.convocatoria);
        setVal('desarrollo', data.desarrollo);
        setVal('asuntosVarios', data.asuntosVarios);
        setVal('horaCierre', data.horaCierre);
        setVal('memoPara', data.memoPara);
        setVal('memoDe', data.memoDe);
        setVal('memoAsunto', data.memoAsunto);
        setVal('referenciasText', data.referencias);
        if (data.activeNorma) global.CitationHelper.select(data.activeNorma);
        if (data.logos) global.LogoManager.restore(data.logos);
        else {   // borradores anteriores: solo guardaban el src de cada imagen
          global.LogoManager.restoreLegacy('headerImg', data.headerImgSrc);
          global.LogoManager.restoreLegacy('facultyImg', data.facultyImgSrc);
          global.LogoManager.restoreLegacy('footerImg', data.footerImgSrc);
        }
        { const fm = $('footerModeSelect'); if (fm) fm.value = global.LogoManager.footerMode; }
        if (data.ordenItems) App.state.ordenItems = data.ordenItems;
        if (data.firmantesItems) App.state.firmantesItems = data.firmantesItems;
        if (data.lang) { $('langSelect').value = data.lang; App.changeLanguage(data.lang); }
        App.switchDocType();
        App.renderOrdenInputs();
        App.renderFirmantesInputs();
        App.renderDocument();
        App.updateLogoLayout();
        App.toast('📂 Borrador cargado.', 'success');
      } catch (e) {
        console.warn('[ESPOCH] Error al cargar borrador:', e);
        App.toast('Error al cargar: ' + e.message, 'error');
      }
    },

    init() {
      $('btnSaveDraftTop').addEventListener('click', () => this.save());
      $('btnLoadDraftTop').addEventListener('click', () => this.load());
    }
  };

  global.Drafts = Drafts;
})(window);
