/* src/data/i18n.js — DATOS ESTÁTICOS: textos de interfaz (ES/EN) y traducción de valores fijos de selectores.
 * Las claves de "strings" corresponden a atributos data-i18n de index.html. */
(function () {
  'use strict';
  window.EspochData = window.EspochData || {};
  window.EspochData.i18n = {
    strings: {
      es: { appTitle:"Generador de Documentos", btnSave:"Guardar Borrador", btnLoad:"Cargar Borrador", btnPdf:"Imprimir / Guardar PDF", formTitle:"Datos del Documento", lblSede:"Sede / Campus", lblCarrera:"Carrera", lblTipoDoc:"Tipo de Documento", lblCodigo:"Código / N.°", lblPeriodo:"Periodo Académico", lblPara:"Para (Destinatario)", lblDe:"De (Remitente)", lblAsunto:"Asunto", lblTipoSesion:"Tipo de Sesión", lblLugar:"Lugar", lblFecha:"Fecha", lblHoraInicio:"Hora Inicio", lblHoraFin:"Hora Fin", lblConvocatoria:"Convocatoria (Oficio Nro.)", lblOrdenDia:"1. Orden del Día", btnAddPoint:"+ Agregar Punto", lblCuerpoDoc:"2. Desarrollo / Contenido", lblAsuntosVarios:"3. Asuntos Varios", lblHoraCierre:"4. Hora Cierre de la Reunión", lblReferencias:"Referencias Bibliográficas", lblHelperTitle:"Mini-Ayudante de Normas y Citas", lblFirmantes:"5. Firmantes / Responsables", btnAddFirmante:"+ Agregar Firmante", hdrInstitution:"ESCUELA SUPERIOR POLITÉCNICA DE CHIMBORAZO", hdrCarreraPrefix:"CARRERA DE " },
      en: { appTitle:"Document Generator", btnSave:"Save Draft", btnLoad:"Load Draft", btnPdf:"Print / Save PDF", formTitle:"Document Information", lblSede:"Campus", lblCarrera:"Degree Program", lblTipoDoc:"Document Type", lblCodigo:"Code / No.", lblPeriodo:"Academic Period", lblPara:"To (Recipient)", lblDe:"From (Sender)", lblAsunto:"Subject", lblTipoSesion:"Session Type", lblLugar:"Location", lblFecha:"Date", lblHoraInicio:"Start Time", lblHoraFin:"End Time", lblConvocatoria:"Meeting Notice No.", lblOrdenDia:"1. Agenda", btnAddPoint:"+ Add Item", lblCuerpoDoc:"2. Content", lblAsuntosVarios:"3. Other Business", lblHoraCierre:"4. Adjournment Time", lblReferencias:"References", lblHelperTitle:"Citation Helper", lblFirmantes:"5. Signatories", btnAddFirmante:"+ Add Signatory", hdrInstitution:"POLYTECHNIC HIGHER SCHOOL OF CHIMBORAZO", hdrCarreraPrefix:"DEPARTMENT OF " }
    },
    autoTranslations: { "Ordinaria":"Ordinary","Extraordinaria":"Extraordinary","Acta":"Minutes of Meeting","Memorando":"Memorandum","Resumen":"Abstract","Tesis":"Thesis","Ensayo":"Essay","Laboratorio 02":"Laboratory 02" }
  };
})();
