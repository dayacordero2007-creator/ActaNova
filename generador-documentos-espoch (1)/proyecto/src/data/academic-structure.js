/* src/data/academic-structure.js — DATOS ESTÁTICOS (no es una base de datos)
 * Sedes, facultades y carreras de la ESPOCH que alimentan los <select> del formulario.
 * Para agregar una carrera: añádela al arreglo correspondiente. No requiere tocar lógica. */
(function () {
  'use strict';
  window.EspochData = window.EspochData || {};
  window.EspochData.academicStructure = {
      "MATRIZ - RIOBAMBA": {
          hasFacultades: true,
          facultades: {
              "Facultad de Administración de Empresas": ["Administración de Empresas","Finanzas","Marketing","Contabilidad y Auditoría","Gestión del Transporte","Economía y Comercio","Derecho","Gestión de la Inteligencia de los Negocios"],
              "Facultad de Ciencias": ["Ingeniería Química","Química","Ingeniería Ambiental","Bioquímica y Farmacia","Estadística","Matemática","Física"],
              "Facultad de Ciencias Pecuarias": ["Ingeniería en Zootecnia","Agroindustria","Veterinaria"],
              "Facultad de Informática y Electrónica": ["Diseño Gráfico","Electrónica y Automatización","Electrónica","Telecomunicaciones y Redes","Ingeniería en Software","Ingeniería en Tecnologías de la Información","Ingeniería Telemática","Ingeniería Eléctrica"],
              "Facultad de Mecánica": ["Ingeniería Mecánica","Ingeniería Industrial","Ingeniería en Mantenimiento Industrial","Ingeniería Automotriz"],
              "Facultad de Recursos Naturales": ["Agronomía","Ingeniería Forestal","Turismo","Recursos Naturales Renovables","Ingeniería en Minas","Ingeniería en Geomática","Ingeniería en Geología Ambiental"],
              "Facultad de Salud Pública": ["Promoción de la Salud","Medicina","Nutrición y Dietética","Gastronomía"]
          }
      },
      "SEDE ORELLANA": { hasFacultades: false, carreras: ["Ingeniería en Tecnologías de la Información","Ingeniería en Zootecnia","Derecho","Ingeniería Ambiental","Agronomía","Turismo"] },
      "SEDE MORONA SANTIAGO": { hasFacultades: false, carreras: ["Ingeniería en Tecnologías de la Información","Ingeniería en Minas","Ingeniería en Zootecnia","Ingeniería Ambiental","Contabilidad y Auditoría","Derecho"] }
  };
})();
