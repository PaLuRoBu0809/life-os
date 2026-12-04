# Edge Functions (contratos)

Revisado el 2026-12-04. Deno + TypeScript en `supabase/functions/`. Toda función nueva se documenta aquí en el mismo PR (el hook avisa si no).

Errores en formato Problem Details (RFC 9457): `{ "type", "title", "status", "detail" }` con `title` en español claro.

| Función | Disparo | Auth | Release |
|---|---|---|---|
| `recordatorios` | `pg_cron` cada minuto | `service_role` | R1 |
| `material` | PWA al subir un PDF | JWT del usuario | R2 |
| `exportar` | PWA | JWT del usuario | R3 |
| `ia-lote` | `pg_cron` cada noche | `service_role` | R3 |
| `ia-interpretar` | PWA (registro por voz) | JWT del usuario | R3 |
| `coach` | PWA | JWT del usuario | R3 |

## `recordatorios` (ADR 0005)

- Entrada: ninguna (cron).
- Proceso: hábitos con `hora` en el último minuto de la zona horaria de cada usuario, `dias` incluye hoy, sin `check_in` hoy → aplicar límite diario y franja de silencio → Web Push a cada `suscripcion_push`.
- Carga del push: `{ "titulo": "Gimnasio · Pierna", "cuerpo": "Si salgo de clase, entonces voy al gimnasio", "url": "/check-in/<habitoId>" }`.
- Efectos: fila en `envio_notificacion`; borra suscripciones que respondan 404/410.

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
