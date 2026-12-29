# Plan 015 — Gimnasio: configuración

| Archivo | Qué hace |
|---|---|
| `supabase/migrations/20261229120000_crear_gimnasio.sql` | 8 tablas con RLS |
| `app/src/features/gimnasio/domain/ciclo.ts` | Proyección, vueltas, descansos seguidos, quitar una rutina |
| `app/src/features/gimnasio/domain/ejercicio.ts` | Grupos, nombres parecidos, descanso en minutos y segundos |
| `app/src/features/gimnasio/domain/fisico.ts` | Rangos y % de grasa (`contracts/vectores-fisico.json`) |
| `app/src/features/gimnasio/application/` | Acciones, consultas y proveedor de bloques |
| `app/src/features/gimnasio/presentation/` | Asistente, pestaña, rutina, ciclo, ajustes |
| `app/src/features/primer-uso/` | Paso Gimnasio, solo si el área está activa |
| `app/src/shared/ui/` | `ListaOrdenable`, `Contador`, `Enlace` |

**Cambios frente al plan de `datos.md`:** los pasos del ciclo van en `ciclo.pasos` y no en una tabla `ciclo_paso`, para que dos teléfonos sin conexión no mezclen dos ciclos. `ciclo_dia` y `fase_gym` son nuevas; `medida_cuerpo` se adelanta de la E19.

**`ciclo_dia` guarda solo lo que la persona fijó.** Los demás días se calculan desde el anterior: así un teléfono que estuvo sin conexión no pisa un entreno hecho en el otro.
