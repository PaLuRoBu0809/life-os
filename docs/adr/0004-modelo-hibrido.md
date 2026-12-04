# ADR 0004 — Modelo de datos híbrido

- **Estado:** propuesta
- **Fecha:** 2026-12-04
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

El usuario debe poder crear áreas, hábitos y métricas sin código (RNF-20), pero Fuerza y Estudio necesitan consultas propias (1RM por ejercicio, % de aciertos por materia, repasos por pregunta).

## Opciones

1. **Una tabla por área**: rígido; cada área nueva es una migración.
2. **Todo genérico en JSONB**: flexible, pero las consultas de gimnasio y estudio se vuelven lentas y frágiles.
3. **Híbrido**: núcleo genérico + tablas especializadas donde hay cálculos pesados.

## Decisión

Híbrido. Núcleo: `area`, `objetivo`, `habito`, `check_in` (con `datos jsonb` validado por el esquema Zod del tipo), `tarea`, `metrica_personalizada`. Especializadas: `ejercicio`, `rutina`, `serie`, `materia`, `tema`, `material`, `fragmento_material`, `pregunta`, `repaso`, `libro`, `conversacion_cliente`, `decision`, `comida`. Detalle en `docs/datos.md`.

## Consecuencias

- Agregar un tipo simple no requiere migraciones.
- Los tipos con tabla especializada guardan el check-in en el núcleo y el detalle en su tabla, enlazados por `check_in_id`.
- Toda tabla lleva `user_id` y RLS.
