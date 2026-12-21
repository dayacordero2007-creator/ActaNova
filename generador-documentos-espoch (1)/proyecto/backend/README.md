# Backend (opcional) — Cloudflare Worker para la asistente con IA

Sin backend, Larita funciona con su conocimiento local. Con backend responde libremente (redacción académica, lengua y
literatura, documentos institucionales) usando la API de Claude. **La clave de API vive solo en Cloudflare.**

| Archivo | Función |
|---|---|
| `worker.js` | Worker: valida origen y cuerpo, llama a la API de Claude, devuelve `{ reply }` |
| `wrangler.toml.example` | Plantilla de despliegue con la CLI (copiar como `wrangler.toml`, ignorado por Git) |
| `.dev.vars.example` | Plantilla para pruebas locales (copiar como `.dev.vars`, ignorado por Git) |

## Variables de entorno
| Variable | Tipo | Obligatoria | Ejemplo |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | Secreto | Sí | (clave de console.anthropic.com) |
| `ALLOWED_ORIGIN` | Texto | Sí | `https://usuario.github.io` (varios: separados por coma) |
| `MODEL` | Texto | No | `claude-sonnet-5-5` (valor por defecto) |

## Despliegue desde el panel de Cloudflare
1. Crea una cuenta en <https://console.anthropic.com> y genera una API key (tiene costo por uso; define un límite de gasto).
2. Cloudflare → *Workers & Pages* → *Create* → *Hello World* → *Edit code* → pega `worker.js` → *Deploy*.
3. *Settings → Variables and Secrets*: agrega `ANTHROPIC_API_KEY` (tipo **Secret**) y `ALLOWED_ORIGIN` (tu URL de GitHub Pages, **sin** barra final ni ruta; ej. `https://usuario.github.io`).
4. Copia la URL del Worker (`https://…workers.dev`) en `src/config/assistant-config.js` → `endpoint`, y vuelve a publicar el frontend.
5. Recomendado: en Cloudflare → *Security → WAF → Rate limiting rules* limita las solicitudes por IP al Worker.

## Despliegue con la CLI
```bash
cd backend && cp wrangler.toml.example wrangler.toml   # edita ALLOWED_ORIGIN
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler deploy
```

## Seguridad implementada
Origen permitido obligatorio (falla cerrado si falta), validación de JSON y tamaño (16 KB / 1500 caracteres por mensaje),
solo roles `user`/`assistant`, tiempo límite a la API, errores genéricos hacia el cliente (sin detalles ni claves en logs).
Nota: la comprobación de `Origin` frena el uso desde otros sitios web, pero no impide llamadas directas con herramientas de línea de
comandos; por eso conviene el límite de tasa y un tope de gasto en Anthropic.
