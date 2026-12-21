# Fuentes de datos y servicios

> No confundir: las **referencias bibliográficas que escribe el usuario** son contenido del documento (se guardan solo en su navegador).
> Las **fuentes de datos internas** son lo que la aplicación usa para funcionar (esta página).

## Clasificación
| Tipo | ¿Existe en el proyecto? | Detalle |
|---|---|---|
| **Base de datos real** (SQL/NoSQL, servidor) | **No** | No hay ni se necesita. No se creó ninguna. |
| **Datos estáticos** (objetos JS versionados en Git) | Sí | Carreras, i18n, plantillas, 5 normas de citación, conocimiento de la asistente → `src/data/` |
| **Almacenamiento local del navegador** (localStorage) | Sí | Borradores, autoguardado, modo oscuro, preferencia del cursor |
| **Servicios/API externos** | Sí | Crossref, Google Translate, Wikipedia, (opcional) backend → API de Claude |

## Datos estáticos
| Dato | Archivo | Lo usa |
|---|---|---|
| Sedes, facultades, carreras | `src/data/academic-structure.js` | `src/app.js` |
| Textos ES/EN | `src/data/i18n.js` | `src/app.js` |
| Plantillas rápidas | `src/data/document-templates.js` | `src/modules/templates.js` |
| Normas ISO 690, APA 7, IEEE, Vancouver, Chicago (14 tipos de recurso cada una) | `src/data/citations/*.js` | `citation-service.js` → `citation-helper.js` |
| Conocimiento de la asistente | `src/data/assistant/*.js` | `src/modules/assistant/*` |

## Almacenamiento local (localStorage)
| Clave | Contenido | Archivo |
|---|---|---|
| `doc_generator_draft_espoch_v2` (y `…_espoch` heredada, solo lectura) | Borrador (campos, logos en base64, firmantes) | `drafts.js` |
| `espoch_autosave` | Copia periódica (no se restaura sola) | `autosave.js` |
| `espoch_dark_mode` | `true`/`false` | `ui/dark-mode.js` |
| `espoch_cursor_fx` | `on`/`off` | `cursor-fx.js` |

## Servicios externos
| Servicio | Función | Archivo responsable | Conexión | Dependencias / configuración |
|---|---|---|---|---|
| **Crossref** `api.crossref.org/works` | Verificar que cada referencia existe (por DOI o por texto) y calcular % de coincidencia | `src/services/crossref-service.js` (UI: `reference-verifier.js`) | HTTPS GET, JSON, sin clave; 8 s de límite, 2 reintentos, máx. 3 consultas simultáneas | `src/config/app-config.js` → `crossref` (recomendado: `mailto`). No se cachea en el Service Worker |
| **Google Translate** (endpoint `gtx` no oficial) | Traducir el contenido a inglés | `src/services/translation-service.js` | HTTPS GET, sin clave | `app-config.js` → `translation.endpoint`. Si falla: texto sin traducir |
| **Wikipedia** `es.wikipedia.org/w/api.php` | Respuesta de último recurso de la asistente | `src/services/wikipedia-service.js` | HTTPS GET con `origin=*`, sin clave | Solo con internet |
| **Backend propio → API de Claude** | Respuestas libres de la asistente | `src/services/assistant-cloud-service.js` + `backend/worker.js` | HTTPS POST al Worker | `assistant-config.js` → `endpoint`; en Cloudflare: `ANTHROPIC_API_KEY`, `ALLOWED_ORIGIN`, `MODEL` |
| **Tailwind CDN** | Estilos utilitarios | `index.html` + `src/config/tailwind-config.js` | `<script>` | Requiere internet en la primera carga |
| **Font Awesome 6.4.0** (cdnjs) · **Google Fonts** | Iconos · tipografías Inter y Carlito | `index.html` | `<link>` | Idem |
| **qrcodejs 1.0.0** (jsDelivr) | QR de verificación | `src/modules/ui/qr-generator.js` | Carga dinámica | Sin internet no hay QR |
| **docx** | Exportar Word | `vendor/docx.umd.js` (local); respaldo `docx@9.0.2` en jsDelivr | Local | Sin dependencias |
| **Web Speech API** (navegador) | Dictado y lectura en voz alta | `voice-recorder.js`, `ui/text-to-speech.js` | API del navegador | Chrome/Edge/Safari; el dictado puede enviar audio al proveedor del navegador |
