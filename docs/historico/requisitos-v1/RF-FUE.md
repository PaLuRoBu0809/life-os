# RF-FUE — Fuerza / gimnasio

Cálculos con vectores en `contracts/vectores-fuerza.json`. Diseño: mockups "Check-in · Gimnasio" y "Resumen de sesión".

## HU-19 Rutinas (Must · R1)
Como usuario quiero crear rutinas con ejercicios y grupo muscular, para iniciar una sesión con un toque.
- Dado que creo la rutina "Pierna" con sentadilla, peso muerto rumano y prensa
  Cuando inicio el check-in del hábito de gimnasio
  Entonces aparecen esos ejercicios en orden

## HU-20 Registrar series (Must · R1)
Como usuario quiero registrar cada serie con peso, repeticiones y RIR, para medir mi progreso real.
- Dado que registro 3 series de sentadilla: 60×8 (RIR 3), 62,5×8 (RIR 2), 62,5×7 (RIR 1)
  Cuando guardo
  Entonces el volumen del ejercicio es 1.417,5 kg y el 1RM estimado es el máximo de Epley de sus series (79,2 kg con 62,5 × 8)
- Dado que escribo un peso negativo o 0 repeticiones
  Cuando guardo
  Entonces veo el error en esa serie

## HU-21 Última sesión y sugerencia (Should · R1) 🔁

Desde el 2026-12-14 (P-18) la sugerencia automática es **apoyo**: lo que manda es el plan que escribe el usuario (HU-58). La sugerencia se muestra junto al plan, nunca en su lugar.

Como usuario quiero ver mi última sesión y una sugerencia de carga mientras entreno, para aplicar sobrecarga progresiva.
- Dado que la última vez hice 60 kg × 8 con RIR 3
  Cuando abro el ejercicio
  Entonces veo "Anterior: 60 kg × 8, RIR 3" y la sugerencia "Sube a 62,5 kg"
- Dado que la última vez el RIR fue 1 o menos
  Cuando abro el ejercicio
  Entonces la sugerencia es "Repite la carga"

## HU-50 Comparativa al cerrar la sesión (Must · R1)
Como usuario quiero saber si gané, perdí o mantuve fuerza y volumen frente a la sesión anterior, junto a mi energía y contexto, para entender el resultado.
- Dado que guardo una sesión
  Cuando se abre el resumen
  Entonces veo por ejercicio el 1RM estimado y su cambio en %, el volumen total y su cambio, energía, RPE y días desde la sesión anterior
- Dado que es la primera sesión de un ejercicio
  Cuando veo el resumen
  Entonces dice "Primera sesión: esta es tu línea base", sin porcentaje

## HU-22 Récords y series por músculo (Should · R2)
- Dado que supero mi mejor 1RM estimado de un ejercicio
  Cuando guardo
  Entonces se marca como récord
- Dado que abro el área Gimnasio
  Cuando miro la semana
  Entonces veo series por grupo muscular y la gráfica de 1RM por ejercicio

## HU-23 Peso corporal (Could · R2)
- Dado que registro mi peso varios días
  Cuando veo la gráfica
  Entonces muestra la media móvil de 7 días además de los puntos

## HU-58 Plan de la próxima sesión escrito por el usuario (Must · R1)
Como usuario quiero escribir, al terminar un ejercicio, el peso y las reps que creo que haré la próxima vez, para entrenar con sobrecarga progresiva autorregulada (`mi-vida.md` §3.1).
- Dado que termino press de banca con 45 kg × 10
  Cuando escribo el plan "47,5 kg × 5" para la próxima sesión
  Entonces queda guardado para ese ejercicio en esa rutina
- Dado que abro el ejercicio en la siguiente sesión
  Cuando se muestra
  Entonces veo "Anterior: 45 kg × 10", "Plan de hoy: 47,5 kg × 5" y, aparte, la propuesta de la app
- Dado que no escribí plan
  Cuando abro el ejercicio
  Entonces veo "Anterior" y la propuesta de la app, y un toque la convierte en el plan de hoy
- Dado que escribo un peso negativo o 0 reps en el plan
  Cuando guardo
  Entonces veo el error en el plan y no se guarda

## HU-59 Real vs. plan y propuesta del siguiente plan (Must · R1)
Como usuario quiero ver cuánto me desvié del plan en cada serie y recibir una propuesta para la siguiente sesión, para ajustar mi predicción.
- Dado que el plan es 47,5 × 5 y hago 47,5 × 7, 47,5 × 6 y 47,5 × 5
  Cuando guardo la sesión
  Entonces cada serie muestra su diferencia (+2, +1 y 0 reps) y el 100 % de las series cumplió o superó el plan
- Dado ese mismo resultado y el rango de reps del ejercicio 6–12
  Cuando se calcula la propuesta (doble progresión)
  Entonces la app propone "47,5 × 8" (mejor serie + 1 rep, mismo peso) y la guarda como plan solo si confirmo o la edito
- Dado que la mejor serie llega al tope del rango (12 reps)
  Cuando se calcula la propuesta
  Entonces propone subir el peso un incremento (2,5 kg por defecto) con las reps del mínimo del rango
- Dado que ninguna serie llegó a las reps del plan
  Cuando se calcula la propuesta
  Entonces propone repetir el plan
- Dado que una serie usa un peso distinto al del plan
  Cuando se compara
  Entonces la diferencia se muestra en peso y en reps, y esa serie cuenta como cumplida si peso ≥ plan y reps ≥ plan

## HU-60 Temporizador de descanso (Should · R1)
- Dado que guardo una serie
  Cuando empieza el descanso
  Entonces corre un temporizador con el descanso por defecto del ejercicio (2:30 si no hay otro) y el tiempo real queda en la serie
- Dado que la pantalla se bloquea durante el descanso
  Cuando vuelvo a la app
  Entonces el temporizador muestra el tiempo correcto (se calcula desde la hora de inicio, no por conteo)
