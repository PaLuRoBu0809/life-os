# Edge Functions (contratos)

Revisado el 2026-12-15. Deno + TypeScript en `supabase/functions/`. Toda función nueva se documenta aquí en el mismo PR (el hook avisa si no).

Errores en formato Problem Details (RFC 9457): `{ "type", "title", "status", "detail" }` con `title` en español claro.

| Función | Disparo | Auth | Release |
|---|---|---|---|
| `recordatorios` | `pg_cron` cada minuto | `service_role` | R1b |
| `calendario` | PWA al cambiar bloques + `pg_cron` diario | JWT del usuario (y `service_role` para leer el token cifrado) | R2 |
| `exportar-semana` | PWA ("Exportar mi semana") | JWT del usuario | R2 |
| `mcp` | Claude (conector personalizado, HTTP) | Token personal → identidad del usuario | R2 |
| `material` | PWA al subir un PDF | JWT del usuario | Aplazado |
| `exportar` | PWA | JWT del usuario | R3 |
| `ia-lote` | `pg_cron` cada noche | `service_role` | R3 |
| `ia-interpretar` | PWA (registro por voz) | JWT del usuario | R3 |
| `coach` | PWA | JWT del usuario | R3 |

## `recordatorios` (ADR 0005)

- Entrada: `POST {}` desde `pg_cron` (`public.invocar_recordatorios()` con `pg_net`) con `Authorization: Bearer <service_role>`; cualquier otra llave → `401`. Sin VAPID → `503`.
- Proceso: hábitos activos con `hora` en los últimos 2 minutos de la zona horaria de cada usuario, `dias` incluye el día local, sin `check_in` ni envío previo ese día → silencio y límite diario (`decidirRecordatorios`, puro, en `_shared/recordatorios/decidir.ts`, con `contracts/vectores-recordatorios.json`) → Web Push a cada `suscripcion_push`.
- Carga del push: `{ "titulo": "Gimnasio", "cuerpo": "Si salgo de clase, entonces voy al gimnasio", "url": "/check-in/<habitoId>" }`.
- Efectos: reclama la fila de `envio_notificacion` (único por hábito y `fecha_local`) antes de enviar; resultado `ENVIADO`, `SIN_SUSCRIPCION`, `FALLO`, `LIMITE` o `SILENCIO`; borra suscripciones que respondan 404/410.
- Secretos: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (`mailto:`) en la función; en Vault, `recordatorios_url` (URL de la función) y `recordatorios_llave` (llave `service_role`). Sin los de Vault el cron no llama a nada. La PWA usa `VITE_VAPID_PUBLIC_KEY`.
- Revisión de tipos: `npx deno check --config supabase/functions/recordatorios/deno.json supabase/functions/recordatorios/index.ts`.

## `material` (ADR 0014)

- `POST { materialId }` (el archivo ya está en Storage).
- Extrae el texto del PDF, lo divide en fragmentos de ~800 caracteres con solapamiento de 100, guarda `fragmento_material` y marca `material.estado = LISTO`.
- R3: si el usuario lo pide, llama al generador de preguntas (contexto cerrado) y guarda `pregunta` con `estado = PENDIENTE` solo si la `cita` existe en un fragmento.

## `ia-interpretar` (HU-41)

- `POST { texto, fecha }` → `200 { propuestas: [{ habitoId, tipo, datos, estado, contexto }] }`; cada `datos` validado con el esquema Zod del tipo. Nada se guarda.
- `503` si la IA no está disponible o se alcanzó el tope; la PWA ofrece el registro manual.

## `ia-lote` (ADR 0012)

- Por usuario con actividad ese día: calculadora → intérprete (si hay notas) → analista → revisor → `analisis` (+ `memoria_semanal` los domingos).
- Nunca envía nombre, correo ni `user_id` al modelo.

## `coach` (HU-52)

- `POST { mensaje, historial? }` → respuesta en streaming o JSON `{ texto, fuentes: [...] }`.
- Funciones que el modelo puede pedir: `metricasDeArea(area, semanas)`, `ultimosCheckIns(habito, n)`, `alertasActivas()`. Cada una consulta con el JWT del usuario (RLS aplica).
- Si el modelo no soporta llamadas a funciones, se precargan las tres en el contexto.

## `exportar` (HU-05)

- `GET` → JSON con todas las tablas del usuario; `GET ?formato=csv&tabla=check_in` → CSV de una tabla.

## `calendario` (ADR 0016, HU-78)

- `POST /conectar` → devuelve la URL de consentimiento de Google con el alcance `calendar.app.created`; `GET /retorno` guarda el *refresh token* cifrado en `calendario_conexion` y crea el calendario "Life OS".
- `POST /sincronizar { desde, hasta }` → calcula los bloques del rango (plantilla + ajustes) y crea, actualiza o borra eventos; guarda el `google_event_id` en `evento_sincronizado`. Idempotente.
- `pg_cron` diario: sincroniza los próximos 14 días de cada conexión `ACTIVA`.
- Si Google responde `invalid_grant`: marca la conexión `CAIDA` y no reintenta hasta que la persona reconecte.

## `exportar-semana` (HU-80)

- `GET ?semana=AAAA-MM-DD&formato=md|json` → resumen calculado por el código (`_shared/resumenes/`): gimnasio, proyectos, habilidades, lectura, mindset, metas. Sin nombre, correo ni identificadores. Comparte la calculadora con `mcp` y con `ia-lote`.

## `mcp` (ADR 0019, HU-81)

- Servidor MCP remoto por HTTP (transporte *Streamable HTTP*). Cabecera `Authorization: Bearer <token personal>`; la función compara el hash con `token_personal`, rechaza tokens revocados o vencidos y actualiza `ultimo_uso`.
- Consulta con la identidad del usuario dueño del token para que la RLS aplique. **Nunca** usa la `service_role` para leer datos.
- Herramientas, todas de solo lectura y con salida ya calculada: `obtener_resumen_semanal(semana)`, `obtener_gimnasio(desde, hasta)`, `obtener_proyectos(desde, hasta)`, `obtener_habilidades()`, `obtener_notas(modulo, desde, hasta)`, `obtener_metas(horizonte)`.
- No existe ninguna herramienta que escriba o borre.
