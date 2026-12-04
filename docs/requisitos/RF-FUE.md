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

## HU-21 Última sesión y sugerencia (Should · R1)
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
