# Plan 014 — Organiza tu día

| Archivo | Qué hace |
|---|---|
| `app/src/features/organiza/domain/version.ts` | Completa, corta o ninguna (regla de las 12:00) |
| `app/src/features/organiza/domain/plan.ts` | Qué aligerar, foco propuesto, minutos por área e ideas por hueco |
| `app/src/features/organiza/presentation/` | Los 4 pasos, el resumen y la versión corta |
| `app/src/shared/bloques/proveedor.ts` | `sugerir` y `pedirSugerencias` |
| `app/src/features/hoy/application/recordatorios.ts` | `useDiaEnMarcha`: fija las horas del día y reprograma |
| `app/src/features/avisos/` | Memoria de lo programado, bandeja a su hora y toque del recordatorio |

Sin migración: las columnas de `dia` ya existen. Lo programado se recuerda en el almacén seguro del teléfono, porque cada teléfono suena por su cuenta.
