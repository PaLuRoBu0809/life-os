# Spec 015 — Metas por niveles y revisión semanal

- **Historias:** HU-71, HU-72 (`RF-MET`), HU-40 (`RF-PRG`, adelantada a R1c como dice `tareas.md`)
- **ADR:** 0017 · **Decisiones:** P-33
- **Release:** R1c (tarea R1.17) · **Depende de:** specs 002, 004 y 012 · **Estado:** en construcción (`dev/r1`)

## Objetivo

Que lo de hoy sirva a lo del semestre: metas de diaria a semestral enlazadas, con avance calculado desde los check-ins, y una revisión cada domingo que deja 3 prioridades arriba en Hoy.

## Criterios de aceptación

1. Una meta se crea con horizonte, área, padre opcional y medición; su periodo (día, semana de lunes a domingo, mes, trimestre o semestre) lo deriva el código de la fecha de hoy (HU-71).
2. La semanal "4 sesiones de gimnasio" enlazada a la mensual "+5 kg en press de banca" aparece debajo de ella; la pantalla muestra dos niveles a la vez (ADR 0017).
3. SI enlazo a una meta de igual o menor horizonte, o de otro usuario, ENTONCES veo el error y no se enlaza (app y trigger).
4. SI creo una meta sin medición, ENTONCES la app pide cómo se mide: contar los check-ins HECHO de un hábito con una meta numérica, o el promedio de sus metas hijas (P-33).
5. SI archivo una meta (o bajo su horizonte), ENTONCES sus hijas quedan sin padre y no se borran.
6. Con meta 4 y 3 check-ins HECHO en la semana el avance es 75 %, sin marcar nada (HU-72). Sin medición propia, el promedio de las hijas. Un resultado clave de OKR usa su propio %.
7. Al terminar el periodo, la meta se cierra con su % final al abrir Metas y no cambia aunque se editen check-ins de ese periodo (HU-72).
8. La revisión semanal (el domingo, de la semana que termina; otro día, de la anterior) muestra por área los días cumplidos contra los planeados de cada hábito y pide qué funcionó, qué no y 3 prioridades (HU-40).
9. Al cerrar la revisión, los indicadores de Proyecto en rojo la última semana cerrada pasan a la lista de problemas (spec 012, criterio 7).
10. La semana siguiente, las 3 prioridades aparecen arriba de la agenda en Hoy (desde el lunes y toda esa semana).
11. RLS con dos usuarios en `revision_semanal`; los cálculos coinciden con `contracts/vectores-metas.json`.
