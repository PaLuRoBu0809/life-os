# Plan 005 — Esquema núcleo en Supabase

## Archivos

| Archivo | Qué hace |
|---|---|
| `supabase/migrations/20261228233000_limpiar_pwa.sql` | Borra tablas, funciones, triggers y cron de la PWA |
| `supabase/migrations/20261228233100_crear_perfil_y_areas.sql` | `perfil`, `area_config` y triggers |
| `supabase/migrations/20261228233200_crear_dia_y_bloque.sql` | `dia` y `bloque` |
| `supabase/migrations/20261228233300_crear_avisos.sql` | `aviso` y `config_avisos` |
| `app/src/shared/supabase/tipos.ts` | Tipos generados |
| `app/src/shared/pruebas/usuarios.ts` | Dos usuarios para las pruebas de RLS |
| `.github/workflows/ci.yml` | El job `datos` prueba con `app/` y revisa que los tipos estén al día |

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1, 5 (cuentas anteriores), 8 | Migrar una base con las 10 migraciones viejas y una cuenta; consultar el catálogo | manual |
| 2 a 7 | `nucleo.integracion.test.ts` | integración |

## Riesgos y decisiones provisionales

- El conflicto se resuelve en Postgres con un trigger, para que valga con cualquier motor de sincronización (P-09).
- `dia` y `area_config` son únicos por fecha y por área. Dos teléfonos sin red pueden crear la misma fila con distinto `id`: se resuelve en la E8.
- `objeto_tipo` admite `sesion_gym`, `tarea`, `tema` y `libro`. Cada sección lo amplía si lo necesita.
- La cuenta y los datos de la PWA que haya en una base local **se borran** al aplicar la limpieza.
