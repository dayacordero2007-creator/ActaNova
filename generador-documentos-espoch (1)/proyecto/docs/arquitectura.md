# Arquitectura

Sitio estático con scripts clásicos (sin bundler ni módulos ES), para que funcione en GitHub Pages y con cualquier servidor estático.
Los módulos se comunican por objetos globales explícitos. Cada archivo se registra en `index.html` **en este orden** (importa):

1. `src/config/*` → 2. `src/data/*` → 3. `src/services/*` → 4. `src/modules/*` → 5. `src/modules/ui/*` → 6. `src/modules/assistant/*` → 7. `src/app.js`

Regla de dependencias: `data` no depende de nada; `services` solo de `config`/`data`; `modules` de `services`/`data`; `app.js` coordina todo.

## Responsabilidad de cada archivo
| Archivo | Responsabilidad única | Expone |
|---|---|---|
| `src/config/tailwind-config.js` | Colores, fuentes y sombras de Tailwind (con protección si el CDN no carga) | `tailwind.config` |
| `src/config/app-config.js` | Parámetros públicos: Crossref (tiempos, reintentos, umbral) y traductor | `EspochConfig` |
| `src/config/assistant-config.js` | `endpoint` del backend de IA (vacío = solo local) | `LLAMITA_CONFIG` |
| `src/data/academic-structure.js` | Sedes → facultades → carreras | `EspochData.academicStructure` |
| `src/data/i18n.js` | Textos ES/EN de la interfaz y traducción de valores fijos | `EspochData.i18n` |
| `src/data/document-templates.js` | Plantillas rápidas (consejo, solicitud, grado, informe) | `EspochData.documentTemplates` |
| `src/data/citations/{iso690,apa,ieee,vancouver,chicago}.js` | Plantilla y ejemplo de cada norma × 14 tipos de recurso | `EspochData.citations.<norma>` |
| `src/data/assistant/*.js` | Conocimiento de la asistente: uso de la plataforma, fichas de documentos, conocimiento experto, enlaces de fuentes | `EspochData.assistant.*` |
| `src/services/storage-service.js` | localStorage con manejo de errores y claves centralizadas | `EspochStorage` |
| `src/services/translation-service.js` | Traducción ES→EN (Google, sin clave) con caché | `EspochTranslation` |
| `src/services/citation-service.js` | Lectura del catálogo de normas | `CitationService` |
| `src/services/crossref-service.js` | Consulta a Crossref: metadatos, reintentos, coincidencia (%) | `CrossrefService` |
| `src/services/wikipedia-service.js` | Consulta a Wikipedia para la asistente | `WikipediaService` |
| `src/services/assistant-cloud-service.js` | Llamada al backend de IA (opcional) | `AssistantCloudService` |
| `src/modules/citation-validator.js` | Reglas de validación y autocorrección de citas (lógica pura) | `CitationValidator` |
| `src/modules/citation-helper.js` | Interfaz del Mini-Ayudante de Normas | `CitationHelper` |
| `src/modules/reference-verifier.js` | Interfaz del verificador Crossref (progreso y tarjetas) | `ReferenceVerifier` |
| `src/modules/drafts.js` · `autosave.js` | Guardar/cargar borradores · autoguardado | `Drafts` · `AutoSave` |
| `src/modules/voice-recorder.js` | Grabación y transcripción (Web Speech API) | `VoiceRecorder` |
| `src/modules/logos.js` · `export-word.js` | Logos (cm ↔ px) · exportación .docx | `LogoManager` · `exportWord` |
| `src/modules/templates.js` | Aplica plantillas rápidas | `Templates` |
| `src/modules/cursor-fx.js` | Efecto de cursor (opcional) | `CursorFx` |
| `src/modules/ui/*.js` | Modo oscuro, contador, progreso, zoom, búsqueda, lectura en voz alta, QR, estadísticas | `DarkMode`, `WordCounter`, … |
| `src/modules/assistant/assistant.js` | Núcleo de coincidencia + interfaz flotante de Larita | `EspochAssistant` |
| `src/modules/assistant/assistant-brain.js` | Capas: fichas, correcciones, experto, Wikipedia, IA en la nube | `EspochAssistant.smart` |
| `src/app.js` | Estado, formulario, vista previa, idioma, arranque | `App` |

## Cómo agregar…
- **Una carrera:** añadir el nombre al arreglo en `academic-structure.js`.
- **Una norma de citación:** crear `src/data/citations/<norma>.js` (copiar uno existente), registrarlo en `index.html` y `sw.js`, añadir botón `data-norma` en `index.html` y la clave a `ORDER` en `citation-service.js`; si tiene reglas propias, en `citation-validator.js`.
- **Una respuesta de la asistente:** añadir una entrada a `platform-kb.js` (plataforma) o `expert-knowledge.js` (redacción/lengua).
- **Un servicio externo:** crear `src/services/<nombre>-service.js`, documentarlo en `fuentes-de-datos.md`, añadir el dominio a `LIVE_HOSTS` en `sw.js` si no debe cachearse.

## Frontend vs. backend
Permanece en el frontend todo lo que no es secreto (interfaz, datos, validaciones, llamadas a APIs públicas sin clave: Crossref, Wikipedia, traductor).
Pertenece al backend (`backend/`) únicamente la llamada a la API de Claude, porque requiere una clave secreta.
