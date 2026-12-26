# Spec 007 — Pantalla Hoy (R1a)

- **Historias:** HU-06, HU-43 (`docs/requisitos/RF-HOY.md`)
- **Decisiones:** P-11 (qué KPIs), P-12 (prioridad de alertas), P-13 (agenda solo de hábitos), P-14 (mapa de calor por estado)
- **Release:** R1a (tarea R1.10) · **Depende de:** specs 002, 004, 005 y 006 · **Estado:** en construcción (`dev/r1`)

## Objetivo

Que al abrir la app se vea en un vistazo cómo va el día y la semana: hasta 5 KPIs con valor vs. meta y tendencia, una sola alerta, la agenda de hábitos con su constancia y una vista Semana con mapa de calor.

## Criterios de aceptación

1. Hoy muestra como máximo 5 KPIs: el KPI principal del tipo de cada hábito activo, ordenados por número de check-ins en los últimos 28 días (P-11).
2. Cada KPI muestra nombre, valor, meta, unidad, una barra de progreso y la tendencia frente a la semana anterior ("sube", "baja", "igual" o el % de cambio) con el color según la dirección del KPI (`vectores-kpis.json`).
3. SI hay varias alertas, ENTONCES se muestra solo la de mayor prioridad; en empate, la del registro más reciente; sin registros, la primera (P-12, `vectores-alertas.json`).
4. Un hábito con dos fallos seguidos genera la alerta "No falles dos veces seguidas" (spec 006, criterio 4).
5. La agenda muestra solo los hábitos que tocan hoy, ordenados por hora, con su constancia de 28 días (P-13).
6. La vista Semana muestra lunes a domingo por hábito: hecho, parcial, no hecho, pendiente (hoy sin registro) y no tocaba, con leyenda en texto (P-14).
7. La vista Semana muestra por hábito el % de la semana cumplida y las sesiones vs. la meta semanal.
8. SIN hábitos, Hoy muestra el estado vacío con el botón "Nuevo hábito" y no muestra KPIs ni alerta.

## Qué pasa cuando algo falla

- Sin conexión: se muestra lo que haya en caché; si no hay, "No pudimos cargar tu día. Revisa tu conexión".
- Un tipo sin módulo ("Pronto") no aporta KPI ni alertas; el hábito sigue en la agenda.

## Fuera de alcance

- Elegir KPIs y detalle por KPI (HU-44, 45 · R2.6); comidas, tareas y repasos en la agenda (llegan con sus historias).
