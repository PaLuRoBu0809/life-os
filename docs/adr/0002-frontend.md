# ADR 0002 — React + Vite + TypeScript como SPA

- **Estado:** propuesta
- **Fecha:** 2026-12-04
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

El equipo domina React y TypeScript. Todo está detrás de un login: no se necesita SEO ni renderizado en servidor.

## Opciones

1. **Next.js**: SSR y rutas de API; complejidad que no se usa.
2. **React + Vite (SPA)**: compilación rápida, despliegue estático, `vite-plugin-pwa` maduro.
3. **Angular**: el equipo no lo usa.

## Decisión

React + Vite + TypeScript estricto, con:

| Necesidad | Librería |
|---|---|
| Rutas | React Router |
| Datos del servidor y caché | TanStack Query (con actualización optimista) |
| Estado local de UI | Zustand |
| Formularios y validación | React Hook Form + Zod (los esquemas Zod de los tipos se comparten con las Edge Functions) |
| PWA | `vite-plugin-pwa` (Workbox) |
| Repaso espaciado | `ts-fsrs` |
| Pruebas | Vitest + Testing Library |
| Lint | oxlint (`--deny-warnings`, plugins react, typescript, jsx-a11y); se eligió sobre ESLint por velocidad y cero configuración de plugins |

Versiones: las que generen `npm create vite@latest` y `npm i` el día de R0; se anotan en la tabla de abajo en ese PR.

| Paquete | Versión fijada en R0 |
|---|---|
| vite | 8.4.1 |
| react / react-dom | 19.3.1 |
| typescript | 7.0.2 |
| react-router-dom | 7.18.7 |
| @tanstack/react-query | 5.108.5 |
| zustand | 5.1.0 |
| react-hook-form / zod | 7.92.0 / 4.6.7 |
| tailwindcss | 4.3.5 |
| vite-plugin-pwa | 2.0.0 |
| vitest | 5.1.2 |
| oxlint | 1.96.0 |

Anotadas el 2026-12-09 (PR de R0.2/R0.3, rama `dev/fundaciones`).

Agregadas después: `@xyflow/react` 13.1.0 (R1.15, grafo de habilidades, ADR 0020; carga diferida); `ts-fsrs` 6.0.1 (R1.16, repaso, ADR 0014).

## Consecuencias

- Despliegue estático simple en Vercel.
- Una landing pública con SEO, si algún día se necesita, va aparte.
