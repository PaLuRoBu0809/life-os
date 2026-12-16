# Spec 013 — Tipo Habilidad y roadmap

- **Historias:** HU-65, HU-66, HU-67 (cálculo), HU-68 (`docs/requisitos/RF-HBL.md`)
- **ADR:** 0011, 0020 · **Decisiones:** P-32
- **Release:** R1c (tarea R1.15) · **Depende de:** specs 002, 004 y 007 · **Estado:** en construcción (`dev/r1`)

## Objetivo

Un mapa propio de habilidades conectadas, con el registro de lo aprendido, cuánto se retiene y qué parte del tiempo va dentro del roadmap.

## Criterios de aceptación

1. El check-in de un hábito Habilidad registra habilidad, qué aprendí, fuente, nuevo o repaso, si funciona, minutos deliberados y dificultad 1–5 (HU-65). Se pueden agregar notas desde el registro (spec 010).
2. SI los minutos son negativos o la dificultad está fuera de 1–5, ENTONCES se ve el error y no se guarda (formulario y base).
3. Al conectar Python → NumPy → PyTorch, la lista los muestra en los niveles 1, 2 y 3 y el grafo con flechas en ese orden (HU-66).
4. SI conecto una habilidad consigo misma, repito una conexión o cierro un ciclo, ENTONCES veo el error y no se crea (P-32: tampoco ciclos largos).
5. En el celular, Habilidades es una lista por niveles; el grafo es una vista opcional que se carga aparte (ADR 0020, RNF-05).
6. Retención = % de aciertos en los repasos de los 28 días que terminan hoy: verde ≥ 80, ámbar 50–79, rojo < 50, gris sin repasos; el nodo dice el % con texto (HU-67). Los repasos llegan con FSRS (spec 014); hasta entonces todo es gris.
7. Con 240 de 300 minutos de la semana en habilidades del roadmap se ve "80 % de tu tiempo dentro del roadmap" (HU-68).
8. Un registro en una habilidad fuera del roadmap se guarda y queda marcado como desvío; cambiar la habilidad después no reescribe el pasado.
9. KPI en Hoy: minutos deliberados de los últimos 7 días contra la meta semanal. Alerta: dos semanas con menos del 50 % del tiempo en el roadmap (prioridad 1).
10. RLS con dos usuarios en las tres tablas; los cálculos coinciden con `contracts/vectores-habilidades.json`.
