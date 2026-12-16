# Spec 009 — Bienestar / mindset

- **Historias:** HU-70 (`docs/requisitos/RF-LEC.md`)
- **Decisiones:** P-30 (KPI y definición de "rendimiento")
- **Release:** R1b (tarea R1.12) · **Depende de:** specs 002, 004 y 006 · **Estado:** en construcción (`dev/r1`)

## Objetivo

Registrar cómo me siento en menos de un minuto y verlo junto al resto de mi vida. Datos de salud: lenguaje neutro, sin diagnósticos.

## Criterios de aceptación

1. El check-in Estándar de un hábito Bienestar pide ánimo (1–5); una palabra, energía (1–5), enfoque (1–5), horas de sueño, qué funcionó, qué no y una lección son opcionales.
2. SIN ánimo, ENTONCES no se guardan los datos del tipo y se ve "Elige cómo está tu ánimo, de 1 a 5".
3. El KPI de Hoy es el ánimo promedio de los últimos 7 días, con 1 decimal, sobre 5 (P-30).
4. La vista Mindset muestra los promedios de 7 días de ánimo, energía, enfoque y sueño, y las últimas lecciones.
5. La relación energía vs. rendimiento se muestra solo si el código la calcula con al menos 8 pares; si no, "Aún no hay datos suficientes". Rendimiento = % de los otros hábitos que tocaban ese día y se cumplieron; hoy no cuenta (P-30).
6. La relación se describe sin causalidad ("Una relación no dice qué causa qué").
7. Alerta (prioridad 2): tres noches seguidas registradas con menos de 6 horas de sueño.
8. Los cálculos coinciden con `contracts/vectores-bienestar.json`.

## Fuera de alcance

- Meditación y relaciones con otras áreas calculadas por la IA (R3).
