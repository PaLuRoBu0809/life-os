# Preguntas abiertas

Revisado el 2026-12-26. Una pregunta abierta bloquea las historias que afecta. Al decidirla se anota la respuesta, la fecha y, si es difícil de revertir, un ADR. Las 26 decisiones de producto pendientes están en [`decisiones.md`](decisiones.md).

| ID | Pregunta | Afecta | Propuesta | Estado |
|---|---|---|---|---|
| P-08 | ¿La cuenta de Google Play será personal u organización? | ADR 0024 (prueba cerrada de 12 testers) | Personal ahora; organización si se comercializa | Abierta |
| P-10 | ¿Qué modelos de OpenRouter para las funciones automáticas? | `funciones.md` · `ia` | Uno pequeño con buen *tool calling* + respaldo; comprar 10 USD de créditos | Abierta |
| P-03 | ¿Se compran los 10 USD de créditos de OpenRouter? | P-10 | Sí, antes de R4 | Abierta |

## Decididas

| ID | Decisión | Fecha |
|---|---|---|
| P-01 | iPhone/Android: la app es Android primero (ADR 0015) | 2026-12-26 |
| P-02 | Login con Google y correo (ambos) | 2026-12-09 |
| P-05 | Nutrición fuera del MVP | 2026-12-17 |
| P-06 | Subir PDF de material: fuera del MVP (ADR 0019) | 2026-12-26 |
| P-07 | Lote nocturno de IA: retirado (ADR 0021) | 2026-12-26 |
| P-04 | Nombre "Life OS" y paquete Android `co.lifeos.app` | 2026-12-26 |
| P-11 | De `web/` se reutiliza lo que sirva del `domain/` y las pruebas de RLS (`web/src/test/rls.ts`); la UI se reescribe. Las tablas de la PWA se borran con una migración de limpieza en la E5 (ADR 0026) | 2026-12-26 |
| P-09 | PowerSync sincroniza el SQLite del teléfono con Supabase. Pasó la prueba sin red (spec 007, ADR 0017) | 2026-12-28 |
| P-12 | Pablo usa Android: la app se prueba en su teléfono desde la E9; iOS queda después del MVP (ADR 0015) | 2026-12-26 |
