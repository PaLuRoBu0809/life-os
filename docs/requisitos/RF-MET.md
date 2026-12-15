# RF-MET — Metas por niveles

Decisión: ADR 0017 (se extiende `objetivo`). Cálculo de avance en `web/src/features/metas/domain/` con `contracts/vectores-metas.json`. Fuente: `mi-vida.md` §7. Incluye HU-47.

## HU-71 Metas por niveles enlazadas (Must · R1c)
Como usuario quiero crear metas diarias, semanales, mensuales, trimestrales y semestrales en cada área, enlazadas a la del nivel superior, para que lo de hoy sirva a lo del semestre.
- Dado que tengo la meta mensual "+5 kg en press de banca"
  Cuando creo la semanal "4 sesiones de gimnasio" y la enlazo
  Entonces la semanal aparece debajo de la mensual
- Dado que intento enlazar una meta a otra de igual o menor horizonte, o de otro usuario
  Cuando guardo
  Entonces veo el error y no se enlaza
- Dado que creo una meta sin medición (por ejemplo, "ser constante")
  Cuando guardo
  Entonces la app pide cómo se mide: un KPI de un hábito o un conteo de check-ins con meta numérica
- Dado que edito o archivo una meta
  Cuando guardo
  Entonces sus metas hijas quedan sin padre, no se borran

## HU-72 Avance automático (Must · R1c)
- Dado que la meta semanal es "4 sesiones de gimnasio" y esta semana hay 3 check-ins HECHO del hábito
  Cuando abro Metas
  Entonces el avance es 75 %, sin marcar nada a mano
- Dado que una meta tiene metas hijas y ninguna medición propia
  Cuando se calcula su avance
  Entonces es el promedio del avance de sus hijas
- Dado que termina el periodo de una meta
  Cuando abro Metas
  Entonces la meta queda cerrada con su % final y no cambia aunque luego edite check-ins de ese periodo
