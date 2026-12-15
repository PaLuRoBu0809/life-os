# Spec 004 — Check-in en tres niveles

- **Historias:** HU-08 (`docs/requisitos/RF-HAB.md`); adelanta de HU-46 el motivo obligatorio de "No lo hice" (el ranking de motivos sigue en R2). RNF-01 (un toque).
- **ADRs:** 0013 (tres niveles), 0011 (tipos), 0006 (id en el cliente)
- **Release:** R1a (tarea R1.4) · **Estado:** en construcción

## Objetivo

Desde Hoy la persona marca un hábito con un toque o abre su registro completo en el nivel por defecto del hábito, y cada registro deja estado, cómo se sintió y qué aprendió.

## Criterios de aceptación

1. (HU-08) En el registro puedo cambiar entre Rápido (estado + nota), Estándar (+ energía, contexto y "¿Cómo te fue y qué aprendiste?") y Profundo (+ esfuerzo, "¿Por qué crees que salió así?" y "¿Qué ajustas la próxima vez?").
2. (HU-08) El registro se abre en el nivel por defecto del hábito.
3. (RNF-01) En Hoy, un toque marca el hábito como Hecho (nivel Rápido) y el botón pasa a mostrar el estado.
4. (HU-46) "No lo hice" exige un motivo de la lista (cansancio, tiempo, olvido, clima, sin ganas, otro).
5. (ADR 0013) Energía ≤ 2 añade "¿Cómo dormiste?"; el contexto "Molestia" añade "¿Dónde te molesta y desde cuándo?".
6. Se guarda solo lo del nivel elegido: si lleno Profundo y vuelvo a Rápido, no se guarda lo que ya no veo.
7. Hay un registro por hábito y día: volver a guardar lo edita, no lo duplica (P-08, upsert por `habito_id, fecha, secuencia`).
8. Si falta el estado o el motivo, el error aparece junto al campo y no se guarda nada.

## Qué pasa cuando algo falla

- Sin conexión o la base rechaza: "No pudimos guardar. Inténtalo de nuevo."; la pantalla conserva lo escrito. El botón de un toque se pone rojo y se puede reintentar. (Cola offline: R3.6.)

## Fuera de alcance

- Datos del tipo: series de Fuerza (spec 005) y métricas de Personalizado (R1.5). El registro avisa que llegan con su módulo; `check_in.datos` queda `{}`.
- Varias sesiones por día (`secuencia > 1`), ranking de motivos (HU-46, R2), nota por voz (R3).
