/* src/data/citations/vancouver.js — DATOS ESTÁTICOS: plantillas y ejemplos de Vancouver (numérico; sin coma entre apellido e inicial).
 * Cada clave de "rules" corresponde a una opción del selector "Tipo de recurso" (index.html #tipoRecursoSelect).
 * Estos datos solo se LEEN (src/services/citation-service.js); las reglas de validación están en src/modules/citation-validator.js. */
(function () {
  'use strict';
  window.EspochData = window.EspochData || {};
  window.EspochData.citations = window.EspochData.citations || {};
  window.EspochData.citations.vancouver = {
    "name": "Vancouver",
    "rules": {
      "libros_impresos": {
        "template": "1. Apellido N. Título. xª ed. Lugar: Editorial; Año.",
        "example": "1. García Márquez G. Cien años de soledad. 4ª ed. Madrid: Cátedra; 2007."
      },
      "revista": {
        "template": "1. Apellido N. Título. Revista. Año;vol(núm):pp-pp.",
        "example": "1. Sánchez C. Modelado. Rev ESPOCH. 2024;12(2):45-56."
      },
      "libros_electronicos": {
        "template": "1. Apellido N. Título [Internet]. Lugar: Editorial; Año [citado dd mes aaaa]. Disponible en: URL.",
        "example": "1. López F. IA Aplicada [Internet]. Riobamba: Editorial; 2023 [citado 15 sep 2026]. Disponible en: https://repositorio.espoch.edu.ec"
      },
      "capitulos_libros": {
        "template": "1. Apellido N. Título. En: Editor N, editor. Libro. Lugar: Editorial; Año. p. xx-yy.",
        "example": "1. Morales A. Arquitectura. En: Benítez J, editor. Avances. Quito: Abya-Yala; 2024. p. 110-135."
      },
      "diccionarios_enciclopedias": {
        "template": "1. Diccionario. Término. Lugar: Editorial; Año. p. xx.",
        "example": "1. Diccionario de la lengua española. Algoritmo. Madrid: Espasa; 2014. p. 102."
      },
      "articulos_journals": {
        "template": "1. Apellido N, Apellido N. Título. Journal. Año;vol(núm):pp-pp. doi.",
        "example": "1. Ramírez L, Tapia M. Optimización. IEEE Trans. 2025;23(1):78-86. doi:10.1109."
      },
      "articulos_prensa": {
        "template": "1. Apellido N. Título. Periódico. dd mes aaaa;p. xx.",
        "example": "1. Vega P. Tendencias. El Comercio. 12 may 2026;p. 14."
      },
      "revistas_divulgacion": {
        "template": "1. Apellido N. Título. Revista. mes año;núm:pp-pp.",
        "example": "1. Mendoza R. Cuántica. Invest Cienc. mar 2026;520:32-39."
      },
      "paginas_web": {
        "template": "1. Autor. Título [Internet]. Sede: Publicador; Año [citado]. Disponible en: URL.",
        "example": "1. ESPOCH. Estatuto [Internet]. Riobamba: ESPOCH; 2026 [citado 10 sep 2026]. Disponible en: https://www.espoch.edu.ec"
      },
      "articulos_blogs": {
        "template": "1. Apellido N. Título. Blog [Internet]. dd mes aaaa. Disponible en: URL.",
        "example": "1. Zambrano K. Buenas prácticas. Blog ESPOCH [Internet]. 18 ene 2026. Disponible en: https://blogs.espoch.edu.ec"
      },
      "material_audiovisual": {
        "template": "1. Autor. Título [video]. Plataforma; Año. Disponible en: URL.",
        "example": "1. ESPOCH. Tutorial NoSQL [video]. YouTube; 2025. Disponible en: https://youtube.com"
      },
      "documentos_legales": {
        "template": "1. País. Ley. Registro Oficial No. xx (dd-mm-aaaa).",
        "example": "1. Ecuador. Ley Orgánica de Educación Superior. Registro Oficial 298 (12-10-2010)."
      },
      "informes_literatura_gris": {
        "template": "1. Autor. Informe. Lugar: Organización; Año. Informe No.: xxx.",
        "example": "1. Dir. Investigación ESPOCH. Informe anual. Riobamba: ESPOCH; 2025. Informe No.: DGI-2025-04."
      },
      "trabajos_academicos": {
        "template": "1. Apellido N. Título [tesis]. Riobamba: ESPOCH; Año.",
        "example": "1. Parra D. Sistema automatizado [tesis]. Riobamba: ESPOCH; 2026."
      }
    }
  };
})();
