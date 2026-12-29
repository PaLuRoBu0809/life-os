# Plan 012 — Hoy en vivo: línea de tiempo

## Archivos

| Archivo | Qué hace |
|---|---|
| `supabase/migrations/20261229110000_ampliar_bloque_y_dia.sql` | `bloque.titulo`, `objeto_tipo` admite `rutina`; horas de cada `dia` |
| `app/src/features/hoy/domain/huecos.ts` | Huecos, cruces y siguiente hueco |
| `app/src/features/hoy/application/` | Crear, mover y cerrar bloques; leer el día |
| `app/src/features/hoy/presentation/` | Hoy, hoja del hueco y bloque sin herramienta |
| `app/src/shared/bloques/proveedor.ts` | Contrato entre Hoy y las secciones |
| `app/app/(pestanas)/` | Navegación con `BarraInferior` |

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1 a 4 | `huecos.test.ts`, `dia.test.ts` | unidad |
| 5 | `acciones.test.ts` | unidad, con SQLite real |
| Historias, 5 y 6 | `hoy.test.tsx` | pantalla |

## Riesgos y decisiones provisionales

- `resultado.resumen` es el texto corto que Hoy muestra. Lo escribe cada sección al cerrar; así Hoy no le pregunta nada a la sección para dibujar.
- "No lo hice" se guarda como `sin_cerrar` con `resultado.motivo = 'no_hecho'`: cuenta como planeado y no cumplido.
- Un bloque `movido` o `quitado` no se dibuja ni cuenta.
