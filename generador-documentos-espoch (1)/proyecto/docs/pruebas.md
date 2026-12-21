# Pruebas

Entorno: Chromium sin interfaz (Playwright) + Node 22, servidor `python3 -m http.server`, **servicios externos simulados**.

## ✅ Ejecutadas con éxito
**Unitarias (`npm test`) — 25/25:** 14 tipos × 5 normas completos; validación y autocorrección APA/ISO 690; Crossref (DOI, búsqueda por texto, 404→búsqueda, reintentos, error de red, regex de título/DOI); asistente (15 consultas sin errores + frase fuera de alcance); Worker (origen, CORS, validación, no filtrar la clave, 502); integridad (rutas del HTML, precaché del SW = HTML, ids del DOM, sin archivos huérfanos, sintaxis, sin secretos).

**Navegador (`npm run test:e2e`) — 50/50:** carga sin errores JS; bienvenida; sedes/facultades/carreras; vista previa de Memorando/Acta/Tesis y escape de HTML; firmantes; las 5 normas (plantilla y ejemplo); validador y autocorrección; Crossref (DOI, texto, sin coincidencia, error de red, estadísticas); logos (5 cm ≈ 189 px, tope 17 cm); **exportar Word** (.docx válido con imagen); **PDF** (impresión); borradores con logos; idioma EN; plantillas; Ctrl+K; modo oscuro persistente; contador; asistente (guía, frase exacta fuera de alcance, APA); móvil 375 px sin desbordamiento; Service Worker instalado y con todo el precaché (si faltara una ruta, la instalación fallaría).

**Equivalencia con el código original:** 31 preguntas a la asistente → respuestas idénticas antes y después de reorganizar. La misma suite de navegador sobre el proyecto original da 47/50 (fallan las 3 de Crossref por el error descrito en el diagnóstico).

## ❌ Fallidas
Ninguna en la versión final. Durante el trabajo: una constante faltante en el cerebro de la asistente (detectada por la comparación de equivalencia) y datos de prueba incorrectos; ya corregidos.

## ⚠️ No pudieron realizarse
- **Comparación con la página publicada** (`testing1.solindatos2.com`): el entorno no pudo acceder a esa URL ni a la carpeta de SharePoint. Solo se analizó el ZIP.
- **Servicios reales:** Crossref, Google Translate, Wikipedia y la API de Claude se probaron con respuestas simuladas, no en vivo. El Worker se probó con `fetch` simulado, sin desplegarlo en Cloudflare.
- **Dispositivos móviles reales**, Safari/Firefox, reconocimiento de voz y lectura en voz alta (dependen del navegador/micrófono), apertura del .docx en Microsoft Word y verificación visual píxel a píxel del diseño.
- **Funcionamiento sin internet tras la primera visita** y actualización del Service Worker en un sitio ya desplegado.
- **GitHub Pages en vivo:** se espera compatibilidad (sitio estático con rutas relativas), pero no se desplegó.
