# ADR 0023 — Calidad: hooks de Claude Code, CI en GitHub Actions y SonarQube Cloud

- **Estado:** aceptada (2026-12-26)
- **Fecha:** 2026-12-26
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

La mayor parte del código la escribe Claude Code. Hace falta que el código salga limpio **antes** del commit, que la CI repita las mismas reglas y que haya una métrica externa de calidad. El repositorio ya tenía la base: hooks `compuerta.mjs` y `commit.mjs`, reglas compartidas en `scripts/calidad/` y CI con `higiene`, `web`, `datos` y `funciones`.

## Decisión

**Tres capas con las mismas reglas** (detalle en `docs/calidad.md`):

1. **Hooks de Claude Code** (`.claude/settings.json`):
   - `PreToolUse` en `Edit|Write|MultiEdit` → `proteger.mjs`: bloquea editar migraciones ya versionadas, archivos `.env*`, carpetas generadas (`android/`, `ios/`, `node_modules/`) y llaves.
   - `PreToolUse` en `Bash` → `commit.mjs` (se conserva) y `comandos.mjs`: bloquea comandos destructivos (`git push --force` a `main`, `supabase db reset --linked`, `rm -rf` fuera del repo).
   - `PostToolUse` en `Edit|Write|MultiEdit` → `formatear.mjs`: Prettier y ESLint `--fix` sobre el archivo tocado; le devuelve a Claude los errores que quedan.
   - `Stop` → `compuerta.mjs` (se amplía a `app/`): reglas + lint, tipos y pruebas del área tocada.
2. **CI en GitHub Actions** (`.github/workflows/`): `higiene`, `app`, `datos`, `funciones`, `sonar` y `seguridad`; despliegues con `eas-preview` (PR), `migraciones` (main, con aprobación) y `release` (etiquetas `v*`).
3. **SonarQube Cloud** (gratis para repositorios públicos) con quality gate: 0 bugs y vulnerabilidades nuevos, cobertura ≥ 80 % en código nuevo de `domain/` y `application/`, duplicación ≤ 3 % en código nuevo.

Además: Dependabot (npm, GitHub Actions), CodeQL, gitleaks, `CODEOWNERS` y plantilla de PR con la Definition of Done. `main` protegida: PR obligatorio y checks en verde. **Cambio del 2026-12-26:** programa solo Pablo y fusiona sus PR sin aprobación obligatoria.

## Consecuencias

- Claude recibe la falla en el mismo turno y la corrige antes de terminar.
- La CI tarda más (Sonar y CodeQL); se corren en paralelo.
- Hay que crear el proyecto en SonarQube Cloud y el secreto `SONAR_TOKEN`; y `EXPO_TOKEN` para EAS.

## Cuándo revisarla

Si los hooks hacen lento cada turno (más de 60 s de media en `Stop`) o Sonar da falsos positivos que se ignoran.
