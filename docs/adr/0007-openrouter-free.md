# ADR 0007 — IA con modelos gratuitos de OpenRouter

- **Estado:** reemplazada en parte por ADR 0021 (2026-12-26): sigue vigente solo para las funciones automáticas de la app
- **Fecha:** 2026-12-04
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Presupuesto cero para IA. El equipo ya usa OpenRouter `:free` en WEVEH (ADR 0004 de WEVEH). Límites verificados el 2026-12-04 en la [documentación de OpenRouter](https://openrouter.ai/docs/api/reference/limits): 20 solicitudes por minuto; 50 por día sin créditos; 1.000 por día tras comprar al menos 10 USD de créditos una vez (el umbral mira lo comprado en toda la vida de la cuenta). El límite es por cuenta, no por modelo.

## Opciones

1. **API de Claude**: mejor calidad, de pago.
2. **OpenRouter `:free`**: costo cero por token; calidad y disponibilidad variables (errores 429).
3. **Modelos locales**: sin costo, pero sin servidor donde correrlos.

## Decisión

OpenRouter `:free`, llamado solo desde `supabase/functions/_shared/ia/` con `fetch`, sin SDK de proveedor:

- `LIFEOS_IA_MODELOS`: lista de 2–3 modelos en orden de intento; ante 429, error o salida que no cumple el esquema, se prueba el siguiente (máximo 20 s por modelo, 45 s en total). Una llave inválida corta sin probar más.
- Salida estructurada con `response_format: json_schema` cuando el modelo lo soporte; el backend valida igual con Zod.
- Se guarda qué modelo respondió cada llamada y sus tokens (`uso_ia`).
- `LIFEOS_IA_TOPE_DIARIO` por debajo del límite de la cuenta; al acercarse, la app oculta las funciones de IA del día.
- **Recomendación: comprar 10 USD de créditos una vez** para pasar a 1.000 por día.
- **Privacidad**: en la configuración de OpenRouter se desactivan los endpoints gratuitos que pueden entrenar con las entradas o publicar prompts ([privacidad](https://openrouter.ai/docs/guides/features/privacy-and-logging)).

## Consecuencias

- La app no depende de la IA (RNF-09); todo número lo calcula el código (ADR 0012).
- El catálogo `:free` cambia: si aparece "not a valid model", se refresca con `GET /api/v1/models`, se reevalúa con `evals/` y se actualiza la lista.

## Cuándo revisarla

Si la calidad de los evals cae por debajo del umbral de `evals/results.md` con todos los modelos gratuitos disponibles.
