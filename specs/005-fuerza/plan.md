# Plan 005 — Gimnasio: Fuerza con plan escrito

## Archivos

| Archivo | Qué hace |
|---|---|
| `supabase/migrations/<ts>_crear_fuerza.sql` | `ejercicio` (con rango, incremento y descanso), `rutina`, `ejercicio_rutina`, `serie` (con descanso), `plan_ejercicio`; RLS |
| `web/src/features/tipos/fuerza/domain/calculos.ts` | Volumen, 1RM (Epley), sugerencia por RIR (apoyo) — vectores `vectores-fuerza.json` |
| `web/src/features/tipos/fuerza/domain/plan.ts` | `compararConPlan`, `proponerPlan` — vectores `vectores-plan-fuerza.json` |
| `web/src/features/tipos/fuerza/domain/resumen.ts` | Comparativa con la sesión anterior (HU-50) |
| `web/src/features/tipos/fuerza/domain/descanso.ts` | Tiempo transcurrido desde una marca de inicio (sin `setInterval` como fuente de verdad) |
| `web/src/features/tipos/fuerza/tipo.ts` | Implementa `TipoDeSeguimiento` (esquema de `datos` = `{ rutinaId, duracionMinutos }`, KPI, preguntas, alertas) |
| `web/src/features/tipos/fuerza/application/` | Hooks: `useRutinas`, `useSesionDeFuerza` (estado de la sesión en Zustand persistido), `useGuardarSesion`, `usePlanVigente` |
| `web/src/features/tipos/fuerza/infrastructure/` | Consultas a Supabase y mapeadores |
| `web/src/features/tipos/fuerza/presentation/` | `EditorDeRutina`, `PantallaSesion`, `TarjetaEjercicio` (Anterior / Plan / Propuesta), `FilaSerie`, `TemporizadorDescanso`, `ResumenSesion` con plan de la próxima |

## Datos

Columnas en `docs/datos.md` › Fuerza. Reglas:

- RLS `propietario_*` en las cinco tablas (patrón de spec 002).
- `serie.check_in_id ... on delete cascade`; `ejercicio_rutina` único (`rutina_id`, `orden`).
- `plan_ejercicio`: el plan vigente es el más reciente con `usado_en_check_in_id is null` para (`ejercicio_id`, `rutina_id`). Al guardar una sesión, en la misma transacción (función RPC `guardar_sesion_fuerza`, `security invoker`): inserta `check_in` + `serie`s, marca los planes usados y crea los planes confirmados.
- `check_in.datos` de Fuerza = `{ rutinaId, duracionMinutos }` (P-09).

## Funciones

Ninguna Edge Function. Una función SQL `guardar_sesion_fuerza(jsonb)` con `security invoker` para que la sesión se guarde completa o nada (RLS aplica).

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 9 | `fuerza/domain/calculos.test.ts` con `vectores-fuerza.json` | unitaria |
| 10, 12 | `fuerza/domain/plan.test.ts` con `vectores-plan-fuerza.json` | unitaria |
| 11 | `fuerza/domain/resumen.test.ts` (línea base, % de cambio) | unitaria |
| 7 | `fuerza/domain/descanso.test.ts` (reloj falso, salto de tiempo) | unitaria |
| 1, 2 | `EditorDeRutina.test.tsx` | unitaria |
| 3, 4, 5 | `TarjetaEjercicio.test.tsx` | unitaria |
| 6, 8, 16 | `PantallaSesion.test.tsx` (toques contados) | unitaria |
| 12, 13, 14, 15 | `ResumenSesion.test.tsx` | unitaria |
| RLS | `fuerza.rls.test.ts` (cinco tablas, dos usuarios) | integración |
| Transacción | `fuerza.integracion.test.ts › guardar_sesion_fuerza todo o nada` | integración |
| Uso real | Una sesión completa en el teléfono con la PWA instalada, anotada en el PR | manual |

## Riesgos y decisiones provisionales

- El temporizador en segundo plano no suena con la app cerrada (no hay push en R1a); se muestra el tiempo correcto al volver. Si hace falta aviso sonoro, se evalúa con Web Push en R1b.
- La sesión en curso se persiste en `localStorage`; se borra al guardar o al cerrar sesión (coherente con HU-01: cerrar sesión limpia la caché).
