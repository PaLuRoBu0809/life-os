# Calidad: hooks, CI/CD y SonarQube Cloud

Revisado el 2026-12-26. Decisión: ADR 0023. Las reglas se escriben **una vez** en `scripts/calidad/` y corren en tres sitios: los hooks de Claude Code, la CI y SonarQube Cloud.

## 1. Hooks de Claude Code (`.claude/settings.json`)

| Evento | Hook | Qué hace | Si falla |
|---|---|---|---|
| `PreToolUse` · `Edit\|Write\|MultiEdit\|NotebookEdit` | `proteger.mjs` | Bloquea editar: migraciones ya versionadas (`supabase/migrations/*` que existen en `origin/main`), `.env*` (salvo `.env.example`), llaves (`*.pem`, `*.p12`, `*.keystore`, `*.jks`, `google-services.json`), carpetas generadas (`app/android/`, `app/ios/`, `node_modules/`, `dist/`, `.expo/`) y `web/` (congelada, salvo `LIFEOS_PERMITIR_WEB=1`) | `exit 2`: Claude recibe el motivo y no escribe |
| `PreToolUse` · `Bash` | `comandos.mjs` | Bloquea comandos peligrosos: `git push --force` a `main`, `git reset --hard origin`, `supabase db reset --linked`, `supabase db push` sin `--dry-run` fuera de la CI, `rm -rf` sobre rutas fuera del repo, `eas submit` local | `exit 2` |
| `PreToolUse` · `Bash` | `commit.mjs` | Conventional Commits, archivos de secretos, reglas de `reglas.mjs` sobre lo que se va a commitear, nada en `main` salvo `LIFEOS_PERMITIR_MAIN=1` | `exit 2` |
| `PostToolUse` · `Edit\|Write\|MultiEdit` | `formatear.mjs` | Prettier y ESLint `--fix` sobre el archivo tocado (si es de `app/` o `supabase/functions/`); devuelve a Claude los errores que quedan | `exit 2` con los errores (Claude los corrige en el mismo turno) |
| `Stop` | `compuerta.mjs` | Reglas sobre lo no commiteado + lint, typecheck y pruebas de `app/` (y de `web/` si se tocó), `deno check` de las funciones tocadas. Máximo 2 intentos con el mismo código | `exit 2`: Claude no termina hasta corregir, o explica por qué no puede |

Pausar la compuerta mientras varios agentes editan en paralelo: crear `.claude/.compuerta-pausa` y borrarlo antes de la verificación final.

## 2. Reglas compartidas (`scripts/calidad/reglas.mjs`)

**Fallas (bloquean):**

| Regla | Dónde aplica |
|---|---|
| Llaves o tokens en el código (OpenRouter, JWT, `service_role`, cliente de Google) | Todo salvo docs |
| `domain/` importa `react`, `react-native`, `expo-*`, `@supabase/*`, `@tanstack/*`, o hace `fetch` | `app/src/features/*/domain/**` y `web/src/features/*/domain/**` |
| `presentation/` importa el cliente de SQLite o de Supabase | `app/src/features/*/presentation/**` |
| Llamada a `openrouter.ai` fuera de `supabase/functions/_shared/ia/` | Todo |
| Tabla nueva sin `enable row level security` | `supabase/migrations/**` |
| Migración versionada editada | `supabase/migrations/**` |
| Prompt o `LIFEOS_IA_MODELOS` cambiado sin actualizar `evals/results.md` | `supabase/functions/_shared/ia/**` |

**Avisos (no bloquean, se muestran):** `console.log` en `app/src`, `any` en TypeScript, color hexadecimal suelto en `app/src/features/**/presentation` (usar tokens, DR-10), código nuevo sin tocar `docs/tareas.md`, Edge Function nueva sin `docs/funciones.md`, tabla nueva sin `COMMENT ON` (Claude la lee por MCP).

## 3. CI en GitHub Actions (`.github/workflows/`)

```mermaid
flowchart LR
  PR["Push / PR"] --> H["higiene<br/>reglas + archivos prohibidos"]
  PR --> A["app<br/>lint · tipos · jest + cobertura · expo-doctor"]
  PR --> D["datos<br/>supabase start · migraciones · RLS con 2 usuarios"]
  PR --> F["funciones<br/>deno check · deno test"]
  PR --> S["seguridad<br/>gitleaks · npm audit"]
  A --> SQ["sonar<br/>SonarQube Cloud + quality gate"]
  PR --> P["eas-preview<br/>EAS Update canal pr-N"]
  M["main"] --> MG["migraciones<br/>supabase db push (aprobación)"]
  T["etiqueta v*"] --> R["release<br/>EAS Build production + submit a pista interna"]
```

| Workflow | Cuándo | Jobs |
|---|---|---|
| `ci.yml` | PR y push a `main` o `dev/**` | `higiene`, `app`, `web` (congelada, solo si se toca), `datos`, `funciones`, `seguridad`, `sonar` |
| `codeql.yml` | PR, push a `main` y semanal | Análisis de JavaScript/TypeScript |
| `eas-preview.yml` | PR que toca `app/` | `eas update --branch pr-<n>` y comentario con el enlace |
| `migraciones.yml` | Push a `main` que toca `supabase/migrations/` | `supabase db push` al proyecto de producción, con el entorno `produccion` (requiere aprobación) |
| `release.yml` | Etiqueta `v*` | `eas build --profile production --platform android` y `eas submit` a la pista interna |

Cada job revisa primero si existe lo que va a probar (`app/package.json`, migraciones, funciones) y, si no, pasa sin hacer nada: así la CI está en verde desde antes de crear `app/`.

**Secretos del repositorio:** `SONAR_TOKEN`, `EXPO_TOKEN`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_REF` (en el entorno `produccion`).

## 4. SonarQube Cloud

- Organización y proyecto: `palurobu0809_life-os` (se crea con la cuenta de GitHub; gratis para repositorios públicos).
- Configuración: `sonar-project.properties` en la raíz (fuentes `app/src`, `supabase/functions`, `scripts`; pruebas `**/*.test.ts(x)`; cobertura `app/coverage/lcov.info`).
- **Quality gate** sobre código nuevo: 0 bugs, 0 vulnerabilidades, 0 *security hotspots* sin revisar, cobertura ≥ 80 %, duplicación ≤ 3 %, calificación de mantenibilidad A.
- El PR no se fusiona con el gate en rojo.

## 5. Repositorio

- `main` protegida: PR obligatorio sin aprobación requerida (desde el 2026-12-26 programa solo Pablo y fusiona sus PR), checks `higiene`, `app`, `datos`, `funciones`, `sonar` en verde, historial lineal.
- `CODEOWNERS`: Pablo en todo (Isaac queda informado, sin revisión obligatoria).
- Dependabot semanal para `app/`, `web/` y GitHub Actions.
- Plantilla de PR con la Definition of Done (`.github/pull_request_template.md`).

## 6. Definition of Done

- Historia con ID enlazada en el PR y **cada criterio de aceptación cubierto por una prueba**.
- Lint, tipos y pruebas en verde en `app/`; migraciones aplican con `supabase db reset`.
- Fórmulas de dominio con prueba y vector en `contracts/`.
- Tablas nuevas con RLS, `COMMENT ON` y prueba con dos usuarios.
- Pantalla probada en un Android real (cliente de desarrollo o build de vista previa) y comparada con su mockup.
- Quality gate de SonarQube Cloud en verde.
- `docs/` actualizado; si hubo una decisión difícil de revertir, un ADR.
