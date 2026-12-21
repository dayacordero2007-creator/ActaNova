/* src/data/citations/chicago.js — DATOS ESTÁTICOS: plantillas y ejemplos de Chicago (autor-fecha / notas).
 * Cada clave de "rules" corresponde a una opción del selector "Tipo de recurso" (index.html #tipoRecursoSelect).
 * Estos datos solo se LEEN (src/services/citation-service.js); las reglas de validación están en src/modules/citation-validator.js. */
(function () {
  'use strict';
  window.EspochData = window.EspochData || {};
  window.EspochData.citations = window.EspochData.citations || {};
  window.EspochData.citations.chicago = {
    "name": "Chicago",
    "rules": {
      "libros_impresos": {
        "template": "Apellido, Nombre. Año. Título. Edición. Lugar: Editorial.",
        "example": "García Márquez, Gabriel. 2007. Cien años de soledad. Madrid: Cátedra."
      },
      "revista": {
        "template": "Apellido, Nombre. Año. «Título». Revista vol (núm): pp-pp.",
        "example": "Sánchez, Carlos. 2024. «Modelado». Revista ESPOCH 12 (2): 45-56."
      },
      "libros_electronicos": {
        "template": "Apellido, Nombre. Año. Título. Lugar: Editorial. URL.",
        "example": "López, Fernando. 2023. IA Aplicada. Riobamba: Editorial. https://doi.org/10.1234."
      },
      "capitulos_libros": {
        "template": "Apellido, Nombre. Año. «Título». En Libro, editado por N., pp-pp. Lugar: Editorial.",
        "example": "Morales, Andrea. 2024. «Arquitectura». En Avances, editado por Jorge Benítez, 110-135. Quito: Abya-Yala."
      },
      "diccionarios_enciclopedias": {
        "template": "Diccionario. Año. s.v. «Término». Edición. Lugar: Editorial.",
        "example": "Diccionario de la lengua española. 2014. s.v. «Algoritmo». 23a ed. Madrid: Espasa."
      },
      "articulos_journals": {
        "template": "Apellido, Nombre, y Nombre Apellido. Año. «Título». Journal vol (núm): pp-pp.",
        "example": "Ramírez, Luis, y Mario Tapia. 2025. «Optimización». IEEE Trans 23 (1): 78-86."
      },
      "articulos_prensa": {
        "template": "Apellido, Nombre. Año. «Título». Periódico, dd de mes.",
        "example": "Vega, Patricia. 2026. «Tendencias». El Comercio, 12 de mayo."
      },
      "revistas_divulgacion": {
        "template": "Apellido, Nombre. Año. «Título». Revista, mes.",
        "example": "Mendoza, Roberto. 2026. «Cuántica». Investigación y Ciencia, marzo."
      },
      "paginas_web": {
        "template": "Autor. Año. «Título». Sitio. Accedido. URL.",
        "example": "ESPOCH. 2026. «Estatuto». ESPOCH. Accedido el 10 de septiembre. https://www.espoch.edu.ec."
      },
      "articulos_blogs": {
        "template": "Apellido, Nombre. Año. «Título». Blog, dd de mes. URL.",
        "example": "Zambrano, Kevin. 2026. «Buenas prácticas». Blog ESPOCH, 18 de enero. https://blogs.espoch.edu.ec."
      },
      "material_audiovisual": {
        "template": "Autor. Año. «Título». Video, duración. URL.",
        "example": "ESPOCH. 2025. «Tutorial NoSQL». Video de YouTube, 45 min. https://youtube.com."
      },
      "documentos_legales": {
        "template": "País. Año. Ley. Publicación Oficial No. xx, dd de mes.",
        "example": "Ecuador. 2010. Ley Orgánica de Educación Superior. Registro Oficial 298, 12 de octubre."
      },
      "informes_literatura_gris": {
        "template": "Autor. Año. Informe. No. xxx. Lugar: Organización.",
        "example": "Dir. Investigación ESPOCH. 2025. Informe anual. DGI-2025-04. Riobamba: ESPOCH."
      },
      "trabajos_academicos": {
        "template": "Apellido, Nombre. Año. «Título». Tesis, ESPOCH.",
        "example": "Parra, Danilo. 2026. «Sistema automatizado». Tesis, ESPOCH."
      }
    }
  };
})();
