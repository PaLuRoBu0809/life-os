# Spec 002 — Núcleo de datos y contrato de tipos

- **Historias:** base de HU-07, HU-08, HU-14, HU-15, HU-39, HU-71, HU-73 (`docs/requisitos/`); esta spec no entrega pantallas.
- **ADRs:** 0004 (modelo híbrido), 0011 (tipos de seguimiento), 0017 (metas por niveles), 0018 (notas)
- **Decisiones:** P-08 (`secuencia`), P-09, P-10, P-22, P-23
- **Release:** R1a (tareas R1.1 y R1.2) · **Estado:** lista para construir

## Objetivo

Existen en Supabase las tablas que usan todos los módulos (área, objetivo con horizonte, hábito, check-in, métrica personalizada y nota) con RLS probada con dos usuarios, y en `web/` el contrato `TipoDeSeguimiento` con su registro. Con eso cada módulo (empezando por Fuerza, spec 005) solo agrega su propio tipo.

## Criterios de aceptación

1. Para cada tabla nueva (`area`, `objetivo`, `habito`, `check_in`, `metrica_personalizada`, `nota`), SI el usuario B consulta, inserta, actualiza o borra filas del usuario A, ENTONCES la base de datos DEBE rechazarlo o devolver vacío.
2. SI un usuario inserta una fila con `user_id` distinto al suyo, ENTONCES la base de datos DEBE rechazarla.
3. CUANDO se inserta un `check_in` repetido para el mismo (`habito_id`, `fecha`, `secuencia`), EL SISTEMA DEBE rechazarlo; con `secuencia` distinta, aceptarlo (P-08).
4. SI `check_in.estado` es `NO_HECHO` sin `motivo_no_hecho`, o `energia` está fuera de 1–5, o `esfuerzo` fuera de 1–10, ENTONCES la base de datos DEBE rechazarlo.
5. CUANDO se crea un `objetivo` con `objetivo_padre_id`, EL SISTEMA DEBE rechazarlo si el padre es de otro usuario o tiene un horizonte igual o menor (trigger), y aceptarlo si es mayor (ADR 0017).
6. CUANDO se borra un objetivo padre, sus hijos DEBEN quedar con `objetivo_padre_id` nulo, sin borrarse.
7. CUANDO se crea un `objetivo` con `horizonte`, EL SISTEMA DEBE guardar `periodo_inicio` y `periodo_fin` coherentes (`periodo_fin >= periodo_inicio`; check).
8. CUANDO se inserta una `nota`, la columna `busqueda` DEBE permitir encontrarla con `websearch_to_tsquery('spanish', …)` por palabras de `titulo`, `idea` o `cuerpo` (con y sin tildes en la consulta es igual; se usa `unaccent`).
9. CUANDO se borra un `check_in`, `habito` u `objetivo` enlazado a una nota, la nota DEBE seguir con `entidad_id` nulo (ADR 0018).
10. Toda tabla con `actualizado_en` DEBE actualizarlo en cada `update` (reutiliza `public.marcar_actualizado_en()`).
11. En `web/`, el contrato `TipoDeSeguimiento` (ADR 0011) DEBE exponer: clave, nombre, release, esquema Zod de `datos`, cálculo del KPI principal, preguntas de reflexión y reglas de alerta con `prioridad` (P-12). El registro DEBE devolver para cada clave del catálogo si está disponible o "Pronto".
12. Los tipos generados (`web/src/shared/supabase/tipos.ts`) DEBEN incluir las tablas nuevas y `npm run typecheck` pasa.

## Qué pasa cuando algo falla

- La migración falla a mitad: es una sola transacción; `supabase db reset` la aplica desde cero en la CI (job `datos`).
- El trigger de horizonte rechaza: el error lleva un `hint` en español ("La meta padre debe tener un horizonte mayor") para mostrarlo tal cual en la UI.
- Un esquema Zod de tipo rechaza `datos`: la app no envía el check-in; muestra el error en el campo.

## Fuera de alcance

- Pantallas (áreas y asistente: spec 003; check-in: spec 004; Hoy: spec 007).
- Tablas de cada tipo (Fuerza en spec 005; Lectura, Proyecto, Habilidad después).
- `tarea` (R2), `bloque_semanal` y calendario (R2), `token_personal` (R2).
- Avance automático de metas (HU-72, R1c): aquí solo la estructura.

## Preguntas abiertas

Ninguna bloqueante. P-08, P-09 y P-10 están en "Propuesta" (PR #1) y esta spec las adopta; si Isaac cambia alguna, se corrige la spec antes de construir.
