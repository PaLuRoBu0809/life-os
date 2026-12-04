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

Versiones: las que generen `npm create vite@latest` y `npm i` el día de R0; se anotan en la tabla de abajo en ese PR.

| Paquete | Versión fijada en R0 |
|---|---|
| vite | (por anotar) |
| react | (por anotar) |
| typescript | (por anotar) |

## Consecuencias

- Despliegue estático simple en Vercel.
- Una landing pública con SEO, si algún día se necesita, va aparte.
