---
name: feature-web
description: Receta para crear pantallas y features de la PWA de Life OS (React + Vite, TanStack Query con actualización optimista, formularios con Zod, tokens y reglas de diseño de los mockups, PWA y accesibilidad). Úsala al trabajar en web/.
---

# Agregar una funcionalidad a la PWA

Fuentes: `docs/arquitectura.md`, `docs/diseno.md` (tokens DR-01…DR-10 y trazabilidad pantalla → historia), mockups enlazados en `docs/README.md`.

## Crear el proyecto (solo en R0.2)

```bash
npm create vite@latest web -- --template react-ts
cd web
npm i @supabase/supabase-js @tanstack/react-query react-router-dom zustand react-hook-form zod @hookform/resolvers ts-fsrs recharts lucide-react
npm i -D vitest @testing-library/react @testing-library/jest-dom jsdom vite-plugin-pwa eslint typescript-eslint tailwindcss @tailwindcss/vite
npx shadcn@latest init
```

Scripts mínimos en `package.json`: `dev`, `build`, `lint`, `typecheck` (`tsc --noEmit`), `test` (`vitest`). Anota las versiones en `docs/adr/0002-frontend.md`.

## Pasos para una feature (ejemplo: Hoy)

1. **Dominio** `features/hoy/domain/kpis.ts`: `calcularTendencia`, `progresoDeBarra`, `elegirAlerta`, probados con `contracts/vectores-kpis.json`.
2. **Infraestructura** `infrastructure/consultasHoy.ts`: consultas a Supabase y mapeadores a dominio.
3. **Aplicación** `application/useHoy.ts`: `useQuery` con clave `['hoy', fechaLocal]`; los registros usan `useMutation` con actualización optimista y `onError` que revierte.
4. **Presentación** `presentation/FranjaKpis.tsx`, `AgendaDelDia.tsx`: componentes puros con datos por props.
5. **Ruta** `app/rutas/hoy.tsx`: solo compone.
6. **Pruebas**: dominio con vectores; un componente clave con Testing Library (estado vacío, con datos y error).
7. Lint, typecheck y pruebas en verde; probado en el teléfono con la PWA instalada.

## Reglas de UI

- Un KPI siempre "valor / meta" + barra + tendencia coloreada por dirección (DR-02, DR-03).
- Estados vacíos con una acción ("Crea tu primer hábito"), nunca una pantalla en blanco.
- Errores en español claro, sin stack traces.
- `<button>`, `<a>`, `<label>` reales; botones de ícono con `aria-label`; contraste ≥ 4,5:1.
- Inputs a 16 px; objetivos táctiles ≥ 44 px; botón principal coral abajo.
- Sin emoji como íconos (lucide-react).

## PWA

- `vite-plugin-pwa` con `injectManifest` y `src/sw.ts` (precaché + `push` + `notificationclick`).
- Pide permiso de notificaciones **solo tras un toque** del usuario y, en iPhone, solo si la app está instalada (`navigator.standalone` o `display-mode: standalone`).
