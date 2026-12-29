# Spec 014 — Organiza tu día

- **Historias:** HU-HOY-01 a 06 y HU-HOY-18, criterios 1, 3 y 4 (`docs/requisitos/HU-HOY-hoy-historial-avisos.md`)
- **Decisiones:** Hoy 3, R1-2 · **ADRs:** 0018, 0019
- **Release:** R1 · **Estado:** en construcción (falta probarla en un Android)

## Objetivo

Revisar el día en menos de 2 minutos, elegir el foco y comenzar, con los recordatorios puestos.

## Criterios de aceptación

Los de las historias, más estos:

1. **Dado** que aún no tengo áreas activas, **cuando** abro la app, **entonces** voy directo a Hoy: no hay nada que organizar.
2. **Dado** que son menos de las 4:00 am, **cuando** abro la app, **entonces** no sale: sigue siendo la noche anterior.
3. **Dado** Organiza tu día, **cuando** toco "Ahora no", **entonces** voy a Hoy y queda una tarjeta para volver. Al abrir la app de nuevo, sale otra vez.
4. **Dado** un bloque nuevo, movido o quitado, **cuando** cambia, **entonces** sus recordatorios se reprograman, haya tocado o no Comenzar mi día.
5. **Dado** un recordatorio que no puede sonar, **cuando** llega su hora, **entonces** entra a la bandeja; si el plan cambió antes, no entra.
6. **Dado** los recordatorios que ya sonaron hoy, **cuando** se reprograma, **entonces** cuentan para el límite.

## Fuera de alcance

- Repasos (E29), Ideas para hoy (E26) y eventos de Google (E36) en el plan.
- Ideas para los huecos: el mecanismo está; Gimnasio propone desde la E15 y las demás áreas en R2 y R3. Mientras tanto, el hueco se llena a mano.
- Foco según una meta en riesgo: hasta que haya metas se propone el bloque más largo.
