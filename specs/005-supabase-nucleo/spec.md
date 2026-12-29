# Spec 005 — Esquema núcleo en Supabase

- **Historias:** ninguna completa (tarea técnica R0.4); prepara HU-HOY-01..15, HU-HOY-18..20 y HU-AJU-02, 03, 12..19
- **ADRs:** 0003, 0004, 0017, 0019, 0026
- **Release:** R0 · **Estado:** en construcción (falta aplicarla en la nube)

## Objetivo

Empezar la base v2 limpia, con las tablas que necesitan el calendario, la cuenta y los avisos.

## Criterios de aceptación

1. La primera migración DEBE borrar todo lo que creó la PWA y conservar las cuentas.
2. DEBEN existir `perfil`, `area_config`, `dia`, `bloque`, `aviso` y `config_avisos` con las columnas de `docs/datos.md`.
3. Un usuario DEBE ver y cambiar solo sus filas; sin sesión no se lee nada.
4. Un bloque NO DEBE poder colgarse del día de otro usuario.
5. CUANDO se crea una cuenta, EL SISTEMA DEBE crear su perfil con el nombre recibido. Las cuentas anteriores también lo reciben.
6. CUANDO llegan dos cambios de la misma fila, EL SISTEMA DEBE conservar el de `actualizado_en` más reciente, sin importar el orden de llegada (ADR 0017).
7. Lo que la persona configuró antes de tener cuenta DEBE ganarle al perfil automático (HU-AJU-18).
8. Cada tabla DEBE tener `COMMENT ON` (ADR 0021).

## Qué pasa cuando algo falla

- Teléfono con el reloj adelantado: se guarda la hora del servidor.
- Dato inválido (bloque que termina antes de empezar, estado que no existe): Postgres lo rechaza.

## Fuera de alcance

- Tablas de cada sección, `evento_externo` y resúmenes (en su etapa); esquema de SQLite (E8).
