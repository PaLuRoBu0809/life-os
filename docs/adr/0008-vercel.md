# ADR 0008 — Hosting del frontend en Vercel

- **Estado:** reemplazada por ADR 0015 (2026-12-26): no hay frontend web en el MVP
- **Fecha:** 2026-12-04
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Se necesita HTTPS (obligatorio para service workers y push), despliegue automático y vistas previas por PR.

## Opciones

Vercel, Netlify, Render, Supabase Storage.

## Decisión

Vercel conectado al repositorio de GitHub: `main` → producción; cada PR → vista previa. Directorio raíz del proyecto: `web/`. Reescritura de rutas a `index.html` para la SPA.

## Consecuencias

- En Vercel solo van variables públicas (`VITE_*`); los secretos viven en Supabase.
- El cron de Vercel no se usa (ADR 0005).
