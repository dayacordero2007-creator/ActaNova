# Guía de publicación paso a paso

## 1. Crear el repositorio en GitHub
1. Entra en <https://github.com/new>. Nombre sugerido: `generador-documentos-espoch`. Elige *Public* o *Private* (GitHub Pages en cuentas gratuitas requiere *Public*).
2. **No** marques "Add README", ".gitignore" ni licencia (el proyecto ya los trae). Pulsa *Create repository*.

## 2. Subir el proyecto
Descomprime el ZIP y, dentro de la carpeta (donde está `index.html`):
```bash
git init
git add .
git status                      # revisa: no debe aparecer .env, .dev.vars ni wrangler.toml
git commit -m "Versión inicial: proyecto reorganizado"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/generador-documentos-espoch.git
git push -u origin main
```
Sin Git instalado: en la página del repositorio → *uploading an existing file* → arrastra **el contenido** de la carpeta (no la carpeta contenedora; `index.html` debe quedar en la raíz) → *Commit changes*.

## 3. Publicar el frontend con GitHub Pages
1. Repositorio → *Settings* → *Pages*.
2. *Source*: **Deploy from a branch** → Branch `main` → carpeta `/ (root)` → *Save*.
3. En 1–2 minutos aparece la URL: `https://TU-USUARIO.github.io/generador-documentos-espoch/`. Es compatible: todas las rutas son relativas y `sw.js` está en la raíz.

## 4. Backend (solo si quieres la asistente con IA)
Sigue `backend/README.md`. Resumen: desplegar `backend/worker.js` en Cloudflare, guardar `ANTHROPIC_API_KEY` como secreto, poner `ALLOWED_ORIGIN=https://TU-USUARIO.github.io` (solo el origen, sin la ruta del repositorio), copiar la URL del Worker en `src/config/assistant-config.js` (`endpoint`), hacer commit y push.
Sin backend la asistente funciona igual con su base local.

## 5. Comprobar después del despliegue
- [ ] Abre la URL en una ventana privada: carga sin pantalla en blanco; F12 → *Console* sin errores en rojo (los de CDN bloqueados no cuentan).
- [ ] F12 → *Network*: ningún archivo local en 404.
- [ ] Elegir un documento → *Exportar Word* abre en Word; *Imprimir / Guardar PDF* genera el PDF.
- [ ] Normas: pulsar APA, IEEE, ISO 690, Vancouver, Chicago.
- [ ] Verificar Referencias con un DOI real (ej. `https://doi.org/10.1038/nature14539`).
- [ ] Larita: abrir y preguntar "¿Cómo cito en APA?". Con backend: una pregunta libre de redacción.
- [ ] Probar en el celular y en modo oscuro (Ctrl+D).
- [ ] Tras actualizar el sitio, recarga con Ctrl+F5: el Service Worker puede servir primero la versión anterior (sube `V` en `sw.js` en cada cambio).

## 6. Actualizar
```bash
git add . && git commit -m "Descripción del cambio" && git push
```
