# ADR 0017 — Local-first: SQLite en el teléfono sincronizado con Supabase

- **Estado:** aceptada (2026-12-26)
- **Fecha:** 2026-12-26
- **Autores:** Isaac Cano, Pablo Rodríguez
- **Reemplaza:** ADR 0006 (offline con cola local)

## Contexto

HU-AJU-19 pide usar **toda** la app sin internet (gimnasio, bus) y subir los cambios al volver la conexión. Si se edita lo mismo en dos teléfonos sin conexión, la decisión propuesta es que gane el cambio más reciente y la app avise en la bandeja (decisión 8 de Primer uso). La línea de tiempo de Hoy se abre muchas veces al día y tiene que cargar al instante.

## Opciones

1. **Leer y escribir directo en Supabase con caché** (lo del ADR 0006). Simple, pero sin conexión solo se ve el último estado y la cola hay que programarla a mano.
2. **SQLite local con un motor de sincronización hacia Postgres (PowerSync).** Las escrituras se aplican en el teléfono y quedan en cola; un servicio replica a Supabase según reglas por usuario. Funciona con Expo y tiene integración documentada con Supabase.
3. **WatermelonDB con sincronización propia** (funciones RPC en Supabase). Libre, pero el protocolo de sincronización lo mantenemos nosotros.
4. **Sincronización propia sobre `expo-sqlite`.** Control total; es la opción con más riesgo de errores de concurrencia.

## Decisión

**Opción 2 como plan A, opción 3 como plan B.**

- La app lee **siempre** de SQLite. Las pantallas no esperan a la red.
- Cada fila tiene `id uuid` generado en el teléfono, `user_id`, `creado_en`, `actualizado_en` y `borrado_en` (borrado lógico para que se sincronice).
- Las escrituras pasan por la **capa de acciones** del dominio (`app/src/features/*/application/acciones.ts`), que valida con Zod antes de escribir. Nada escribe en SQLite por fuera de esa capa.
- Conflictos: **gana el `actualizado_en` más reciente** por fila y se guarda un aviso en `aviso` (bandeja, grupo "Para actuar").
- Las reglas de sincronización filtran por `user_id`; RLS en Supabase sigue siendo la frontera de seguridad (ADR 0003).
- Antes de R1 se hace una prueba de concepto de un día (registrar 20 series sin red, volver a conectar, ver los datos en Supabase). Si el servicio o su plan gratuito no sirven, se pasa al plan B sin cambiar el modelo de datos.

## Resultado de la prueba (2026-12-28)

**Queda PowerSync (opción 2).** Registró 20 bloques sin red y los subió sin pérdidas ni duplicados, con respuestas perdidas, dos teléfonos en conflicto y el servicio caído. WatermelonDB queda descartada como plan B inmediato: su última versión estable es de abril de 2025. Detalle y comparación en [`specs/007-prueba-local-first/plan.md`](../../specs/007-prueba-local-first/plan.md).

- La base local la abre `@op-engineering/op-sqlite`, que exige el SDK, no `expo-sqlite`.
- La subida va del teléfono a Supabase con la sesión de la persona, así que RLS se aplica en cada escritura.
- El plan gratuito apaga la instancia tras 7 días sin conexiones; se reactiva a mano y no se pierden datos.

## Consecuencias

- La app es rápida y funciona igual sin conexión.
- Claude (vía MCP) solo ve lo que ya se sincronizó (ver `docs/mcp.md`).
- Hay una pieza más en la arquitectura (el servicio de sincronización) con su propio plan de precios, que hay que revisar al crearlo.
- Migraciones: cada cambio de esquema se refleja en Postgres (`supabase/migrations/`) y en el esquema local del cliente, en el mismo PR.

## Cuándo revisarla

Si el costo del servicio pasa de cero para dos usuarios, o si aparecen conflictos frecuentes entre dos teléfonos.
