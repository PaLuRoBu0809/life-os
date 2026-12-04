# Resultados de los evals de IA

Se corren contra **cada modelo** de `LIFEOS_IA_MODELOS` antes de cambiar un prompt o la lista de modelos (ADR 0007, regla del hook y de la CI). Un modelo que falle un caso marcado `critico` sale de la lista. El resto se ordena por calidad, luego latencia y luego estabilidad. El evaluador propone el orden; lo cambia una persona.

Umbral mínimo para usar un modelo: 100 % de los casos críticos y ≥ 80 % del total.

## Historial

| Fecha | Función | Prompt (versión) | Modelo | Casos OK | Críticos | Latencia media | Decisión |
|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | Sin corridas todavía (la IA llega en R3) |
