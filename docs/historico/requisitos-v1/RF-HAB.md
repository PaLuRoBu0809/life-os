# RF-HAB — Hábitos, check-in y recordatorios

Decisiones: ADR 0005 (push), ADR 0010 (constancia), ADR 0011 (tipos), ADR 0013 (check-in en tres niveles).

## HU-07 Crear hábito con asistente (Must · R1)
Como usuario quiero crear un hábito con un asistente, para que se mida según lo que es.
- Dado que abro "Nuevo hábito"
  Cuando avanzo
  Entonces recorro 6 pasos: tipo, objetivo (opcional), plan si-entonces, métrica y meta, reflexión, recordatorio
- Dado que elijo el tipo Fuerza
  Cuando llego a "Métrica y meta"
  Entonces vienen precargados el KPI y la meta del tipo (3 sesiones por semana) y puedo editarlos
- Dado que termino el asistente
  Cuando guardo
  Entonces el hábito aparece en Hoy los días elegidos y se muestra como frase: "Si salgo de clase, entonces voy al gimnasio"

## HU-08 Check-in en tres niveles (Must · R1)
Como usuario quiero registrar qué hice, cómo me sentí y qué aprendí, para que cada registro deje un aprendizaje y no solo un check.
- Dado que abro el check-in de un hábito
  Cuando elijo el nivel
  Entonces puedo cambiar entre Rápido (estado + nota), Estándar (+ datos del tipo, energía y contexto) y Profundo (+ por qué y qué ajusto)
- Dado que un hábito tiene nivel por defecto Estándar
  Cuando abro su check-in
  Entonces se abre en Estándar
- Dado que guardo un check-in de Fuerza con series
  Cuando la validación del esquema del tipo pasa
  Entonces se guarda y veo el resumen de la sesión (HU-50)
- Dado que los datos no cumplen el esquema del tipo (por ejemplo, reps negativas)
  Cuando guardo
  Entonces veo el error junto al campo y no se guarda nada

## HU-09 Recordatorio push (Must · R1)
Como usuario quiero recibir una notificación con la app cerrada cuando toca un hábito que no he hecho, para no olvidarlo.
- Dado que un hábito está programado a las 14:15 y no tiene check-in
  Cuando llega la hora
  Entonces recibo la notificación en ±2 min con el texto del plan si-entonces
- Dado que ya registré el check-in
  Cuando llega la hora
  Entonces no se envía nada
- Dado que toco la notificación
  Cuando abre la app
  Entonces llego directo al check-in de ese hábito

## HU-10 Límite de notificaciones (Must · R1)
Como usuario quiero un límite diario y horas de silencio, para que la app no se vuelva ruido.
- Dado que el límite es 4 por día (por defecto)
  Cuando ya se enviaron 4
  Entonces no se envían más ese día y los pendientes quedan solo en Hoy
- Dado que la franja de silencio es 22:00–07:00 (por defecto)
  Cuando un recordatorio cae en ella
  Entonces no se envía

## HU-11 Posponer una tarea (Should · R2)
Como usuario quiero posponer una tarea, para reorganizar el día sin borrarla.
- Dado que pospongo una tarea por quinta vez
  Cuando confirmo
  Entonces la app me pregunta si la elimino, la divido o la agendo

## HU-13 Resumen matutino (Could · R2)
- Dado que activé el resumen a las 07:00
  Cuando llega la hora
  Entonces recibo "Hoy: N hábitos, N tareas, N repasos"

## HU-46 "No lo hice" con motivo (Should · R2)
Como usuario quiero registrar que no lo hice y por qué, para descubrir qué me frena.
- Dado que marco "No lo hice"
  Cuando guardo
  Entonces debo elegir un motivo de la lista (cansancio, tiempo, olvido, clima, sin ganas, otro) y puedo dejar una nota
- Dado que llevo 4 semanas con un hábito
  Cuando abro su detalle
  Entonces veo sus 3 motivos más frecuentes de "No lo hice"

## HU-47 Objetivos con fecha (Should · R2)
Como usuario quiero crear objetivos con resultado y fecha que agrupen hábitos y tareas, para conectar lo diario con lo que quiero lograr.
- Dado que creo "Banca 80 kg en marzo" con el hábito de gimnasio
  Cuando registro sesiones
  Entonces el objetivo muestra su avance a partir del KPI del hábito (1RM estimado de banca)
