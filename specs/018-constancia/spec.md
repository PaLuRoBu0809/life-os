# Spec 018 — Constancia de 28 días

- **Historias:** la cifra de HU-HOY-17.2 y el cálculo de HU-MET-12 (`docs/requisitos/`); sus pantallas llegan en la E35 y la E39
- **Decisiones:** M7, A6, R1-1 · **ADRs:** 0010, 0020
- **Release:** R1 · **Estado:** en construcción (falta probarla en un Android)

## Objetivo

Ver en Hoy un solo número que diga si se está sosteniendo el ritmo, sin rachas que vuelvan a cero.

## Criterios de aceptación

1. **Dado** los bloques planeados de los últimos 28 días, **cuando** abro Hoy, **entonces** veo cumplidos ÷ planeados en % y cuántos bloques son; uno hecho en parte cuenta la mitad.
2. **Dado** días sin plan, **cuando** se calcula, **entonces** no cuentan.
3. **Dado** un área en pausa, **cuando** se calcula, **entonces** no cuentan sus bloques desde el día de la pausa.
4. **Dado** que el día sigue abierto, **cuando** veo la cifra, **entonces** lo que me falta por hacer hoy no la baja.
5. **Dado** que no he planeado nada en 28 días, **cuando** abro Hoy, **entonces** no aparece la cifra.

## Decisiones provisionales

- **Hoy entra al cerrar el día.** Con el día abierto, los 28 días terminan ayer.
- **Un área apagada** sigue contando lo que ya se había planeado; solo la pausa lo excluye.
- **Al quitar la pausa** se pierde desde cuándo estaba: lo que quedara planeado en esos días volvería a contar. Se resuelve al construir la pausa (HU-AJU-13, E40).

## Fuera de alcance

- Constancia por área y mes a mes (E39) y constancia del ciclo de gimnasio (E19).
