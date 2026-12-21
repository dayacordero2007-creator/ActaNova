/* src/data/document-templates.js — DATOS ESTÁTICOS: plantillas rápidas (botones [data-template] de index.html).
 * Se aplican con src/modules/templates.js. Campos admitidos: tipoDoc, tipoSesion, convocatoria, desarrollo, memoAsunto, ordenItems. */
(function () {
  'use strict';
  window.EspochData = window.EspochData || {};
  window.EspochData.documentTemplates = {
      consejo: {
          tipoDoc: 'Acta', tipoSesion: 'Ordinaria',
          convocatoria: 'Convocatoria a sesión ordinaria del Consejo de Carrera',
          desarrollo: 'Se reúne el Consejo de Carrera para tratar asuntos académicos.\n\n1. Análisis del rendimiento académico.\n2. Aprobación de sílabos.\n3. Designación de tribunales de tesis.\n\nSe acuerda por unanimidad aprobar los puntos tratados.',
          ordenItems: ['Constatación del quórum.', 'Lectura y aprobación del orden del día.', 'Análisis del rendimiento académico.', 'Aprobación de sílabos.', 'Designación de tribunales.']
      },
      solicitud: {
          tipoDoc: 'Memorando',
          memoAsunto: 'Solicitud de autorización para evento académico',
          desarrollo: 'Por medio del presente, solicito autorización para la realización del evento académico planificado.\n\nDetalles:\n- Fecha: por confirmar\n- Lugar: Auditorio Principal ESPOCH\n- Participantes: Estudiantes y docentes\n\nAgradezco su atención.'
      },
      grado: {
          tipoDoc: 'Acta', tipoSesion: 'Extraordinaria',
          convocatoria: 'Ceremonia de incorporación de nuevos profesionales',
          desarrollo: 'Se procede a la ceremonia de incorporación de los nuevos profesionales que han cumplido con todos los requisitos académicos.\n\nSe felicita a los graduados por su dedicación y esfuerzo.',
          ordenItems: ['Instalación del acto.', 'Lectura del acta de grado.', 'Toma de juramento.', 'Entrega de títulos.', 'Clausura.']
      },
      informe: {
          tipoDoc: 'Resumen',
          desarrollo: 'INFORME DE ACTIVIDADES\n\nPeriodo: ______\n\n1. ACTIVIDADES REALIZADAS:\n- Actividad 1\n- Actividad 2\n\n2. RESULTADOS:\n______\n\n3. CONCLUSIONES:\n______'
      }
  };
})();
