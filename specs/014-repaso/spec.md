# Spec 014 — Repaso con FSRS

- **Historias:** HU-75 (`RF-NOT`), HU-56 y HU-27 (`RF-EST`, adelantadas a R1c sin el tipo Estudio), HU-67 (`RF-HBL`)
- **ADR:** 0014, 0018, 0020 · **Decisiones:** P-29
- **Release:** R1c (tarea R1.16) · **Depende de:** specs 010 y 013 · **Estado:** en construcción (`dev/r1`)

## Objetivo

No olvidar lo que se aprende: preguntas propias escritas desde las notas, repasadas cuando FSRS dice, y la retención de cada habilidad calculada con esos repasos.

## Criterios de aceptación

1. En una nota, "Crear preguntas" deja escribir de 1 a 3 preguntas con su respuesta, enlazadas a la nota y a la habilidad de la nota (o la que se elija); entran al repaso al guardar (HU-75). Sin pregunta o sin respuesta se ve el error y no se guarda.
2. Si la nota tiene "Explícalo simple", se ve destacado al abrir la lista (HU-75).
3. Al calificar una pregunta (Otra vez, Difícil, Bien, Fácil), FSRS (`ts-fsrs`, sin fuzz) calcula su estado de memoria y su próxima fecha; el estado nuevo y la respuesta se guardan todo o nada (HU-56).
4. "Repasos de hoy" muestra las preguntas vencidas hasta hoy, una a la vez, primero la respuesta oculta; las vencidas hace más de 2 días dicen "Atrasado" y van primero (HU-27).
5. Hoy muestra "N repasos hoy" y cuántos están atrasados; sin repasos no muestra nada.
6. La retención de cada habilidad es el % de respuestas que no fueron "Otra vez" en 28 días (P-29); con 8 de 10, 80 % y verde (HU-67).
7. RLS con dos usuarios en `pregunta`, `repaso` y `registro_repaso`; B no puede responder una pregunta de A. Los cálculos coinciden con `contracts/vectores-repaso.json`.

## Fuera de alcance

- Preguntas propuestas por IA desde la nota (R3, con confirmación) y desde el material de Estudio (aplazado).
