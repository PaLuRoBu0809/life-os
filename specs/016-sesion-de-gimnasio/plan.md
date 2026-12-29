# Plan 016 — Sesión de gimnasio

| Archivo | Qué hace |
|---|---|
| `supabase/migrations/20261229130000_crear_sesion_gym.sql` | `sesion_gym`, `sesion_ejercicio` y `serie`, con RLS |
| `app/src/features/gimnasio/domain/calculos.ts` | 1RM, volumen, serie efectiva, objetivo y propuesta (`contracts/vectores-fuerza.json`) |
| `app/src/features/gimnasio/domain/sesion.ts` | Cuál sigue, precarga, récords, resumen y descanso |
| `app/src/features/gimnasio/domain/faltas.ts` | Qué se faltó, qué cambia con cada opción y cuál se sugiere |
| `app/src/features/gimnasio/application/sesion.ts` | Empezar, series, objetivo, terminar, corregir |
| `app/src/features/gimnasio/presentation/` | Sesión (antes, durante y después), registro, hojas de falta y de cierre |
| `app/src/features/avisos/infrastructure/descanso.ts` | Dos canales: entreno en curso (callado) y fin del descanso (vibra) |
| `app/src/shared/ui/campo-numero.tsx` | − valor + que también se escribe |

**Ids calculados.** Un bloque tiene una sola sesión y cada ejercicio está una vez en ella: sus ids salen del id del bloque. Dos teléfonos sin conexión no crean dos sesiones.

**`sesion_ejercicio` es una copia de la rutina** con el objetivo de hoy y el de la próxima vez. Editar la rutina no cambia lo que ya se hizo.

**`serie` no guarda su número:** sale del orden en que se hicieron. Así borrar una no obliga a renumerar.
