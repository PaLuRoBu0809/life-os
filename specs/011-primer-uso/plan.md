# Plan 011 — Primer uso mínimo

## Archivos

| Archivo | Qué hace |
|---|---|
| `supabase/migrations/20261229100000_ampliar_perfil.sql` | `perfil.primer_uso` y `perfil.hora_limite_organiza` |
| `app/src/features/primer-uso/domain/recorrido.ts` | Qué paso sigue y cuáles faltan |
| `app/src/features/primer-uso/` | Acciones, consulta, pantallas y tarjeta de Hoy |
| `app/src/features/ajustes/` | Dueña de las áreas y del horario: acciones y consultas |
| `app/src/shared/ui/{campo-hora,interruptor}.tsx` | Selector de hora de Android e interruptor |
| `app/src/shared/datos/subir.ts` | El perfil ya existe en la nube: se actualiza, no se inserta |

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 2, 4 | `recorrido.test.ts` | unidad |
| 3, 7 | `ajustes/application/acciones.test.ts` | unidad, con SQLite real |
| 1, 3, 4 e historias | `humo.test.tsx` | pantalla |
| 5, 6 | `sincronizacion.integracion.test.ts` | integración |
| En el teléfono | Cierre de R1 | manual |

## Riesgos y decisiones provisionales

- `primer_uso` guarda los pasos hechos, no los que faltan: un paso que aparezca en otra etapa sale solo como pendiente.
