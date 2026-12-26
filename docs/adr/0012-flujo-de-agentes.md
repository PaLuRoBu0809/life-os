# ADR 0012 — Flujo de agentes: código + 3 roles de LLM

- **Estado:** reemplazada en parte por ADR 0021 (2026-12-26): el Coach pasa a Claude vía MCP; el revisor de cifras sigue
- **Fecha:** 2026-12-04
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Los modelos gratuitos tienen pocas solicitudes diarias (ADR 0007) y no son fiables con la aritmética. El primer diseño del equipo tenía cuatro agentes LLM: oyente, progreso, analista y revisor.

## Opciones

1. **Cuatro agentes LLM**: el agente de progreso gasta solicitudes y puede equivocarse en las cuentas.
2. **Un solo agente**: barato, pero sin verificación.
3. **Código + tres roles de LLM**.

## Decisión

1. **Calculadora de progreso (código, 0 tokens)**: SQL y TypeScript calculan volumen, 1RM, aciertos, tendencias y alertas, y arman un resumen JSON de unos 300 tokens.
2. **Intérprete (LLM rápido)**: solo si hay texto o voz; lo convierte en datos del tipo (JSON validado con el esquema Zod) y etiquetas de contexto.
3. **Analista (LLM)**: recibe resumen + check-in interpretado + memoria semanal + manual del tipo; devuelve qué cambió, la causa probable con evidencia y 1–2 acciones (máximo 90 palabras).
4. **Revisor**: el **código** verifica que cada número citado exista en el resumen; un **modelo distinto** al analista revisa tono y riesgo (sin consejos médicos ni de dietas extremas). Si falla, no se muestra.
5. **Memoria (código)**: guarda el análisis y cada domingo comprime la semana en unos 200 tokens.

Por defecto corre en **lote nocturno** (una corrida por usuario al día: unas 3 solicitudes). El análisis por check-in queda para cuando haya créditos.

## Consecuencias

- De 2 a 4 veces menos solicitudes que el diseño original; ninguna cifra inventada.
- El Coach (HU-52) usa el mismo resumen y funciones de consulta en lugar de leer tablas crudas.
