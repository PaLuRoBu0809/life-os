# Spec 015 — Gimnasio: configuración

- **Historias:** HU-GYM-01 a 08 y HU-AJU-07 (`docs/requisitos/`). HU-GYM-09 se completa en la E37.
- **Decisiones:** Gimnasio (17 dic), A3, R1-1 · **ADRs:** 0017, 0019, 0020
- **Release:** R1 · **Estado:** en construcción (falta probarla en un Android)

## Objetivo

Dejar listas las rutinas y el ciclo, para que Hoy sepa qué entreno toca y lo proponga.

## Criterios de aceptación

Los de las historias, más estos:

1. **Dado** que ya armé el ciclo en Gimnasio, **cuando** miro la tarjeta de pasos pendientes de Hoy, **entonces** Gimnasio no aparece.
2. **Dado** un entreno planeado hoy, **cuando** cambio la rutina del día, **entonces** el bloque cambia de rutina; si elijo Descanso, sale del día.
3. **Dado** que edito o rehago el ciclo, **cuando** guardo, **entonces** los días que ya pasaron quedan como fueron.
4. **Dado** que reordeno pasos, **cuando** no cambio "Hoy empieza en", **entonces** hoy sigue tocando lo mismo.
5. **Dado** que borro la rutina que tocaba hoy, **cuando** confirmo, **entonces** hoy pasa a tocar lo que le seguía.

## Decisiones provisionales

- **% de grasa:** la historia pide cintura y cuello, y con esas dos medidas la fórmula de la Marina solo existe para hombres. La de mujeres necesita también la cadera. La pantalla lo dice.
- **El ciclo avanza un paso por día**, no por sesión. Si un entreno no se hizo, la E16 pregunta cómo seguir.
- **Rehacer el ciclo o volver a un paso anterior empieza otra vuelta.** La anterior queda como iba.
- **"Seguir desde aquí"** salta a la próxima vez que esa rutina aparece en el ciclo. Si no está en el ciclo, solo se puede "por hoy".
- **Descanso y salto son del ejercicio**, no de la rutina: cambian en todas las que lo usan.
- **Hora de costumbre:** la del medio de los últimos 10 entrenos. Sin entrenos anteriores, va al comienzo del hueco y dura 1 h.
- **El día de Descanso** se ve en Hoy como una tarjeta y no como un bloque: no ocupa hora ni entra en los 28 días.
- **Botones en negro y no en naranja como el mockup:** blanco sobre `#D9480F` da un contraste de 4,3 y RNF-04 pide 4,5.

## Fuera de alcance

- Paso 5, metas sugeridas: el paso existe y queda pendiente en Ajustes hasta la E19.
- Empezar la sesión, mejor marca al buscar un ejercicio y opciones al faltar (E16).
- Días previstos en Historial (HU-GYM-07.2, E35) y evento en Google Calendar (HU-GYM-09, E37).
- Total de fuerza (E19) y avisos (E35) en Ajustes del gimnasio.
