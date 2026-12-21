# Diagnóstico, reorganización y registro de correcciones

## A. Diagnóstico técnico (estado inicial)
Proyecto de **16 archivos** (≈1,2 MB; 858 KB son la librería `docx`). Sitio estático sin base de datos.

| Archivo original | Líneas | Función | Problema |
|---|---|---|---|
| `index.html` | 727 | Interfaz completa | Correcto; 9 scripts sin estructura |
| `js/script.js` | **1594** | Todo: config Tailwind, estructura académica, **5 normas de citación**, i18n, plantillas, Crossref, validación, voz, borradores, formulario, 10 módulos | Archivo monolítico; datos mezclados con lógica |
| `modules/assistant.js` | 273 | Base de conocimiento + coincidencia + interfaz + CSS | Datos y UI juntos |
| `modules/assistant-brain.js` | 166 | Fichas de documentos + lógica + Wikipedia + IA en nube | Datos, lógica y red juntos |
| `modules/assistant-experto.js` | 63 | Conocimiento experto (solo datos) | Registrado como "módulo" |
| `modules/logos.js`, `export-word.js`, `cursor-fx.js`, `assistant-config.js` | | Logos, Word, cursor, configuración | Bien enfocados |
| `backend/worker.js` | 35 | Worker → API de Claude | CORS abierto por defecto, sin validación |
| `sw.js`, `manifest.webmanifest`, `css/styles.css`, `vendor/docx.umd.js` | | PWA, estilos, librería | Correctos |
| `LEEME-*.md` | | Notas de prueba y backend | Sin README general, `.gitignore` ni estructura |

**Bases de datos y fuentes:** no existe ninguna base de datos real. Hay datos estáticos (JS), localStorage y 4 servicios externos (ver `fuentes-de-datos.md`). Las normas APA/IEEE/ISO 690/Vancouver/Chicago estaban como un objeto de 80 líneas dentro de `script.js`, y sus reglas de validación mezcladas en el formulario.

### Errores encontrados
1. **Crossref, búsqueda por texto (alto):** la API devuelve `message.items[]`, pero el código leía `message` como si fuera el registro → tarjetas "Sin título / Autor no especificado", puntaje siempre 50 y **toda referencia sin DOI figuraba como "Verificada"**.
2. **Extracción de título (medio):** la expresión regular tenía comillas rectas duplicadas; los títulos entre comillas tipográficas “…” no se detectaban.
3. **Sin Tailwind CDN, la aplicación entera se caía (alto):** `tailwind.config = …` al inicio de `script.js` lanzaba `ReferenceError` si el CDN no cargaba (sin internet/bloqueo).
4. **XSS por autoescritura (medio):** la búsqueda global (Ctrl+K) insertaba como HTML el texto de los campos; el DOI de Crossref iba sin escapar en un `href`.
5. **`localStorage` sin protección (medio):** el modo oscuro lanzaba excepción en modo privado/almacenamiento bloqueado.
6. **Worker inseguro (alto):** sin `ALLOWED_ORIGIN` aceptaba cualquier origen (cualquiera podía gastar la API); sin validación del cuerpo; devolvía 200 vacío ante errores.
7. **Rendimiento/robustez (bajo):** Crossref lanzaba todas las consultas a la vez (límite de tasa); reintentaba errores 400; sin `favicon`; el SW cacheaba las traducciones.
8. **Documentado, no cambiado:** el autoguardado no se restaura; Tailwind CDN no es para producción; la traducción usa un endpoint no oficial.

No se detectaron archivos duplicados ni huérfanos, ni claves expuestas. `docx.umd.js` está presente (el respaldo CDN existe pero no era necesario).

## B. Informe de reorganización
| Origen | Destino | Acción |
|---|---|---|
| `js/script.js` (1594 l.) | `src/app.js` (≈440 l.) | **Dividido**: queda solo el núcleo |
| ↳ config Tailwind | `src/config/tailwind-config.js` | Movido (+ protección) |
| ↳ `academicStructure` | `src/data/academic-structure.js` | Movido (datos) |
| ↳ `citationDatabase` | `src/data/citations/{iso690,apa,ieee,vancouver,chicago}.js` | **Dividido** en 5 (extracción mecánica, contenido idéntico) |
| ↳ `i18n`, `autoTranslations` | `src/data/i18n.js` | Movido |
| ↳ `Templates.data` | `src/data/document-templates.js` | Movido; lógica → `src/modules/templates.js` |
| ↳ traducción | `src/services/translation-service.js` | Movido a servicio |
| ↳ Crossref (metadatos, fetch, puntaje) | `src/services/crossref-service.js` | Movido, **corregido** y sin DOM |
| ↳ tarjetas/progreso Crossref | `src/modules/reference-verifier.js` | Movido (interfaz) |
| ↳ reglas de validación de citas | `src/modules/citation-validator.js` | Movido (lógica pura) |
| ↳ norma activa, ejemplo, insertar | `src/modules/citation-helper.js` | Movido (interfaz) |
| ↳ voz | `src/modules/voice-recorder.js` | Movido |
| ↳ borradores / autoguardado | `src/modules/drafts.js`, `autosave.js` | Movido |
| ↳ DarkMode, WordCounter, ProgressTracker, ZoomControl, GlobalSearch, TextToSpeech, QRGenerator, DocumentStats | `src/modules/ui/*.js` | Movido (1 archivo c/u) |
| — | `src/services/storage-service.js`, `citation-service.js`, `config/app-config.js` | **Nuevos** (necesarios para separar responsabilidades) |
| `modules/assistant.js` | `src/modules/assistant/assistant.js` + `src/data/assistant/platform-kb.js` | Dividido (datos / lógica+UI) |
| `modules/assistant-brain.js` | `src/modules/assistant/assistant-brain.js` + `src/data/assistant/document-sheets.js`; Wikipedia y nube → `src/services/` | Dividido |
| `modules/assistant-experto.js` | `src/data/assistant/expert-knowledge.js` (+ `sources.js` para enlaces repetidos) | Movido (DRY) |
| `modules/logos.js`, `export-word.js`, `cursor-fx.js` | `src/modules/` | Conservados sin cambios |
| `modules/assistant-config.js` | `src/config/assistant-config.js` | Conservado |
| `backend/worker.js` | `backend/worker.js` | **Modificado** (seguridad) + `package.json`, ejemplos de configuración |
| `LEEME-BACKEND.md` | `backend/README.md` | Reescrito |
| `LEEME-PRUEBAS.md` | `README.md` + `docs/pruebas.md` | Contenido absorbido (limitaciones conservadas); archivo retirado tras revisar que ningún archivo lo referencia |
| `index.html`, `sw.js`, `css/`, `vendor/`, `manifest` | misma ubicación | `index.html`: nuevas rutas; `sw.js`: nueva lista y v8 |
| — | `README.md`, `.gitignore`, `package.json`, `docs/`, `tests/` | **Nuevos** |

No se añadieron frameworks ni dependencias de ejecución. Se conservó el diseño: `css/styles.css` y el HTML de `index.html` no cambiaron (salvo scripts y favicon). Se mantienen scripts clásicos (no módulos ES) para no romper el uso local ni el Service Worker; el costo es mantener el orden de carga y 41 peticiones (aceptable con HTTP/2 y precaché).

## C. Registro de correcciones
| # | Corrección | Dónde |
|---|---|---|
| 1 | Búsqueda Crossref lee `message.items`, elige el mejor candidato y exige ≥ 40 % para marcar "encontrada" (umbral configurable) | `crossref-service.js` |
| 2 | Título entre “…” «…» "…" | `crossref-service.js` |
| 3 | DOI: se quitan `)` sobrantes, se conservan balanceados | `crossref-service.js` |
| 4 | Crossref: máx. 3 consultas simultáneas, no reintentar 4xx (excepto 429), `mailto` opcional, un fallo no tumba el lote, aviso si todo falla | servicio + verificador |
| 5 | Tailwind CDN ausente ya no rompe la app | `tailwind-config.js` |
| 6 | Escape HTML en búsqueda global y en el `href` del DOI | `global-search.js`, `reference-verifier.js` |
| 7 | localStorage seguro y claves centralizadas; aviso real si el borrador no se pudo guardar | `storage-service.js`, `drafts.js` |
| 8 | Worker: origen obligatorio (falla cerrado), validación, límites, tiempo límite, 502 genérico | `backend/worker.js` |
| 9 | Traducción: verifica `response.ok`; el SW no cachea el traductor | servicio, `sw.js` |
| 10 | Favicon; `.gitignore` con secretos; README y guías | raíz |

**Versión a conservar (publicada vs. ZIP):** no pude acceder a la página publicada, por lo que no puedo afirmar diferencias. Recomendación: conservar este proyecto como base; si la versión publicada tiene algo que el ZIP no (p. ej. archivos de `vendor/` o funciones nuevas), compáralas con `diff -r` o la vista de comparación de GitHub tras subir el ZIP.
