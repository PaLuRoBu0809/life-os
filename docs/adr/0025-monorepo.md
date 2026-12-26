# ADR 0025 — Un solo repositorio con app, Supabase y contratos

- **Estado:** aceptada (2026-12-26)
- **Fecha:** 2026-12-26
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

La app (Expo), las migraciones y Edge Functions (Supabase), los vectores de prueba (`contracts/`) y el servidor MCP de la fase 2 comparten esquemas Zod y tipos.

## Decisión

Un solo repositorio `life-os`, sin herramienta de monorepo (sin Turborepo ni Nx) mientras sean dos personas:

```
app/                 Expo (ADR 0015)
supabase/            migraciones, seed, Edge Functions (incluye mcp/ en la fase 2)
contracts/           vectores JSON de las fórmulas
docs/  specs/        SDD
scripts/calidad/     reglas compartidas por hooks y CI
web/                 congelada (R0 anterior)
```

Los esquemas compartidos viven en `app/src/shared/esquemas/` y las Edge Functions los importan por ruta relativa (Deno lo permite). Si eso se complica, se crea `paquetes/esquemas/`.

## Consecuencias

- Un PR cambia esquema, app y docs a la vez (P1).
- La CI decide qué jobs correr según las rutas tocadas.

## Cuándo revisarla

Si aparece un segundo cliente o un tercer desarrollador.
