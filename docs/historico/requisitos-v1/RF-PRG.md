# RF-PRG — Progreso y revisión semanal

Decisión: ADR 0010. Vectores: `contracts/vectores-constancia.json`.

## HU-39 Constancia de 28 días (Must · R1)
Como usuario quiero ver el % de días cumplidos de cada hábito en 4 semanas, para medir constancia sin que un fallo me desmotive.
- Dado que un hábito tocaba 12 días en los últimos 28 y cumplí 9
  Cuando veo su constancia
  Entonces es 75 %
- Dado que un registro es `PARCIAL`
  Cuando se calcula la constancia
  Entonces cuenta como 0,5
- Dado que fallé dos días seguidos en que tocaba
  Cuando abro Hoy
  Entonces el hábito se marca con "No falles dos veces seguidas"
- Dado que fallé un día
  Cuando miro el hábito
  Entonces no hay ningún contador que vuelva a cero

## HU-40 Revisión semanal (Must · R2)
Como usuario quiero una revisión cada domingo con el resumen de todas las áreas y tres preguntas, para ajustar la semana siguiente.
- Dado que es domingo
  Cuando abro la revisión
  Entonces veo los KPIs semanales de cada área y respondo: qué funcionó, qué no, y mis 3 prioridades
- Dado que guardo la revisión
  Cuando la semana siguiente abro Hoy
  Entonces mis 3 prioridades aparecen arriba de la agenda el lunes
