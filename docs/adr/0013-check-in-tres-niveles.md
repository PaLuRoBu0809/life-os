# ADR 0013 — Check-in en tres niveles

- **Estado:** reemplazada por ADR 0019 (2026-12-26)
- **Fecha:** 2026-12-04
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Un check no enseña nada ("para eso uso una app de notas"), pero un formulario largo obligatorio mata la constancia (RNF-01).

## Decisión

Tres niveles, con nivel por defecto configurable por hábito:

| Nivel | Tiempo | Qué pide |
|---|---|---|
| Rápido | ≤ 10 s | Estado (hecho, parcial, no lo hice) + nota opcional (texto o voz) |
| Estándar | ≤ 60 s | + datos del tipo, energía (1–5) y chips de contexto + "¿Cómo te fue y qué aprendiste?" |
| Profundo | ≤ 3 min | + esfuerzo (RPE), "¿Por qué crees que salió así?" y "¿Qué ajusto la próxima vez?" |

"No lo hice" pide un motivo de lista (HU-46). Las preguntas de reflexión vienen del tipo y de reglas condicionales (si la energía es ≤ 2, pregunta por el sueño); **la IA no inventa preguntas**.

## Consecuencias

- `check_in` guarda `nivel`, `estado`, `energia`, `esfuerzo`, `contexto[]`, `reflexion` (jsonb) y `datos` (jsonb del tipo).
- La nota rápida en texto libre se interpreta en el lote nocturno (ADR 0012) y lo extraído se propone para confirmar.
