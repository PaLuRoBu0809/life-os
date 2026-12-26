# ADR 0006 — Offline con cola local

- **Estado:** reemplazada por ADR 0017 (2026-12-26)
- **Fecha:** 2026-12-04
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

En el gimnasio puede no haber señal y no se puede perder un registro (HU-04, RNF-08).

## Opciones

1. **Solo en línea**: simple, pero pierde registros.
2. **Cola local de escrituras**: el service worker cachea la app; las escrituras sin red van a IndexedDB y se envían al volver.
3. **Base local sincronizada completa (PowerSync, RxDB)**: potente, pero agrega otra pieza y otra cuenta.

## Decisión

Opción 2 en R3. Cada registro lleva un UUID generado en el cliente (`id` de la fila), así que reenviar es idempotente (`insert … on conflict (id) do nothing`). TanStack Query persiste su caché en IndexedDB para mostrar el último estado sin red.

## Consecuencias

- Se puede registrar sin red; no se puede consultar lo que nunca se descargó.
- Hasta R3 la app avisa "Sin conexión" y bloquea guardar.
