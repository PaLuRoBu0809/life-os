# Spec 013 — Mover bloques y registro rápido

- **Historias:** HU-HOY-10, 12 (`docs/requisitos/HU-HOY-hoy-historial-avisos.md`)
- **Decisiones:** Hoy 4, R1-2 · **ADRs:** 0017, 0019
- **Release:** R1 · **Estado:** en construcción (falta probarla en un Android)

## Objetivo

Reacomodar el día cuando algo cambia y registrar lo que se hizo fuera del plan, sin salir de Hoy.

## Criterios de aceptación

Los de las historias, más estos:

1. **Dado** un bloque planeado, **cuando** lo arrastro, **entonces** se mueve de 5 en 5 minutos, sin salirse del día y sin cambiar su duración.
2. **Dado** un bloque que estoy moviendo, **cuando** toco Listo, **entonces** se guarda; antes de eso no se guarda nada.
3. **Dado** un bloque movido, pasado o quitado, **cuando** toco Deshacer, **entonces** queda como estaba.
4. **Dado** que uso TalkBack, **cuando** abro las acciones del bloque, **entonces** puedo mover o cambiar la duración con dos campos de hora, sin arrastrar.
5. **Dado** un bloque que paso a otro día, **cuando** se guarda, **entonces** el de hoy queda `movido` (no cuenta en la constancia) y aparece uno nuevo ese día con los mismos datos.
6. **Dado** un registro rápido, **cuando** lo guardo, **entonces** queda como un bloque `hecho` con origen `registro_rapido`.

## Fuera de alcance

- Opciones de día perdido al quitar el gimnasio (HU-HOY-10.3): E16.
- Nota rápida: E32. Las sesiones de gimnasio se registran con su cierre simple hasta la E16.
- Arrastrar hasta el borde para que la lista avance sola: se usan los campos de hora.
