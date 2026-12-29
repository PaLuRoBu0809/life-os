# Plan 018 — Constancia de 28 días

| Archivo | Qué hace |
|---|---|
| `contracts/vectores-constancia.json` | Rehecho por bloques |
| `app/src/features/historial/domain/constancia.ts` | Período de 28 días y cálculo |
| `app/src/features/historial/application/consultas.ts` | `useConstancia` |
| `app/src/features/historial/presentation/tarjeta-constancia.tsx` | La cifra, que la ruta pone en Hoy |

**Sale de `resumen_dia`, no de los bloques:** es el mismo número que lee Claude (ADR 0020). Hoy guarda los resúmenes de 29 días porque, con el día abierto, los 28 días empiezan uno antes.

**No se guarda la cifra.** Cambia cada día aunque no se toque nada; se calcula al leer.
