# Lynk & Co Bolivia — lynkco.bo

Sitio oficial de Lynk & Co Bolivia. Next.js 16 (App Router), Tailwind CSS v4 y GSAP.

## Desarrollo

```bash
npm ci
npm run dev
```

## Deploy

Cada push a `main` publica automáticamente en el servidor (`.github/workflows/deploy.yml`).
También se puede lanzar a mano desde **Actions → Deploy → Run workflow**.

- El servidor descarga el commit, ejecuta `npm ci` y `npm run build`, y recarga PM2 sin cortar el sitio.
- Si la compilación falla o la nueva versión no responde, el sitio se queda en la versión anterior.
- Variables de entorno de producción: en el servidor (`/opt/lynkco/shared/.env.production`), nunca en el repo.

Hecho por [Santa Cruz Web](https://santacruzweb.org).
