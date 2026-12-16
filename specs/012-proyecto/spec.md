# Spec 012 — Tipo Proyecto ampliado

- **Historias:** HU-62, HU-63, HU-64 (`docs/requisitos/RF-PRO.md`)
- **ADR:** 0011, 0017 (metas por niveles), 0018 (notas) · **Decisiones:** P-20, P-31
- **Release:** R1c (tarea R1.14) · **Depende de:** specs 002, 004, 007 y 010 · **Estado:** en construcción (`dev/r1`)

## Objetivo

Saber si un proyecto avanza y si va en la dirección correcta: check-in de construcción en menos de 2 minutos, OKR trimestral e indicadores de avance semanales que separan disciplina de estrategia.

## Criterios de aceptación

1. El check-in Estándar de un hábito Proyecto registra proyecto, qué avancé, qué aprendí, bloqueos, siguiente paso concreto, horas de trabajo profundo y "¿me acerca a la meta?" (Sí / Parcial / No + una línea).
2. SI el siguiente paso está vacío, ENTONCES el formulario lo pide una vez y deja guardar.
3. Al abrir el proyecto, arriba aparecen el último siguiente paso y los bloqueos abiertos (los del registro más reciente).
4. El OKR se guarda como `objetivo` TRIMESTRAL con los resultados clave como hijos (P-31); con 1 o 5 resultados clave se ve "Usa de 2 a 4 resultados clave".
5. El % de cada resultado clave y del objetivo (promedio) lo calcula el código; actualizar el valor actual guarda su historial.
6. Un indicador "horas de trabajo profundo ≥ 8" con 6,5 en la semana está en rojo con su valor y su línea de 13 semanas.
7. Un indicador en rojo la última semana cerrada puede pasar a la lista de problemas con causa y acción (una vez por indicador y semana); la revisión semanal (spec 014) lo hace al cerrar.
8. Con todos los indicadores 4 semanas en verde y ningún resultado clave moviéndose: "Los indicadores van bien y el resultado no se mueve: revisa la estrategia".
9. Con 8 semanas seguidas en verde, la app sugiere subir la meta.
10. KPI en Hoy: horas profundas de la semana contra la meta del hábito. Alertas: más de 5 días sin check-in (prioridad 2) y tres "No me acerca" seguidos (prioridad 3).
11. RLS con dos usuarios en las cinco tablas; los cálculos coinciden con `contracts/vectores-proyecto.json`.

## Fuera de alcance

- Ficha Mom Test y tablero de validación (HU-33..36, aplazados por ADR 0015).
