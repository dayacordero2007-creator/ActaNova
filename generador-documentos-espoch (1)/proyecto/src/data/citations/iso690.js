/* src/data/citations/iso690.js — DATOS ESTÁTICOS: plantillas y ejemplos de ISO 690 (sistema autor-fecha / numérico; apellidos en MAYÚSCULAS).
 * Cada clave de "rules" corresponde a una opción del selector "Tipo de recurso" (index.html #tipoRecursoSelect).
 * Estos datos solo se LEEN (src/services/citation-service.js); las reglas de validación están en src/modules/citation-validator.js. */
(function () {
  'use strict';
  window.EspochData = window.EspochData || {};
  window.EspochData.citations = window.EspochData.citations || {};
  window.EspochData.citations.iso690 = {
    "name": "ISO 690",
    "rules": {
      "libros_impresos": {
        "template": "APELLIDO(S), Nombre. Título. Edición. Lugar: Editorial, Año.",
        "example": "GARCÍA MÁRQUEZ, Gabriel. Cien años de soledad. 4a ed. Madrid: Cátedra, 2007."
      },
      "revista": {
        "template": "APELLIDO(S), Nombre. Título del artículo. Revista. Año, vol. X, no. Y, pp. xx-yy.",
        "example": "SÁNCHEZ, Carlos. Modelado de procesos. Revista ESPOCH. 2024, vol. 12, no. 2, pp. 45-56."
      },
      "libros_electronicos": {
        "template": "APELLIDO(S), Nombre. Título [en línea]. Lugar: Editorial, Año [consulta: dd-mm-aaaa]. Disponible en: <URL>.",
        "example": "LÓPEZ, Fernando. IA Aplicada [en línea]. Riobamba: Editorial Politécnica, 2023 [consulta: 15-09-2026]. Disponible en: <https://repositorio.espoch.edu.ec>."
      },
      "capitulos_libros": {
        "template": "APELLIDO(S), Nombre. Título del capítulo. En: APELLIDO(S), Nombre (ed.). Título del libro. Lugar: Editorial, Año, pp. xx-yy.",
        "example": "MORALES, Andrea. Arquitectura de microservicios. En: BENÍTEZ, Jorge (ed.). Avances en Computación. Quito: Abya-Yala, 2024, pp. 110-135."
      },
      "diccionarios_enciclopedias": {
        "template": "AUTOR. Término. En: Título del diccionario. Edición. Lugar: Editorial, Año, pp. xx.",
        "example": "REAL ACADEMIA ESPAÑOLA. Algoritmo. En: Diccionario de la lengua española. 23a ed. Madrid: Espasa, 2014, p. 102."
      },
      "articulos_journals": {
        "template": "APELLIDO(S), Nombre. Título. Journal [en línea]. Año, vol. X, no. Y, pp. xx-yy [consulta: dd-mm-aaaa]. DOI.",
        "example": "RAMÍREZ, Luis y TAPIA, Mario. Optimización de redes. IEEE Latin America Transactions [en línea]. 2025, vol. 23, no. 1, pp. 78-86 [consulta: 20-08-2026]."
      },
      "articulos_prensa": {
        "template": "APELLIDO(S), Nombre. Título. Periódico. dd mes aaaa, pp. xx.",
        "example": "VEGA, Patricia. Nuevas tendencias. El Comercio. 12 mayo 2026, p. 14."
      },
      "revistas_divulgacion": {
        "template": "APELLIDO(S), Nombre. Título. Revista. mes-año, no. xx, pp. yy-zz.",
        "example": "MENDOZA, Roberto. La revolución cuántica. Investigación y Ciencia. marzo 2026, no. 520, pp. 32-39."
      },
      "paginas_web": {
        "template": "AUTOR. Título [en línea]. Sitio, Año [consulta: dd-mm-aaaa]. Disponible en: <URL>.",
        "example": "ESPOCH. Estatuto [en línea]. ESPOCH, 2026 [consulta: 10-09-2026]. Disponible en: <https://www.espoch.edu.ec/normativa>."
      },
      "articulos_blogs": {
        "template": "APELLIDO(S), Nombre. Título. Blog [en línea]. dd mes aaaa. Disponible en: <URL>.",
        "example": "ZAMBRANO, Kevin. Buenas prácticas. Blog ESPOCH [en línea]. 18 enero 2026. Disponible en: <https://blogs.espoch.edu.ec>."
      },
      "material_audiovisual": {
        "template": "AUTOR. Título [video]. Plataforma, Año. Disponible en: <URL>.",
        "example": "ESPOCH. Tutorial NoSQL [video]. YouTube, 2025. Disponible en: <https://youtube.com/espoch123>."
      },
      "documentos_legales": {
        "template": "PAÍS. Título de la Ley. Publicación Oficial. dd mes aaaa, no. xx.",
        "example": "ECUADOR. Ley Orgánica de Educación Superior (LOES). Registro Oficial Suplemento. 12 octubre 2010, no. 298."
      },
      "informes_literatura_gris": {
        "template": "AUTOR. Título del informe. Lugar: Organización, Año. No. xxx.",
        "example": "DIRECCIÓN DE INVESTIGACIÓN ESPOCH. Informe anual. Riobamba: ESPOCH, 2025. No. DGI-2025-04."
      },
      "trabajos_academicos": {
        "template": "APELLIDO(S), Nombre. Título [tesis]. Lugar: ESPOCH, Año.",
        "example": "PARRA, Danilo. Sistema automatizado [tesis de grado]. Riobamba: ESPOCH, 2026."
      }
    }
  };
})();
