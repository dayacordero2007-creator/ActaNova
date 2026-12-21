# Generador de Documentos Oficiales — ESPOCH

Plataforma web académica e institucional para redactar **actas, memorandos, resúmenes, tesis y ensayos** con vista previa A4,
exportación a **Word (.docx)** y **PDF** (impresión del navegador), normas de citación (**APA, IEEE, ISO 690, Vancouver, Chicago**),
verificador bibliográfico con **Crossref**, grabación de voz, modo oscuro, bilingüe ES/EN y la asistente virtual **Larita la Llamita**.

Es un **sitio estático** (HTML + CSS + JavaScript puro, sin paso de compilación y sin base de datos). Solo la asistente con IA
(opcional) necesita un pequeño backend aparte (`backend/`).

## Inicio rápido (local)
```bash
python3 -m http.server 8000      # o: npm start
# abre http://localhost:8000
```
Se necesita servidor HTTP (no abrir con doble clic) para que funcionen el Service Worker y la carga de `vendor/`.
La primera carga requiere internet (Tailwind, Font Awesome y Google Fonts se cargan por CDN; después quedan en caché).

## Estructura
```
index.html              Página única (HTML + marcado de la interfaz)
sw.js · manifest.webmanifest   Modo offline / instalable (deben estar en la raíz)
css/styles.css          Estilos propios
vendor/docx.umd.js      Librería docx (exportar Word), copia local
src/
  app.js                Núcleo: estado, formulario, vista previa, idioma
  config/               Configuración pública (Tailwind, Crossref, asistente) — sin secretos
  data/                 DATOS ESTÁTICOS: facultades/carreras, i18n, plantillas, normas (data/citations/*), conocimiento del asistente
  services/             Conexiones y almacenamiento: Crossref, traducción, Wikipedia, asistente en la nube, localStorage, catálogo de citas
  modules/              Funciones: validador de citas, verificador Crossref, borradores, voz, logos, exportar Word, cursor, plantillas…
    ui/                 Funciones de interfaz (modo oscuro, contador, zoom, búsqueda, lectura en voz alta, QR…)
    assistant/          Asistente virtual (núcleo + cerebro)
backend/                Cloudflare Worker que protege la clave de la API de Claude (opcional)
tests/                  Pruebas unitarias (Node) y de navegador (Playwright)
docs/                   Documentación técnica
```
Detalle y orden de carga: [`docs/arquitectura.md`](docs/arquitectura.md).

## Documentación
| Documento | Contenido |
|---|---|
| [docs/arquitectura.md](docs/arquitectura.md) | Árbol, responsabilidad de cada archivo, orden de carga, cómo agregar normas/carreras |
| [docs/fuentes-de-datos.md](docs/fuentes-de-datos.md) | Datos estáticos vs. almacenamiento local vs. APIs externas (tabla completa) |
| [docs/diagnostico-y-reorganizacion.md](docs/diagnostico-y-reorganizacion.md) | Diagnóstico inicial, qué se movió/dividió, registro de correcciones |
| [docs/pruebas.md](docs/pruebas.md) | Pruebas ejecutadas, fallidas y no realizadas |
| [docs/guia-publicacion.md](docs/guia-publicacion.md) | GitHub, GitHub Pages y backend paso a paso |
| [backend/README.md](backend/README.md) | Configuración del Worker y variables de entorno |

## Configuración
- **Frontend:** `src/config/app-config.js` (Crossref: correo de contacto opcional, tiempos, reintentos) y `src/config/assistant-config.js` (`endpoint` del Worker; vacío = asistente solo con su base local).
- **Backend:** variables `ANTHROPIC_API_KEY` (secreto), `ALLOWED_ORIGIN`, `MODEL` (ver `backend/README.md`).
- **Regla de oro:** ninguna clave va en el frontend ni en Git.

## Dependencias
Sin `npm install` para ejecutar el sitio. Externas: Tailwind CDN, Font Awesome 6.4.0 (cdnjs), Google Fonts (Inter, Carlito),
qrcodejs 1.0.0 (jsDelivr, bajo demanda), `vendor/docx.umd.js` (local; respaldo en jsDelivr `docx@9.0.2`).
Para probar: Node ≥ 18 (`npm test`) y, para las pruebas de navegador, `npm i -D playwright && npx playwright install chromium`.

## Pruebas
```bash
npm test                                   # 25 pruebas unitarias (sin Internet)
python3 -m http.server 8000 &              # y luego:
npm run test:e2e                           # 50 comprobaciones en Chromium (servicios externos simulados)
```

## Mantenimiento
- Al agregar/mover un archivo cargado por `index.html`: actualizar `CORE` y `V` en `sw.js` (lo verifica `npm test`).
- Normas de citación: editar solo `src/data/citations/<norma>.js`; reglas de validación en `src/modules/citation-validator.js`.
- Carreras/facultades: `src/data/academic-structure.js`.
- Tailwind por CDN es práctico pero no recomendado para producción; si el tráfico crece, compilarlo (CLI de Tailwind) y publicar el CSS resultante.
- Los textos de la asistente son datos: `src/data/assistant/*`.

## Limitaciones conocidas
- El autoguardado escribe en el navegador cada 30 s pero **no se restaura automáticamente** al abrir (solo "Cargar Borrador").
- Exportación Word: el cuerpo conserva títulos, párrafos, listas y tablas, pero no negritas dentro de un mismo párrafo.
- La traducción EN usa un endpoint público no documentado de Google Translate; si falla, se muestra el texto en español.
- Sin internet: no hay QR, traducción, Crossref ni consultas a Wikipedia; el resto funciona con la caché del Service Worker.
