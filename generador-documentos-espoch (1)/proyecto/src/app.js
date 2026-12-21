/* src/app.js — NÚCLEO de la aplicación: estado del documento, formulario (sede/carrera/tipo), orden del día, firmantes,
 * logos, idioma y renderizado de la vista previa. Es el único archivo que conoce el HTML de la vista previa.
 *
 * Todo lo demás está en módulos independientes (se cargan antes, ver index.html):
 *   datos      → src/data/*            servicios externos → src/services/*
 *   funciones  → src/modules/*         configuración      → src/config/*
 * Los módulos se comunican mediante objetos globales explícitos (window.App, window.CitationHelper, window.Drafts…). */
(function () {
  'use strict';

  const I18N = window.EspochData.i18n;
  const academicStructure = window.EspochData.academicStructure;

  /* Estado mutable compartido (lo leen Drafts, Templates, ProgressTracker, TextToSpeech…) */
  const state = {
    lang: 'es',
    ordenItems: ["Constatación del quórum e instalación de la sesión.", "Lectura y aprobación del orden del día."],
    firmantesItems: [{ nombre: "Ing. Juan Pérez, M.Sc.", cargo: "Presidente de Comisión" }, { nombre: "Ing. María López, Ph.D.", cargo: "Secretaria de Comisión" }]
  };

  const App = {
    state,
    escapeHtml(str) {
        if (str == null) return '';
        return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
    },

    toast(message, type = 'info', duration = 3500) {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        const colors = {
            success: { bg:'bg-emerald-50', border:'border-emerald-300', text:'text-emerald-800', icon:'fa-circle-check', iconColor:'text-emerald-600' },
            error: { bg:'bg-red-50', border:'border-red-300', text:'text-red-800', icon:'fa-circle-xmark', iconColor:'text-red-600' },
            warning: { bg:'bg-amber-50', border:'border-amber-300', text:'text-amber-800', icon:'fa-triangle-exclamation', iconColor:'text-amber-600' },
            info: { bg:'bg-blue-50', border:'border-blue-300', text:'text-blue-800', icon:'fa-circle-info', iconColor:'text-blue-600' }
        };
        const c = colors[type] || colors.info;
        const toast = document.createElement('div');
        const role = (type === 'error' || type === 'warning') ? 'alert' : 'status';
        toast.setAttribute('role', role);
        // 🎨 MEJORA PREMIUM: toast con sombra elevada y borde de acento
        toast.className = `${c.bg} ${c.border} ${c.text} border rounded-xl shadow-lift px-4 py-3 flex items-start gap-2.5 min-w-[280px] max-w-[420px] toast-enter backdrop-blur-sm`;
        toast.innerHTML = `<i class="fa-solid ${c.icon} ${c.iconColor} mt-0.5 flex-shrink-0" aria-hidden="true"></i><span class="text-xs font-medium leading-relaxed flex-1">${this.escapeHtml(message)}</span><button type="button" class="text-slate-400 hover:text-slate-700 transition" aria-label="Cerrar notificación"><i class="fa-solid fa-xmark text-xs" aria-hidden="true"></i></button>`;
        toast.querySelector('button').addEventListener('click', () => toast.remove());
        container.appendChild(toast);
        setTimeout(() => { toast.style.transition='opacity .3s, transform .3s'; toast.style.opacity='0'; toast.style.transform='translateX(100%)'; setTimeout(()=>toast.remove(),300); }, duration);
    },

    debounce(fn, delay = 300) {
        let timer;
        return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn.apply(this, args), delay); };
    },

    start() {
        const selectedDoc = document.getElementById('welcomeDocSelect').value;
        document.getElementById('tipoDocSelect').value = selectedDoc;
        this.switchDocType();
        const welcomeScreen = document.getElementById('welcomeScreen');
        welcomeScreen.classList.add('opacity-0','pointer-events-none');
        setTimeout(() => { welcomeScreen.style.display = 'none'; }, 500);
    },

    async uploadImage(event, elementId) {
        const file = event.target.files[0];
        if (!file) return;
        const MAX_SIZE = 2 * 1024 * 1024;
        if (file.size > MAX_SIZE) {
            this.toast('La imagen excede 2 MB. Usa una más ligera.', 'error');
            event.target.value = '';
            return;
        }
        try {
            await window.LogoManager.load(elementId, file);
            this.updateLogoLayout();
        } catch (err) {
            this.toast('No se pudo cargar la imagen: ' + err.message, 'error');
            event.target.value = '';
        }
    },

    removeImage(elementId) {
        window.LogoManager.remove(elementId);
        const inputMap = { headerImg:'fileHeaderImg', facultyImg:'fileFacultyImg', footerImg:'fileFooterImg' };
        const input = document.getElementById(inputMap[elementId]);
        if (input) input.value = '';
        this.updateLogoLayout();
    },

    hideApartado(apartadoId) {
        const apartado = document.getElementById(apartadoId);
        if (apartado) {
            if (apartadoId === 'apartadoHeaderLogo') this.removeImage('headerImg');
            if (apartadoId === 'apartadoFacultyLogo') this.removeImage('facultyImg');
            if (apartadoId === 'apartadoFooterLogo') this.removeImage('footerImg');
            apartado.classList.add('hidden');
            const btn = document.getElementById('btnRestoreApartados');
            if (btn) btn.classList.remove('hidden');
        }
    },

    restoreApartados() {
        ['apartadoHeaderLogo','apartadoFacultyLogo','apartadoFooterLogo'].forEach(id => { const el = document.getElementById(id); if (el) el.classList.remove('hidden'); });
        const btn = document.getElementById('btnRestoreApartados');
        if (btn) btn.classList.add('hidden');
    },

    updateLogoLayout() {
        const headerImg = document.getElementById('headerImg');
        const facultyImg = document.getElementById('facultyImg');
        const divider = document.getElementById('logoDivider');
        const hasHeader = headerImg && !headerImg.classList.contains('hidden') && headerImg.src && headerImg.src.length > 50;
        const hasFaculty = facultyImg && !facultyImg.classList.contains('hidden') && facultyImg.src && facultyImg.src.length > 50;
        if (divider) { if (hasHeader && hasFaculty) divider.classList.remove('hidden'); else divider.classList.add('hidden'); }
    },

    onSedeChange() {
        const sedeKey = document.getElementById('sedeSelect').value;
        const config = academicStructure[sedeKey];
        const facultadContainer = document.getElementById('facultadContainer');
        if (!config) return;
        if (config.hasFacultades) { facultadContainer.classList.remove('hidden'); this.onFacultadChange(); }
        else { facultadContainer.classList.add('hidden'); this.populateCarreras(config.carreras); }
        this.renderDocumentDebounced();
    },

    onFacultadChange() {
        const sedeKey = document.getElementById('sedeSelect').value;
        const facultadKey = document.getElementById('facultadSelect').value;
        const config = academicStructure[sedeKey];
        if (config && config.facultades && config.facultades[facultadKey]) this.populateCarreras(config.facultades[facultadKey]);
        this.renderDocumentDebounced();
    },

    populateCarreras(carrerasList) {
        const carreraSelect = document.getElementById('carreraSelect');
        const previousValue = carreraSelect.value;
        carreraSelect.innerHTML = '';
        carrerasList.forEach(carrera => { const option = document.createElement('option'); option.value = carrera; option.textContent = carrera; carreraSelect.appendChild(option); });
        if (carrerasList.includes(previousValue)) carreraSelect.value = previousValue;
        else carreraSelect.selectedIndex = 0;
    },

    switchDocType() {
        const type = document.getElementById('tipoDocSelect').value;
        document.getElementById('fieldsActa').classList.toggle('hidden', type !== 'Acta');
        document.getElementById('fieldsAsuntosVarios').classList.toggle('hidden', type !== 'Acta');
        document.getElementById('fieldsHoraCierre').classList.toggle('hidden', type !== 'Acta');
        document.getElementById('fieldsMemorando').classList.toggle('hidden', type !== 'Memorando');
        document.getElementById('fieldsTesis').classList.toggle('hidden', !(type === 'Tesis' || type === 'Ensayo'));
        this.renderDocument();
    },

    // 🎨 MEJORA PREMIUM: estado vacío ilustrado
    renderOrdenInputs() {
        const container = document.getElementById('ordenContainer');
        if (!container) return;
        container.innerHTML = '';
        if (state.ordenItems.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fa-regular fa-list-check" aria-hidden="true"></i><span>No hay puntos en el orden del día</span></div>';
            return;
        }
        state.ordenItems.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'flex gap-2 items-center group';
            div.innerHTML = `<span class="text-xs font-bold text-slate-500 w-4 tabular-nums" aria-hidden="true">${index+1}.</span><input type="text" value="${this.escapeHtml(item)}" data-orden-index="${index}" aria-label="Punto ${index+1} del orden del día" class="w-full p-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:outline-none transition"><button type="button" data-remove-orden="${index}" aria-label="Eliminar punto ${index+1} del orden del día" class="text-slate-400 hover:text-red-600 px-1 transition opacity-60 group-hover:opacity-100"><i class="fa-solid fa-trash-can" aria-hidden="true"></i></button>`;
            container.appendChild(div);
        });
        container.querySelectorAll('[data-orden-index]').forEach(input => { input.addEventListener('input', (e) => { state.ordenItems[parseInt(e.target.dataset.ordenIndex)] = e.target.value; this.renderDocumentDebounced(); }); });
        container.querySelectorAll('[data-remove-orden]').forEach(btn => { btn.addEventListener('click', (e) => { state.ordenItems.splice(parseInt(e.currentTarget.dataset.removeOrden), 1); this.renderOrdenInputs(); this.renderDocument(); }); });
    },

    addOrden() { state.ordenItems.push("Nuevo punto del orden del día"); this.renderOrdenInputs(); this.renderDocument(); },
    clearOrden() { state.ordenItems = []; this.renderOrdenInputs(); this.renderDocument(); },

    renderFirmantesInputs() {
        const container = document.getElementById('firmantesContainer');
        if (!container) return;
        container.innerHTML = '';
        if (state.firmantesItems.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fa-regular fa-user" aria-hidden="true"></i><span>No hay firmantes asignados</span></div>';
            return;
        }
        state.firmantesItems.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'grid grid-cols-12 gap-2 items-center border border-slate-200 p-2.5 rounded-lg bg-slate-50 group hover:bg-white hover:shadow-soft transition';
            div.innerHTML = `<input type="text" value="${this.escapeHtml(item.nombre)}" data-firmante-nombre="${index}" placeholder="Nombre" aria-label="Nombre del firmante ${index+1}" class="col-span-6 p-2 text-xs border border-slate-300 rounded-md focus:ring-2 focus:ring-red-600 focus:outline-none bg-white"><input type="text" value="${this.escapeHtml(item.cargo)}" data-firmante-cargo="${index}" placeholder="Cargo" aria-label="Cargo del firmante ${index+1}" class="col-span-5 p-2 text-xs border border-slate-300 rounded-md focus:ring-2 focus:ring-red-600 focus:outline-none bg-white"><button type="button" data-remove-firmante="${index}" aria-label="Eliminar firmante ${index+1}" class="col-span-1 text-slate-400 hover:text-red-600 text-center transition opacity-60 group-hover:opacity-100"><i class="fa-solid fa-trash-can" aria-hidden="true"></i></button>`;
            container.appendChild(div);
        });
        container.querySelectorAll('[data-firmante-nombre]').forEach(input => { input.addEventListener('input', (e) => { state.firmantesItems[parseInt(e.target.dataset.firmanteNombre)].nombre = e.target.value; this.renderDocumentDebounced(); }); });
        container.querySelectorAll('[data-firmante-cargo]').forEach(input => { input.addEventListener('input', (e) => { state.firmantesItems[parseInt(e.target.dataset.firmanteCargo)].cargo = e.target.value; this.renderDocumentDebounced(); }); });
        container.querySelectorAll('[data-remove-firmante]').forEach(btn => { btn.addEventListener('click', (e) => { state.firmantesItems.splice(parseInt(e.currentTarget.dataset.removeFirmante), 1); this.renderFirmantesInputs(); this.renderDocument(); }); });
    },

    addFirmante() { state.firmantesItems.push({ nombre: "", cargo: "" }); this.renderFirmantesInputs(); this.renderDocument(); },
    clearFirmantes() { state.firmantesItems = []; this.renderFirmantesInputs(); this.renderDocument(); },

    translateText(text) { if (state.lang === 'es' || !text) return text; return I18N.autoTranslations[text] || text; },

    async changeLanguage(lang) {
        state.lang = lang;
        document.documentElement.lang = lang;
        document.querySelectorAll('[data-i18n]').forEach(elem => {
            const key = elem.getAttribute('data-i18n');
            if (I18N.strings[lang] && I18N.strings[lang][key]) elem.textContent = I18N.strings[lang][key];
        });
        await this.renderDocument();
    },

    async renderDocument() {
        const sede = document.getElementById('sedeSelect').value;
        const sedeConfig = academicStructure[sede];
        const carrera = document.getElementById('carreraSelect').value;
        const tipoDoc = document.getElementById('tipoDocSelect').value;
        const codigo = document.getElementById('actaCodigo').value;
        const periodo = document.getElementById('periodoAcademico').value;
        let desarrollo = document.getElementById('desarrollo').value;

        let facultad = '';
        if (sedeConfig && sedeConfig.hasFacultades) facultad = document.getElementById('facultadSelect').value;

        if (state.lang === 'en' && desarrollo.trim() !== '') desarrollo = await window.EspochTranslation.translate(desarrollo, 'en');

        const subTitleText = facultad ? `${carrera} - ${facultad} (${sede})` : `${carrera} - ${sede}`;
        document.getElementById('subHeaderCarrera').textContent = subTitleText;
        document.getElementById('docHeaderCarrera').textContent = I18N.strings[state.lang].hdrInstitution;
        document.getElementById('docHeaderSub').textContent = sede;

        const docFacultadEl = document.getElementById('docHeaderFacultad');
        if (sedeConfig && sedeConfig.hasFacultades && facultad) {
            docFacultadEl.textContent = facultad.toUpperCase();
            docFacultadEl.classList.remove('hidden');
        } else docFacultadEl.classList.add('hidden');

        document.getElementById('docHeaderCarreraTitle').textContent = `${I18N.strings[state.lang].hdrCarreraPrefix}${carrera.toUpperCase()}`;
        document.getElementById('docFooterText').textContent = `Escuela Superior Politécnica de Chimborazo - ${sede}`;

        const docMainTitle = document.getElementById('docMainTitle');
        const translatedType = this.translateText(tipoDoc).toUpperCase();
        docMainTitle.textContent = `${translatedType} ${codigo ? 'N.° ' + codigo : ''}`;

        const body = document.getElementById('docBodyContent');
        body.innerHTML = '';

        if (tipoDoc === 'Memorando') {
            let para = document.getElementById('memoPara').value;
            let de = document.getElementById('memoDe').value;
            let asunto = document.getElementById('memoAsunto').value;
            const fecha = document.getElementById('fecha').value;

            if (state.lang === 'en') {
                if (para.trim()) para = await window.EspochTranslation.translate(para, 'en');
                if (de.trim()) de = await window.EspochTranslation.translate(de, 'en');
                if (asunto.trim()) asunto = await window.EspochTranslation.translate(asunto, 'en');
            }

            body.innerHTML = `
                <div class="border-b-2 border-slate-800 pb-3 mb-4 space-y-1">
                    <p><strong>${state.lang === 'es' ? 'PARA:' : 'TO:'}</strong> ${this.escapeHtml(para) || '---'}</p>
                    <p><strong>${state.lang === 'es' ? 'DE:' : 'FROM:'}</strong> ${this.escapeHtml(de) || '---'}</p>
                    <p><strong>${state.lang === 'es' ? 'FECHA:' : 'DATE:'}</strong> ${this.escapeHtml(fecha) || '---'}</p>
                    <p><strong>${state.lang === 'es' ? 'ASUNTO:' : 'SUBJECT:'}</strong> ${this.escapeHtml(asunto) || '---'}</p>
                    <p><strong>${state.lang === 'es' ? 'PERIODO:' : 'PERIOD:'}</strong> ${this.escapeHtml(periodo)}</p>
                </div>
                <div class="whitespace-pre-line text-justify min-h-[150px] leading-relaxed">${this.escapeHtml(desarrollo) || (state.lang === 'es' ? '[Ingrese el contenido del memorando]' : '[Enter memorandum content]')}</div>
            `;
        }
        else if (tipoDoc === 'Acta') {
            const tipoSesion = this.translateText(document.getElementById('tipoSesion').value);
            const lugar = this.translateText(document.getElementById('lugar').value);
            const fecha = document.getElementById('fecha').value;
            const horaInicio = document.getElementById('horaInicio').value;
            const horaFin = document.getElementById('horaFin').value;
            let convocatoria = document.getElementById('convocatoria').value;
            let asuntosVarios = document.getElementById('asuntosVarios').value;
            const horaCierre = document.getElementById('horaCierre').value;

            if (state.lang === 'en') {
                if (convocatoria.trim()) convocatoria = await window.EspochTranslation.translate(convocatoria, 'en');
                if (asuntosVarios.trim()) asuntosVarios = await window.EspochTranslation.translate(asuntosVarios, 'en');
            }

            let ordenHtml = '<ol class="list-decimal pl-5 space-y-1 text-slate-800">';
            if (state.ordenItems.length === 0) ordenHtml = '<p class="italic text-slate-500 text-xs">Sin puntos en el orden del día.</p>';
            else {
                for (let item of state.ordenItems) {
                    let translatedItem = item;
                    if (state.lang === 'en' && item.trim()) translatedItem = await window.EspochTranslation.translate(item, 'en');
                    ordenHtml += `<li>${this.escapeHtml(translatedItem)}</li>`;
                }
                ordenHtml += '</ol>';
            }

            const convocatoriaHtml = convocatoria.trim() ? `<p><strong>${state.lang === 'es' ? 'CONVOCATORIA:' : 'CALL FOR MEETING:'}</strong> ${this.escapeHtml(convocatoria)}</p>` : '';
            const asuntosVariosHtml = (asuntosVarios && asuntosVarios.trim()) ? `<div><h4 class="font-bold border-b border-slate-300 mb-1 text-slate-900 uppercase">${state.lang === 'es' ? '3. ASUNTOS VARIOS' : '3. OTHER BUSINESS'}</h4><div class="whitespace-pre-line text-justify">${this.escapeHtml(asuntosVarios)}</div></div>` : '';

            body.innerHTML = `
                <div class="bg-slate-50 p-3.5 rounded-lg border border-slate-200 text-xs space-y-1">
                    <p><strong>${state.lang === 'es' ? 'SESIÓN:' : 'SESSION:'}</strong> ${this.escapeHtml(tipoSesion.toUpperCase())}</p>
                    <p><strong>${state.lang === 'es' ? 'PERIODO ACADÉMICO:' : 'ACADEMIC PERIOD:'}</strong> ${this.escapeHtml(periodo)}</p>
                    <p><strong>${state.lang === 'es' ? 'LUGAR Y FECHA:' : 'LOCATION & DATE:'}</strong> ${this.escapeHtml(lugar)}, ${this.escapeHtml(fecha)} (${this.escapeHtml(horaInicio)} - ${this.escapeHtml(horaFin)})</p>
                    ${convocatoriaHtml}
                </div>
                <div>
                    <h4 class="font-bold border-b border-slate-300 mb-1 text-slate-900 uppercase">${state.lang === 'es' ? '1. ORDEN DEL DÍA' : '1. AGENDA'}</h4>
                    ${ordenHtml}
                </div>
                <div>
                    <h4 class="font-bold border-b border-slate-300 mb-1 text-slate-900 uppercase">${state.lang === 'es' ? '2. DESARROLLO DE LA REUNIÓN' : '2. MEETING DEVELOPMENT'}</h4>
                    <div class="whitespace-pre-line text-justify leading-relaxed">${this.escapeHtml(desarrollo) || (state.lang === 'es' ? '[Sin desarrollo]' : '[No content]')}</div>
                </div>
                ${asuntosVariosHtml}
                <p class="text-xs italic pt-2 text-slate-700">
                    ${state.lang === 'es' ? `Para constancia de lo actuado, se da por finalizada la sesión a las ${this.escapeHtml(horaCierre)}.` : `In witness whereof, the meeting was adjourned at ${this.escapeHtml(horaCierre)}.`}
                </p>
            `;
        }
        else {
            const refs = document.getElementById('referenciasText').value;

            body.innerHTML = `
                <div class="text-xs text-slate-500 mb-2"><strong>${state.lang === 'es' ? 'PERIODO ACADÉMICO:' : 'ACADEMIC PERIOD:'}</strong> ${this.escapeHtml(periodo)}</div>
                <div class="whitespace-pre-line text-justify leading-relaxed min-h-[200px]">${this.escapeHtml(desarrollo) || (state.lang === 'es' ? '[Ingrese el texto del documento]' : '[Enter document body]')}</div>
            `;

            if ((tipoDoc === 'Tesis' || tipoDoc === 'Ensayo') && refs && refs.trim()) {
                body.innerHTML += `
                    <div class="mt-6 border-t border-slate-200 pt-3">
                        <h4 class="font-bold border-b border-slate-300 mb-2 text-slate-900 uppercase">${state.lang === 'es' ? 'REFERENCIAS BIBLIOGRÁFICAS' : 'BIBLIOGRAPHIC REFERENCES'}</h4>
                        <div class="whitespace-pre-line text-xs italic pl-4">${this.escapeHtml(refs)}</div>
                    </div>
                `;
            }
        }

        if (state.firmantesItems.length > 0) {
            let firmantesHtml = `
                <div class="mt-12 pt-6 border-t border-slate-200">
                    <h4 class="font-bold text-xs uppercase mb-8 text-center text-slate-700 tracking-wider">${state.lang === 'es' ? 'FIRMANTES / RESPONSABLES' : 'SIGNATORIES / RESPONSIBLE PARTIES'}</h4>
                    <div class="grid grid-cols-2 gap-8 text-center">
            `;

            for (let f of state.firmantesItems) {
                let cargoTrans = f.cargo || '';
                if (state.lang === 'en' && cargoTrans.trim()) cargoTrans = await window.EspochTranslation.translate(cargoTrans, 'en');
                firmantesHtml += `
                    <div class="flex flex-col items-center justify-end min-h-[80px]">
                        <div class="border-t border-slate-800 w-48 mb-1" aria-hidden="true"></div>
                        <p class="font-bold text-xs text-slate-900">${this.escapeHtml(f.nombre) || '-----------------------'}</p>
                        <p class="text-[11px] text-slate-600">${this.escapeHtml(cargoTrans)}</p>
                    </div>
                `;
            }
            firmantesHtml += `</div></div>`;
            body.innerHTML += firmantesHtml;
        }

        this.updateLogoLayout();
        if (window.WordCounter) window.WordCounter.update();
        if (window.ProgressTracker) window.ProgressTracker.update();
        if (window.DocumentStats) window.DocumentStats.update();
        if (window.QRGenerator) window.QRGenerator.update();
        if (window.AutoSave) window.AutoSave.save();
    },

    renderDocumentDebounced: null,

    getOrdenItems() { return state.ordenItems; },
    getFirmantesItems() { return state.firmantesItems; },

    // ---------- INICIALIZACIÓN ----------
    init() {
      const $ = (id) => document.getElementById(id);
      this.renderDocumentDebounced = this.debounce(this.renderDocument.bind(this), 250);

      $('meetingForm').addEventListener('submit', (e) => e.preventDefault());
      $('fecha').value = new Date().toISOString().split('T')[0];

      $('sedeSelect').addEventListener('change', () => this.onSedeChange());
      $('facultadSelect').addEventListener('change', () => this.onFacultadChange());
      $('carreraSelect').addEventListener('change', () => this.renderDocumentDebounced());
      $('tipoDocSelect').addEventListener('change', () => this.switchDocType());
      $('tipoSesion').addEventListener('change', () => this.renderDocumentDebounced());
      $('langSelect').addEventListener('change', (e) => this.changeLanguage(e.target.value));

      ['actaCodigo', 'periodoAcademico', 'memoPara', 'memoDe', 'memoAsunto', 'lugar', 'fecha', 'horaInicio', 'horaFin', 'convocatoria', 'desarrollo', 'asuntosVarios', 'horaCierre', 'referenciasText'].forEach((id) => {
        const el = $(id);
        if (el) el.addEventListener('input', this.renderDocumentDebounced);
      });

      const clearField = (btnId, fieldId) => { const b = $(btnId); if (b) b.addEventListener('click', () => { $(fieldId).value = ''; this.renderDocument(); }); };
      clearField('btnClearConvocatoria', 'convocatoria');
      clearField('btnClearAsuntos', 'asuntosVarios');
      clearField('btnClearRefs', 'referenciasText');

      $('btnAddOrden').addEventListener('click', () => this.addOrden());
      $('btnClearOrden').addEventListener('click', () => this.clearOrden());
      $('btnAddFirmante').addEventListener('click', () => this.addFirmante());
      $('btnClearFirmantes').addEventListener('click', () => this.clearFirmantes());
      $('btnPrintTop').addEventListener('click', () => window.print());

      document.querySelectorAll('[data-remove]').forEach((btn) => btn.addEventListener('click', (e) => this.removeImage(e.currentTarget.dataset.remove)));
      document.querySelectorAll('[data-hide]').forEach((btn) => btn.addEventListener('click', (e) => this.hideApartado(e.currentTarget.dataset.hide)));
      $('btnRestoreApartados').addEventListener('click', () => this.restoreApartados());
      $('fileHeaderImg').addEventListener('change', (e) => this.uploadImage(e, 'headerImg'));
      $('fileFacultyImg').addEventListener('change', (e) => this.uploadImage(e, 'facultyImg'));
      $('fileFooterImg').addEventListener('change', (e) => this.uploadImage(e, 'footerImg'));
      $('btnStartApp').addEventListener('click', () => this.start());

      // Módulos con interfaz propia en el formulario
      window.CitationHelper.init();
      window.ReferenceVerifier.init();
      window.VoiceRecorder.init();
      window.Drafts.init();

      this.onSedeChange();
      this.renderOrdenInputs();
      this.renderFirmantesInputs();
      this.renderDocument();

      // Logos: ancho en cm, modo de pie y exportación Word
      window.LogoManager.init();
      document.querySelectorAll('[data-logo]').forEach((inp) =>
        inp.addEventListener('input', () => window.LogoManager.setWidth(inp.dataset.logo, inp.value)));
      $('footerModeSelect').addEventListener('change', (e) => { window.LogoManager.footerMode = e.target.value; });
      $('btnExportWord').addEventListener('click', () =>
        window.exportWord().then(() => this.toast('Word generado.', 'success')).catch((e) => this.toast(e.message, 'error')));

      // Funciones complementarias (cada una es opcional: si su archivo no se carga, la app sigue funcionando)
      ['DarkMode', 'WordCounter', 'AutoSave', 'ProgressTracker', 'ZoomControl', 'GlobalSearch', 'Templates', 'TextToSpeech', 'QRGenerator', 'DocumentStats']
        .forEach((name) => { if (window[name] && window[name].init) window[name].init(); });

      console.log('%c✅ Generador ESPOCH cargado (v2 Premium).', 'color:#b91c1c;font-weight:bold;font-size:14px;');
    }
  };

  window.App = App;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => App.init());
  else App.init();
})();
