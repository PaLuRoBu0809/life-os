# IA en Life OS

Revisado el 2026-12-15. Decisiones: ADR 0007 (OpenRouter `:free`), ADR 0012 (flujo), ADR 0014 (estudio), ADR 0019 (Claude por MCP). Reglas no negociables: `CLAUDE.md` §8.

## Dos capas

La app **funciona completa sin IA** (P4). Primero van registro, tablero y metas; la IA es una capa encima.

| Capa | Qué es | Cuándo | Release |
|---|---|---|---|
| **1. Agente básico dentro de la app** | OpenRouter `:free` (este documento): intérprete de notas y check-ins, preguntas de repaso desde notas o material (la persona confirma), propuesta del plan del siguiente entreno (la persona confirma), resúmenes cortos diarios y semanales | Lote nocturno y acciones puntuales | R3 |
| **2. Claude para análisis profundo** | La persona abre Claude con su propio plan; Claude lee sus datos por "Exportar mi semana" (HU-80) o por el conector MCP de solo lectura (HU-81, función `mcp`) | Cuando la persona quiera una retrospectiva | R2 |

Las dos capas reciben **solo cifras ya calculadas** por el código y nunca nombre, correo ni `user_id`. La capa 2 no tiene prompts propios en el repo: el control está en qué datos expone la función `mcp`.

## Qué hace la IA y qué no

| Hace | No hace |
|---|---|
| Interpreta texto o voz y lo convierte en datos del tipo para que la persona confirme | Calcular, sumar o comparar cifras |
| Explica qué cambió y la causa probable, citando cifras ya calculadas | Inventar preguntas de reflexión |
| Propone preguntas de estudio desde el material del tema | Generar preguntas sin material |
| Responde en el Coach usando funciones de consulta | Dar consejos médicos, dietas o asesoría de inversión |
| Comprime la semana en una memoria corta | Recibir nombre, correo o `user_id` |

## Flujo (lote nocturno)

```mermaid
flowchart LR
  C["Calculadora<br/>(código, 0 tokens)"] --> I["Intérprete<br/>(LLM rápido, solo si hay notas)"]
  I --> A["Analista<br/>(LLM)"]
  C --> A
  M["Memoria semanal"] --> A
  A --> R1["Revisor de cifras<br/>(código)"]
  R1 --> R2["Revisor de tono y riesgo<br/>(LLM distinto)"]
  R2 --> G["Guardar en analisis<br/>(aprobado o bloqueado)"]
  G --> M
```

### Resumen calculado (entrada del analista)

```json
{
  "area": "gimnasio",
  "sesion": "pierna",
  "ejercicios": [
    { "nombre": "sentadilla", "rm_hoy": 79.2, "rm_antes": 76.0, "delta_pct": 4.2 }
  ],
  "volumen": { "hoy": 6840, "antes": 7430, "delta_pct": -7.9 },
  "dias_desde_anterior": 7,
  "estado": { "energia": 2, "esfuerzo": 8, "contexto": ["dormi_mal", "dias_sin_ir"] },
  "alertas": ["banca_rm_cae_3_sesiones"],
  "memoria_semana": "Gimnasio 2/4; banca baja con poco sueño; estudio sube aciertos 55→68 %"
}
```

### Reglas del analista (en el prompt)

- Cita solo números que estén en el resumen, con el mismo valor.
- Máximo 90 palabras; 1 o 2 acciones concretas.
- Si no hay evidencia para una causa, dilo.
- Responde en JSON: `{ "texto": string, "cifras": number[], "acciones": string[] }`.

### Revisor de cifras (código, `validar-cifras.ts`)

Extrae los números del texto (incluyendo "2,1 %", "78,3 kg") y comprueba que cada uno esté en `cifras` y en el resumen (tolerancia de redondeo a 1 decimal). Si falla → `aprobado = false` y no se muestra.

## Presupuesto de solicitudes

| Modo | Solicitudes por usuario al día |
|---|---|
| Lote nocturno | ~3 (intérprete + analista + revisor) + 3/7 de la revisión semanal |
| Por check-in (solo con créditos) | ~3 por check-in con texto |
| Coach | ~2 por mensaje |

Con 2 usuarios, lote nocturno y 3 mensajes de Coach al día: ~19 solicitudes/día. Cabe en el límite sin créditos (50/día), pero sin margen para pruebas: **comprar 10 USD de créditos una vez** sube el límite a 1.000/día.

## Estudio (ADR 0014)

Prompt de generación: recibe solo los fragmentos del tema y pide `{ enunciado, respuesta, cita }` por pregunta, con niveles recordar, comprender y aplicar. El validador descarta las que tengan una `cita` que no exista literalmente (normalizando espacios y mayúsculas) en algún `fragmento_material.texto`.

## Evals

`evals/` tiene casos por función (`analista/`, `interprete/`, `preguntas-estudio/`). Se corren contra cada modelo de la lista antes de cambiar un prompt o un modelo y el resultado se anota en `evals/results.md` (regla del hook y de la CI).
