# Edge Functions

Revisado el 2026-12-26. Solo las Edge Functions tienen secretos. Todas validan el JWT del usuario, salvo las que llama `pg_cron` o un webhook (usan `service_role` y filtran por `user_id` explícitamente).

| Función | Quién la llama | Qué hace | Secretos | Release |
|---|---|---|---|---|
| `ia` | La app (JWT) | Funciones automáticas: diagnóstico de una línea del reporte (HU-MET-08), sugerencias de enlaces y etiquetas (HU-NOT-07), pregunta y respuesta de una tarjeta (HU-NOT-15). Valida la salida con Zod y las cifras con `validar-cifras.ts`; sin IA devuelve la plantilla | `OPENROUTER_API_KEY`, `LIFEOS_IA_MODELOS`, `LIFEOS_IA_TOPE_DIARIO` | R4–R5 |
| `google-calendar/conectar` | La app (JWT) | Intercambia el código OAuth, guarda tokens cifrados y crea el calendario "Life OS" | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `LIFEOS_CLAVE_CIFRADO` | R5 |
| `google-calendar/sincronizar` | La app y el webhook | Lectura incremental (`syncToken`) a `evento_externo`; copia de bloques al calendario "Life OS" | ídem | R5 |
| `google-calendar/webhook` | Google (canal `watch`) | Valida el canal y dispara `sincronizar` | ídem | R5 |
| `google-calendar/renovar` | `pg_cron` diario | Renueva canales antes de vencer | ídem | R5 |
| `exportar` | La app (JWT) | JSON completo o CSV por área (HU-AJU-21) | — | R5 |
| `borrar-cuenta` | La app (JWT) | Borra datos de la nube, desconecta Google y, si se pide, el calendario "Life OS" (HU-AJU-22) | `SUPABASE_SERVICE_ROLE_KEY` | R5 |
| `mcp` | Claude (OAuth) | Servidor MCP propio con herramientas de dominio (fase 2, ADR 0021) | — | Después del MVP |

Retiradas con el cambio a la app móvil: `recordatorios` (ADR 0018), `ia-lote` y `coach` (ADR 0021), `material` (ADR 0019).

Estructura y reglas: `docs/arquitectura.md`. Una función nueva actualiza esta tabla en el mismo PR (la compuerta avisa si no).
