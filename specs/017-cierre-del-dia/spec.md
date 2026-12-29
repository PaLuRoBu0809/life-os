# Spec 017 — Cierre del día

- **Historias:** HU-HOY-13, 14 y 15 (`docs/requisitos/`)
- **Decisiones:** Hoy 2 (cierre del día) · **ADRs:** 0010, 0017, 0019, 0020
- **Release:** R1 · **Estado:** en construcción (falta probarla en un Android)

## Objetivo

Que el día termine solo, muestre lo que se hizo sin reproches y deje guardados sus números.

## Criterios de aceptación

Los de las historias, más estos:

1. **Dado** un día cerrado, **cuando** agrego un bloque al plan de hoy, **entonces** el día vuelve a estar en marcha.
2. **Dado** el resumen de noche, **cuando** toco "Ver el día" o termino en Descansa, **entonces** vuelvo a Hoy y puedo abrir el resumen otra vez.
3. **Dado** un bloque cerrado en un teléfono, **cuando** otro sin conexión pasa la medianoche con ese bloque abierto, **entonces** al sincronizar queda como se cerró y no aparece ningún aviso.
4. **Dado** que corrijo un bloque de un día pasado, **cuando** se guarda, **entonces** los números de ese día se rehacen.

## Decisiones provisionales

- **"El último bloque"** es el último que quedaba abierto del plan, sea la hora que sea. Quien planea solo un entreno a las 6 ve el resumen a las 7. Quitar o mover el último no cierra el día: espera a la hora de cierre.
- **Lo registrado aparte** suma tiempo, pero no entra en "X de Y" ni en el % del plan: no premia ni castiga.
- **"X de Y bloques"** cuenta los hechos en parte; el % les da la mitad (ADR 0010).
- **A la hora de cierre ya no sale Organiza tu día**, aunque no se haya organizado.
- **El resumen se ve una vez por cierre** mientras la app siga abierta; al abrirla de nuevo, vuelve a salir.
- **Un bloque que cruza la medianoche** sigue abierto hasta su hora de terminar.
- **Tiempo de un bloque a medias:** su duración planeada, porque no se pregunta otra.

## Fuera de alcance

- Tareas, temas, tarjetas y páginas en las tarjetas de área (sus etapas en R2 y R3): por ahora muestran el título y cómo fue.
- ¿La aplicaste? (HU-HOY-14.3, E26): aún no hay Ideas para hoy.
- `estado_meta` y `resumen_semana` (E23, E38).
