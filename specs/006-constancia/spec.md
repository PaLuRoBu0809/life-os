# Spec 006 — Constancia de 28 días

- **Historias:** HU-39 (`docs/requisitos/RF-PRG.md`)
- **ADR:** 0010 (constancia en vez de rachas)
- **Release:** R1a (tarea R1.9) · **Depende de:** spec 002 (núcleo) y 004 (check-in) · **Estado:** en construcción (`dev/r1`)

## Objetivo

Medir la constancia de cada hábito sin castigar: % de días cumplidos entre los que tocaban en las últimas 4 semanas, con el aviso "No falles dos veces seguidas" y sin contadores que vuelven a cero.

## Criterios de aceptación

1. CUANDO un hábito tocaba 12 días de los últimos 28 y se cumplieron 9, EL SISTEMA DEBE mostrar 75 %.
2. Un registro `PARCIAL` cuenta 0,5; `NO_HECHO` y un día que tocaba sin registro cuentan 0.
3. Los días en que no tocaba, los anteriores a la creación del hábito y hoy sin registro (el día no ha terminado) no cuentan.
4. SI los dos días más recientes en que tocaba valen 0, ENTONCES el hábito muestra "No falles dos veces seguidas" en Progreso y en Hoy.
5. SI el hábito no tocó ningún día de la ventana, ENTONCES no se muestra % ("—").
6. Ninguna pantalla muestra rachas que vuelven a cero; Progreso muestra los 28 días como puntos de color.
7. Los cálculos coinciden con `contracts/vectores-constancia.json`.

## Qué pasa cuando algo falla

- Sin conexión: se muestra lo que haya en caché; si no hay, "No pudimos cargar tu progreso. Revisa tu conexión".

## Fuera de alcance

- Detalle por hábito con gráfico (HU-44, R2.6) y ranking de motivos (HU-46).
