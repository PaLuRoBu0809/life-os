# Plan 001 — CI y protección de `main`

## Archivos

Ninguno de la CI: los jobs ya se saltan lo que no existe. La protección se aplica con `gh api -X PUT repos/PaLuRoBu0809/life-os/branches/main/protection`.

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1 | Checks del PR #13 | CI |
| 2, 3 | `gh api repos/PaLuRoBu0809/life-os/branches/main/protection` | manual |
| 4 | `gh secret list` | manual |

## Riesgos y decisiones provisionales

- Con historial lineal, los PR se fusionan con "Squash and merge" o "Rebase and merge", no con un commit de merge.
- El check obligatorio `web` se retiró: `web/` está congelada.

## Dependabot (revisado el 2026-12-26)

Los cinco PR suben una versión mayor. Se leyeron las notas publicadas; la CI en verde solo ejercita `codeql-action`.

| PR | Acción | Resultado |
|---|---|---|
| #8 | `download-artifact` 4 → 8 | Compatible: el cambio de ruta es solo al bajar por ID; aquí se baja por nombre |
| #9 | `supabase/setup-cli` 1 → 3 | Compatible: quita `github-token`, que no usamos. Se prueba en la primera migración de la E5 |
| #10 | `sonarqube-scan-action` 8 → 9 | Compatible: el cambio es de Windows. Se prueba con `SONAR_TOKEN` |
| #11 | `codeql-action` 3 → 4 | Conviene pronto: corrige un aviso de seguridad |
| #12 | `expo-github-action` 8 → 9 | No se encontraron las notas de la versión 9.0.0; revisar en la E9, que es cuando se usa |
