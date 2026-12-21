/* src/data/citations/ieee.js — DATOS ESTÁTICOS: plantillas y ejemplos de IEEE (numérico entre corchetes [n]).
 * Cada clave de "rules" corresponde a una opción del selector "Tipo de recurso" (index.html #tipoRecursoSelect).
 * Estos datos solo se LEEN (src/services/citation-service.js); las reglas de validación están en src/modules/citation-validator.js. */
(function () {
  'use strict';
  window.EspochData = window.EspochData || {};
  window.EspochData.citations = window.EspochData.citations || {};
  window.EspochData.citations.ieee = {
    "name": "IEEE",
    "rules": {
      "libros_impresos": {
        "template": "[1] N. Apellido, Título, xth ed. Ciudad: Editorial, Año.",
        "example": "[1] G. García Márquez, Cien años de soledad, 4th ed. Madrid: Cátedra, 2007."
      },
      "revista": {
        "template": "[1] N. Apellido, \"Título\", Revista, vol. X, no. Y, pp. xx-yy, mes, año.",
        "example": "[1] C. Sánchez, \"Modelado\", Rev. ESPOCH, vol. 12, no. 2, pp. 45-56, jun. 2024."
      },
      "libros_electronicos": {
        "template": "[1] N. Apellido, Título. Ciudad: Editorial, Año. Disponible en: URL.",
        "example": "[1] F. López, IA Aplicada. Riobamba: Editorial, 2023. Disponible en: https://repositorio.espoch.edu.ec"
      },
      "capitulos_libros": {
        "template": "[1] N. Apellido, \"Título\", en Libro, N. Editor, Ed. Ciudad: Editorial, Año, pp. xx-yy.",
        "example": "[1] A. Morales, \"Arquitectura\", en Avances, J. Benítez, Ed. Quito: Abya-Yala, 2024, pp. 110-135."
      },
      "diccionarios_enciclopedias": {
        "template": "[1] \"Término\", en Diccionario, xth ed. Ciudad: Editorial, Año, p. xx.",
        "example": "[1] \"Algoritmo\", en Diccionario, 23rd ed. Madrid: Espasa, 2014, p. 102."
      },
      "articulos_journals": {
        "template": "[1] N. Apellido and N. Apellido, \"Título\", Journal, vol. X, no. Y, pp. xx-yy, año, doi.",
        "example": "[1] L. Ramírez and M. Tapia, \"Optimización\", IEEE Trans, vol. 23, no. 1, pp. 78-86, 2025."
      },
      "articulos_prensa": {
        "template": "[1] N. Apellido, \"Título\", Periódico, p. xx, mes dd, año.",
        "example": "[1] P. Vega, \"Tendencias\", El Comercio, p. 14, mayo 12, 2026."
      },
      "revistas_divulgacion": {
        "template": "[1] N. Apellido, \"Título\", Revista, no. xx, pp. yy-zz, mes año.",
        "example": "[1] R. Mendoza, \"Cuántica\", Invest. Cienc., no. 520, pp. 32-39, mar. 2026."
      },
      "paginas_web": {
        "template": "[1] \"Título\", Sitio, año. Disponible en: URL. [Accedido: dd-mes-aaaa].",
        "example": "[1] \"Estatuto\", ESPOCH, 2026. Disponible en: https://www.espoch.edu.ec. [Accedido: 10-sep-2026]."
      },
      "articulos_blogs": {
        "template": "[1] N. Apellido, \"Título\", Blog, dd-mes-aaaa. Disponible en: URL.",
        "example": "[1] K. Zambrano, \"Buenas prácticas\", Blog ESPOCH, 18-ene-2026. Disponible en: https://blogs.espoch.edu.ec"
      },
      "material_audiovisual": {
        "template": "[1] Canal. \"Título\". Video, año. Disponible en: URL.",
        "example": "[1] ESPOCH. \"Tutorial NoSQL\". Video, 2025. Disponible en: https://youtube.com"
      },
      "documentos_legales": {
        "template": "[1] Título de la Ley, No. Oficial, País, Año.",
        "example": "[1] Ley Orgánica de Educación Superior, Registro Oficial 298, Ecuador, 2010."
      },
      "informes_literatura_gris": {
        "template": "[1] N. Apellido, \"Título\", Entidad, Ciudad, Rep. No. xxx, Año.",
        "example": "[1] Dir. Investigación ESPOCH, \"Informe anual\", ESPOCH, Riobamba, Rep. DGI-2025-04, 2025."
      },
      "trabajos_academicos": {
        "template": "[1] N. Apellido, \"Título\", Tesis, ESPOCH, Riobamba, Año.",
        "example": "[1] D. Parra, \"Sistema automatizado\", Tesis, ESPOCH, Riobamba, 2026."
      }
    }
  };
})();
