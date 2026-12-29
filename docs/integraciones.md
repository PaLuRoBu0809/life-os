# Integraciones externas

Revisado el 2026-12-26.

## Google Calendar (ADR 0022)

| Tema | Decisión |
|---|---|
| Qué se lee | Los calendarios que elige el usuario (por ejemplo, Personal y Universidad) |
| Cómo | Sincronización incremental con `syncToken` + canales `watch` que llaman a `supabase/functions/google-calendar/webhook` |
| Qué se escribe | Solo el calendario propio "Life OS": título y área de cada bloque |
| Ediciones desde Google | No se aplican; se avisa "se edita desde Life OS" (HU-HOY-23) |
| Tokens | Solo en el servidor (`conexion_google`, cifrados) |
| Sin internet | Últimos eventos guardados con la hora de actualización (HU-HOY-24) |
| Permiso vencido | Aviso para reconectar; los bloques no se pierden |

**Permisos:** pedir el mínimo que permita leer los calendarios elegidos y escribir en uno propio; documentar en la consola de Google la justificación de cada uno.

**Verificación de Google:** mientras la app OAuth no esté verificada, Google muestra la pantalla de "app no verificada" y la limita a 100 usuarios nuevos. Para Isaac y Pablo no bloquea. Antes de la pista cerrada de Play: política de privacidad publicada, video de demostración y solicitud de verificación (los permisos sensibles suelen tardar de 3 a 5 días hábiles).

## Supabase

- Proyectos: `life-os-dev` (desarrollo, CI y MCP de Claude Code) y `life-os` (producción). Región São Paulo.
- Auth: Google y correo con código de 6 dígitos (sin enlace ni contraseña). En cada proyecto de la nube hay que repetir lo de `supabase/config.jsonc`:
  - URL de retorno permitida: `lifeos://**`.
  - Plantillas "Magic Link" y "Confirm signup" con el contenido de `supabase/templates/codigo.html`.
  - Proveedor Google con el cliente OAuth (el secreto solo vive en Supabase).
- Variables públicas de la app: `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Sin ellas la app abre y solo se puede usar sin cuenta.

## PowerSync (ADR 0017)

- Baja a cada teléfono los datos de su dueño. La subida va directo a Supabase con la sesión de la persona.
- **Local:** `node scripts/powersync-local.mjs iniciar`, con Supabase encendido. Usa `supabase/powersync/`.
- **Nube** (una instancia por proyecto de Supabase), pendiente de la cuenta:
  1. En Supabase, crear el rol de lectura con una contraseña propia, que solo se guarda en PowerSync:

     ```sql
     create role powersync_role with replication bypassrls login password '<contraseña>';
     grant select on all tables in schema public to powersync_role;
     alter default privileges in schema public grant select on tables to powersync_role;
     ```
  2. En PowerSync, conectar la base con ese rol y activar la autenticación de Supabase.
  3. Publicar `supabase/powersync/sync-config.yaml`.
- Variable pública de la app: `EXPO_PUBLIC_POWERSYNC_URL`. Sin ella los cambios se suben, pero no bajan los de otro teléfono.
- El plan gratuito apaga la instancia tras 7 días sin conexiones; se reactiva publicando otra vez la configuración.
- `pg_cron`: renovar canales de Google antes de que venzan; borrar avisos vistos de más de 30 días.

## Expo / EAS (ADR 0024)

- Cuenta de Expo del equipo; proyecto `life-os`; `EXPO_TOKEN` en los secretos del repo.
- Perfiles `development`, `preview`, `production` en `app/eas.json`; cada uno con su canal de EAS Update y sus variables.
- Conectar el proyecto (una vez, con la cuenta creada, desde `app/`):
  1. `npx eas-cli@latest login` y `npx eas-cli@latest init`.
  2. `npx eas-cli@latest update:configure`: escribe `updates.url` en `app.json`. Conservar `runtimeVersion` con `fingerprint`.
  3. En expo.dev, crear en `development`, `preview` y `production` las variables `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `EXPO_PUBLIC_POWERSYNC_URL`, como texto plano: van dentro de la app.
  4. `npx eas-cli@latest build --profile development --platform android` e instalar el APK en el teléfono.
  5. Crear un token en expo.dev y guardarlo en GitHub como `EXPO_TOKEN`.
- Cambiar una dependencia nativa cambia el `fingerprint`: hay que repetir el paso 4 para seguir recibiendo vistas previas.

## Google Play (ADR 0024)

- Pistas: interna → cerrada (12+ testers, 14 días seguidos, si la cuenta es personal) → producción.
- Requisitos antes de la pista cerrada: política de privacidad, borrado de cuenta (HU-AJU-22), formulario de seguridad de datos.

## OpenRouter (ADR 0007 en lo vigente)

- Solo desde `supabase/functions/_shared/ia/` para las funciones automáticas (diagnóstico de una línea, sugerencias de enlaces y etiquetas, pregunta de tarjeta).
- Entrenamiento con prompts **desactivado** en la configuración de privacidad; modelos de respaldo; tope diario; plantilla fija si falla.

## Claude (ADR 0021)

Ver [`mcp.md`](mcp.md).
