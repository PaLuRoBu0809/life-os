# ADR 0018 — Notas transversales con enlace a cualquier entidad

- **Estado:** aceptada
- **Fecha:** 2026-12-14
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Hoy la única nota es la reflexión del check-in. [`mi-vida.md`](../mi-vida.md) §8 pide **un solo componente de notas** para todos los módulos (título, idea, descripción, resumen, etiquetas), enlazable a un check-in, hábito, objetivo, habilidad, libro o proyecto, con **búsqueda global** y que pueda generar preguntas de repaso.

## Opciones

1. **Una tabla de notas por módulo**: búsqueda global con uniones; formato distinto en cada uno.
2. **Tabla `nota` con enlace polimórfico** (`entidad`, `entidad_id`) y búsqueda de texto completo en PostgreSQL.
3. **Servicio de búsqueda externo**: otra cuenta e infraestructura para dos usuarios (va contra P7).

## Decisión

Opción 2.

- `nota`: `titulo`, `idea`, `cuerpo` (Markdown), `resumen`, `etiquetas text[]`, `entidad` (enum: `CHECK_IN`, `HABITO`, `OBJETIVO`, `HABILIDAD`, `LIBRO`, `PROYECTO`, o nulo si es suelta), `entidad_id uuid?`.
- Búsqueda: columna generada `tsvector` con configuración `spanish` e índice GIN.
- RLS por `auth.uid()`. La app valida que `entidad_id` sea del mismo usuario (la RLS de la otra tabla ya impide leerla si no).

## Consecuencias

- Una feature `notas` con un componente reutilizable que cada módulo incrusta.
- Las preguntas de repaso nacen de una nota (HU-75) y se repasan con FSRS (ADR 0014, ADR 0020).
- Riesgo: sin clave foránea real, un enlace puede quedar huérfano si se borra la entidad. Un trigger en cada tabla enlazable pone `entidad_id` en nulo al borrar.

## Cuándo revisarla

Si la búsqueda en español no da resultados útiles o si las notas necesitan varios enlaces a la vez.
