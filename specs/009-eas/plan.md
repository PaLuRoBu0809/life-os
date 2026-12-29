# Plan 009 — EAS y cliente de desarrollo

| Archivo | Qué hace |
|---|---|
| `app/eas.json` | Perfiles (antes en `docs/plantillas/`, que se retira) |
| `app/app.json` | `runtimeVersion` con `fingerprint` |
| `app/package.json` | `expo-dev-client` y `expo-updates` |
| `.github/workflows/eas-preview.yml` | Agrega `--environment`, obligatorio desde el SDK 55, y revisa que el proyecto esté conectado |

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1, 2 | `expo-doctor` y `expo prebuild` en una copia | manual |
| 4 | El check `actualizacion` de este PR | CI |
| 3, 5 | Pendientes de la cuenta | manual |

## Riesgos

- El primer build puede mostrar choques entre módulos nativos que ni Jest ni la exportación ven.
