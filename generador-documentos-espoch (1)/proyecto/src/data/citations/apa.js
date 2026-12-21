/* src/data/citations/apa.js — DATOS ESTÁTICOS: plantillas y ejemplos de APA 7.ª edición (autor-fecha; año entre paréntesis).
 * Cada clave de "rules" corresponde a una opción del selector "Tipo de recurso" (index.html #tipoRecursoSelect).
 * Estos datos solo se LEEN (src/services/citation-service.js); las reglas de validación están en src/modules/citation-validator.js. */
(function () {
  'use strict';
  window.EspochData = window.EspochData || {};
  window.EspochData.citations = window.EspochData.citations || {};
  window.EspochData.citations.apa = {
    "name": "APA 7ª",
    "rules": {
      "libros_impresos": {
        "template": "Apellido, N. (Año). Título (Edición). Editorial.",
        "example": "García Márquez, G. (2007). Cien años de soledad (4.ª ed.). Cátedra."
      },
      "revista": {
        "template": "Apellido, N. (Año). Título. Revista, vol(núm), pp-pp.",
        "example": "Sánchez, C. (2024). Modelado de procesos. Revista ESPOCH, 12(2), 45-56."
      },
      "libros_electronicos": {
        "template": "Apellido, N. (Año). Título. Editorial. URL",
        "example": "López, F. (2023). IA Aplicada. Editorial Politécnica. https://doi.org/10.1234"
      },
      "capitulos_libros": {
        "template": "Apellido, N. (Año). Título del capítulo. En N. Editor (Ed.), Título (pp. xx-yy). Editorial.",
        "example": "Morales, A. (2024). Arquitectura. En J. Benítez (Ed.), Avances (pp. 110-135). Abya-Yala."
      },
      "diccionarios_enciclopedias": {
        "template": "RAE. (Año). Término. En Diccionario. Recuperado de URL",
        "example": "RAE. (2024). Algoritmo. En Diccionario de la lengua española. Recuperado de https://dle.rae.es"
      },
      "articulos_journals": {
        "template": "Apellido, N., & Apellido, N. (Año). Título. Journal, vol(núm), pp-pp. DOI",
        "example": "Ramírez, L., & Tapia, M. (2025). Optimización. IEEE Trans, 23(1), 78-86. https://doi.org/10.1109"
      },
      "articulos_prensa": {
        "template": "Apellido, N. (Año, dd de mes). Título. Periódico, pp.",
        "example": "Vega, P. (2026, 12 de mayo). Tendencias. El Comercio, p. 14."
      },
      "revistas_divulgacion": {
        "template": "Apellido, N. (Año, mes). Título. Revista, vol(núm), pp-pp.",
        "example": "Mendoza, R. (2026, marzo). Computación cuántica. Investigación y Ciencia, 520, 32-39."
      },
      "paginas_web": {
        "template": "Autor. (Año, dd de mes). Título. Sitio. URL",
        "example": "ESPOCH. (2026). Estatuto. ESPOCH. https://www.espoch.edu.ec/normativa"
      },
      "articulos_blogs": {
        "template": "Apellido, N. (Año, dd de mes). Título. Blog. URL",
        "example": "Zambrano, K. (2026, 18 de enero). Buenas prácticas. Blog ESPOCH. https://blogs.espoch.edu.ec"
      },
      "material_audiovisual": {
        "template": "Canal. (Año, dd de mes). Título [Video]. Plataforma. URL",
        "example": "ESPOCH. (2025, 10 de octubre). Tutorial NoSQL [Video]. YouTube. https://youtube.com"
      },
      "documentos_legales": {
        "template": "Nombre de la Ley, No. Registro (Año).",
        "example": "Ley Orgánica de Educación Superior, Registro Oficial Suplemento 298 (2010)."
      },
      "informes_literatura_gris": {
        "template": "Autor. (Año). Título (Informe No. xxx). Editorial. URL",
        "example": "Dirección de Investigación ESPOCH. (2025). Informe anual (Informe No. DGI-2025-04). ESPOCH."
      },
      "trabajos_academicos": {
        "template": "Apellido, N. (Año). Título [Tesis, Institución]. Repositorio. URL",
        "example": "Parra, D. (2026). Sistema automatizado [Tesis, ESPOCH]. Repositorio. https://repositorio.espoch.edu.ec"
      }
    }
  };
})();
