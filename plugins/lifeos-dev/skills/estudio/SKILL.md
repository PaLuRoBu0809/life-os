---
name: estudio
description: OBSOLETA desde el 2026-12-26, reemplazada por Aprendizaje (docs/requisitos/HU-APR-aprendizaje.md); solo sigue vigente lo de FSRS. Solo para leer código de web/. Cómo construir el tipo Estudio de Life OS (materias y temas, bloque de foco, recuerdo libre, autoevaluación, "qué aprendí", notas y nota necesaria, banco de preguntas y repaso por pregunta con FSRS, material con fragmentos). Úsala al tocar web/src/features/estudio o tipos/estudio.
---

> **Obsoleta.** Reemplazada por Aprendizaje (docs/requisitos/HU-APR-aprendizaje.md); solo sigue vigente lo de FSRS. No la uses para código nuevo.

# Estudio que mide aprendizaje

Fuente de verdad: ADR 0014, `docs/requisitos/RF-EST.md`, `contracts/vectores-estudio.json`.

El estudio se mide en tres capas: **esfuerzo** (minutos de foco), **aprendizaje** (aciertos sin apuntes, recuerdo libre, repasos al día) y **resultado** (notas). El KPI principal es el % de aciertos, con los minutos al lado.

## Flujo de una sesión

1. Elegir materia → tema (obligatorio, HU-53).
2. Bloque de 25 o 50 min; si se abandona, se guardan los minutos hechos.
3. Cierre:
   1. Recuerdo libre sin mostrar el material (HU-54).
   2. 3 a 5 preguntas del banco del tema (aprobadas y vencidas primero), cada una con respuesta y autocalificación `LO_SABIA` (1), `A_MEDIAS` (0,5) o `NO` (0) (HU-25).
   3. "¿Qué aprendí hoy?" en 1 a 3 frases (HU-26).
   4. Opcional: "¿Qué preguntaría el profe?" → pregunta `PROPIA` (HU-55).

## FSRS por pregunta

```ts
import { createEmptyCard, fsrs, Rating } from 'ts-fsrs';

const planificador = fsrs();                                  // parámetros por defecto
const calificacion = { LO_SABIA: Rating.Good, A_MEDIAS: Rating.Hard, NO: Rating.Again } as const;

export function repasar(estado: Card | null, resultado: keyof typeof calificacion, ahora: Date) {
  const tarjeta = estado ?? createEmptyCard(ahora);
  return planificador.next(tarjeta, ahora, calificacion[resultado]).card;  // guardar en repaso.estado_fsrs y vence_en
}
```

## Nota necesaria

`(meta − Σ porcentaje × valor) / (1 − Σ porcentajes evaluados)`; `INALCANZABLE` si supera la escala; `ASEGURADA` si es ≤ 0. Vectores en `contracts/vectores-estudio.json`.

## Preguntas generadas (R3)

Solo con material del tema y con la cita verificada por código (ver skill `ia-openrouter`). Sin material, no se generan: se ofrece recuerdo libre o preguntas propias.
