# 💌 Propuesta de Cita — Papelería de Lujo

Invitación web interactiva, elegante y sofisticada para escoger entre 3 planes de cita en diciembre de 2026, con música romántica suave, galería de fotos juntos, tarjeta secreta juguetona, pase descargable, Google Calendar para ambos y panel privado de notificaciones en tiempo real.

## Rutas principales

- `/` — Invitación interactiva para ella (sobre con sello de lacre, carta, galería, 3 opciones, deseo secreto, pase oficial y Google Calendar).
- `/admin` — Tu panel privado protegido con PIN (por defecto: **`1812`**) con alertas web en vivo, resumen detallado y botón de Google Calendar para ti.

## Cómo ejecutar en tu computador

```powershell
cd c:\Users\tec.soporte\Desktop\Proyecto\propuesta-cita
npm.cmd run dev
```

Luego abre en tu navegador:
- Invitación: `http://localhost:3000`
- Tu panel privado: `http://localhost:3000/admin`

## Personalización rápida

1. **Nombres, monograma y textos:** edita `src/config/invitation.ts`.
2. **Fotos juntos:** coloca las fotos en `public/fotos/` y enlázalas en `photos` dentro de `src/config/invitation.ts`.
3. **Música de fondo:** incluye un piano romántico suave sintetizado automáticamente. Si prefieres una canción tuya en MP3, guárdala como `public/music/romance.mp3` y sonará automáticamente.
4. **PIN de `/admin`:** por defecto es `1812`. Puedes cambiarlo con la variable `ADMIN_PIN` en `.env.local` o en Vercel.

## Publicar en internet (Vercel + notificaciones entre celulares)

1. Sube esta carpeta a un repositorio de GitHub e impórtalo en **Vercel** (gratis).
2. Crea una base de datos gratuita en **Upstash Redis** (o desde Vercel Marketplace) y agrega las variables de entorno `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` y `ADMIN_PIN` en Vercel.
3. ¡Listo! Cuando ella abra el enlace desde su celular y confirme, la notificación y el resumen te aparecerán al instante en `tu-sitio.vercel.app/admin`.
