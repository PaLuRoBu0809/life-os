# Plan 008 — Datos en el teléfono y acciones

## Archivos

| Archivo | Qué hace |
|---|---|
| `app/src/shared/datos/esquema.ts` | Tablas locales |
| `app/src/shared/datos/{guardar,consultas}.ts` | Escribir y leer |
| `app/src/shared/datos/{sesion-de-datos,pasar-a-cuenta}.ts` | Abrir y cerrar por cuenta; pasar lo registrado sin ella |
| `app/src/shared/datos/{conectar,subir,reemplazo}.ts` | Sincronizar, subir y detectar reemplazos |
| `app/src/features/ajustes/` | Modelo de acción con `perfil` |
| `supabase/migrations/20261228234000_crear_publicacion_powersync.sql` | Tablas que se replican |
| `supabase/powersync/`, `scripts/powersync-local.mjs` | Servicio local para desarrollo y CI |

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1 | `humo.test.tsx`, `datos.test.ts` | pantalla y unidad, con SQLite real |
| 2, 3, 7 | `sincronizacion.integracion.test.ts` | integración: dos teléfonos, Supabase y PowerSync |
| 3 | `reemplazo.test.ts` | unidad |
| 4 | `datos.test.ts`, `sincronizacion.integracion.test.ts` | unidad e integración |
| 5, 6 | `datos.test.ts` | unidad |
| 8 | `esquema.test.ts` | unidad y tipos |
| 1 y 2 en modo avión | Pendiente del cliente de desarrollo (E9) | manual |

## Riesgos y decisiones provisionales

- Un teléfono con el reloj más de 5 minutos adelantado puede generar un aviso de reemplazo de más; el dato queda bien.
- Los cambios suben de a uno. Si una cuenta nueva trae miles de filas, se agrupan.
- `PowerSync` exige `op-sqlite` 18 (menor que 19): no subirlo a mano.
