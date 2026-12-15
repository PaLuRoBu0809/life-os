# Preguntas abiertas

Revisado el 2026-12-04. Una pregunta abierta bloquea las historias que afecta. Al decidirla se anota la respuesta, la fecha y, si es difícil de revertir, un ADR.

| ID | Pregunta | Afecta | Propuesta | Estado |
|---|---|---|---|---|
| P-01 | ¿Pablo usa iPhone o Android? | HU-02, HU-09 (esfuerzo en la guía de iOS) | Hacer la guía de iOS en R0 de todos modos | Abierta |
| P-02 | ¿Login con Google, enlace mágico o ambos? | HU-01 | Ambos | Abierta |
| P-03 | ¿Se compran los 10 USD de créditos de OpenRouter? | R3, RNF-15 | Sí, antes de R3 | Abierta |
| P-04 | ¿Nombre definitivo de la app y del repo? | R0.1 | "Life OS" / `life-os` | Abierta |
| P-05 | ¿Cuál es la meta de calorías y proteína y quién la define? | HU-37, KPI de calorías | El usuario la escribe; la app no calcula metas nutricionales | Abierta |
| P-06 | ¿Se suben PDF de material protegidos por derechos (diapositivas del curso)? | HU-57 | Solo para uso personal, en un bucket privado; nunca se comparten | Abierta |
| P-07 | ¿A qué hora corre el lote nocturno? | R3.3 | 03:00 en la zona horaria del usuario | Abierta |
| P-08 | ¿Cómo se aplica "un check-in por hábito y día" si la excepción (`config.variasPorDia`) vive en `habito` y un índice único no puede leerla? | R1.1, HU-08 | Columna `check_in.secuencia smallint default 1` y `unique (habito_id, fecha, secuencia)`; solo los hábitos con varias sesiones al día usan `secuencia > 1` (lo valida la app) | Propuesta (PR `dev/alcance-mvp`) |
| P-09 | En Fuerza, ¿las series viven en `serie` o en `check_in.datos`? | R1.6, ADR 0004 | `serie` es la fuente de verdad; `check_in.datos` de Fuerza guarda solo `{ rutinaId, duracionMinutos }` | Propuesta |
| P-10 | ¿Qué forma tiene `check_in.datos` en el tipo Personalizado? | R1.5, HU-15 | `{ valores: { [metricaId]: valor } }`, validado con un esquema Zod armado desde `metrica_personalizada` | Propuesta |
| P-11 | ¿Qué KPIs muestra Hoy en R1a si HU-45 (elegir KPIs) es de R2? | R1.10, HU-06 | KPI principal de cada hábito activo, máximo 5, ordenados por número de check-ins en 28 días | Propuesta |
| P-12 | ¿Cuál es "la alerta de mayor prioridad"? | R1.10, HU-06 | `ReglaAlerta` gana `prioridad: number` (mayor gana; empate: la más reciente); vectores en `contracts/vectores-alertas.json` | Propuesta |
| P-13 | HU-06 pide comidas, tareas y repasos, que son de R2 | R1.10 | En R1a la agenda muestra solo hábitos; comidas, tareas y repasos entran con sus historias | Propuesta |
| P-14 | ¿Qué es "más intenso con más volumen" en el mapa de calor y cómo se calculan "horas de foco" y "días en meta"? | R1.10, HU-43 | En R1a la intensidad depende solo del estado (HECHO, PARCIAL, NO_HECHO); KPIs semanales: % de la semana cumplida y sesiones vs meta. Volumen y foco llegan con Estudio y R2 | Propuesta |
| P-15 | HU-25 (Must R1) usa "las preguntas del tema", pero el banco (HU-55) es de R2 | R1.7, HU-25 | HU-25 pasa a R1b con Estudio y adelanta lo mínimo de HU-55: escribir preguntas propias del tema | Propuesta |

## Decididas

| ID | Decisión | Fecha |
|---|---|---|
| — | — | — |
