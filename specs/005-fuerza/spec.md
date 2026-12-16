# Spec 005 — Gimnasio: Fuerza con plan escrito

- **Historias:** HU-19, HU-20, HU-58, HU-59, HU-60, HU-50; HU-21 como apoyo (`docs/requisitos/RF-FUE.md`)
- **ADRs:** 0004, 0011, 0013 (check-in en tres niveles), 0015
- **Decisiones:** P-09 (series en `serie`), P-18 (manda el plan escrito)
- **Vectores:** `contracts/vectores-fuerza.json` (volumen, 1RM, sugerencia por RIR) y `contracts/vectores-plan-fuerza.json` (real vs. plan y propuesta)
- **Release:** R1a (tarea R1.6) · **Depende de:** spec 002 (núcleo) y 004 (check-in) · **Estado:** en construcción (`dev/r1`; falta T7 en el teléfono)

## Objetivo

Isaac y Pablo registran su gimnasio con su propio método (`docs/mi-vida.md` §3.1): al abrir un ejercicio ven lo anterior y el plan que se escribieron; registran las series con descanso; al terminar ven real vs. plan y escriben (o confirman) el plan de la próxima sesión. Todo en el celular, con una mano, entre series.

## Criterios de aceptación

**Rutinas (HU-19)**

1. CUANDO el usuario crea la rutina "Pierna" con ejercicios en orden y luego inicia el check-in del hábito de gimnasio con esa rutina, EL SISTEMA DEBE mostrar los ejercicios en ese orden.
2. CUANDO el usuario crea un ejercicio, EL SISTEMA DEBE pedir nombre y grupo muscular y usar por defecto rango 6–12 reps, incremento 2,5 kg y descanso 2:30, editables.

**Abrir un ejercicio (HU-58, HU-21)**

3. CUANDO el usuario abre un ejercicio en la sesión, EL SISTEMA DEBE mostrar "Anterior" (series de la última sesión con ese ejercicio en esa rutina), "Plan de hoy" (el plan vigente escrito o confirmado) y, aparte y en menor jerarquía, la propuesta de la app.
4. SI no hay plan vigente, ENTONCES EL SISTEMA DEBE mostrar "Anterior" y la propuesta, y un toque en la propuesta la convierte en el plan de hoy.
5. SI es la primera vez del ejercicio, ENTONCES EL SISTEMA DEBE mostrar "Primera vez: esta sesión es tu línea base" sin plan ni propuesta.

**Registrar series (HU-20, HU-60)**

6. CUANDO el usuario guarda una serie, EL SISTEMA DEBE guardar peso, reps, RIR opcional y el descanso real que la precedió, y arrancar el temporizador de descanso con el valor del ejercicio.
7. MIENTRAS corre el descanso, si la pantalla se bloquea o la app pasa a segundo plano, CUANDO el usuario vuelve EL SISTEMA DEBE mostrar el tiempo correcto (calculado desde la hora de inicio).
8. SI una serie tiene peso negativo o 0 reps, ENTONCES EL SISTEMA DEBE mostrar el error en esa serie y no guardarla.
9. El volumen y el 1RM estimado de cada ejercicio DEBEN coincidir con `contracts/vectores-fuerza.json` (HU-20: 1.417,5 kg y 79,2 kg).

**Cerrar la sesión (HU-59, HU-50, HU-58)**

10. CUANDO el usuario guarda la sesión, EL SISTEMA DEBE mostrar por ejercicio la diferencia de cada serie contra el plan (peso y reps) y el % de series que cumplieron o superaron el plan, según `contracts/vectores-plan-fuerza.json`.
11. CUANDO se muestra el resumen, EL SISTEMA DEBE mostrar por ejercicio el 1RM estimado y su cambio en %, el volumen y su cambio, energía, RPE y días desde la sesión anterior; si es la primera sesión del ejercicio, "Primera sesión: esta es tu línea base" sin porcentaje (HU-50).
12. CUANDO se muestra el resumen, EL SISTEMA DEBE proponer el plan de la próxima sesión por ejercicio según `contracts/vectores-plan-fuerza.json` (SUMAR_REPETICION, SUBIR_PESO o REPETIR_PLAN); el usuario lo confirma, lo edita o escribe otro. Nada queda como plan sin esa acción (P4).
13. SI el usuario no confirma ni escribe un plan para un ejercicio, ENTONCES ese ejercicio queda sin plan vigente (la próxima vez aplica el criterio 4).
14. CUANDO el usuario escribe un plan con peso ≤ 0 o 0 reps, EL SISTEMA DEBE mostrar el error y no guardarlo.
15. El usuario DEBE poder agregar una nota rápida de una línea a la sesión (va en `check_in.reflexion.nota`).

**Rendimiento y fricción**

16. Registrar una serie (peso y reps ya prellenados desde el plan o la anterior) DEBE tomar como máximo 2 toques; abrir el ejercicio siguiente, 1 toque (RNF-01, P6).

## Qué pasa cuando algo falla

- Sin conexión en el gimnasio: las series se guardan en el estado local de la sesión (Zustand persistido) y se envían al guardar la sesión; si sigue sin conexión, se avisa "Sin conexión: tu sesión queda guardada en este teléfono" y se reintenta al volver la red. La cola offline completa es R3 (ADR 0006); aquí solo se protege la sesión en curso.
- La base de datos rechaza la sesión: se muestra el error en español y la sesión no se pierde del teléfono.
- Dos pestañas o dispositivos abren la misma rutina: gana el último guardado; no hay edición simultánea.

## Fuera de alcance

- Récords, series por grupo muscular y gráficas de 1RM (HU-22, R2); peso corporal (HU-23, R2).
- Propuesta del plan por IA (R3): aquí la propuesta es la regla de código de los vectores.
- Packs de rutinas (HU-49).

## Preguntas abiertas

Ninguna bloqueante. La regla de propuesta (doble progresión con rango 6–12 e incremento 2,5 kg por defecto) se fijó en HU-59 el 2026-12-15 a partir de `mi-vida.md` §3.1; si Isaac quiere otra regla, se cambia primero el vector.
