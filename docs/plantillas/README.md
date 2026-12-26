# Plantillas

Archivos de configuración que se copian al crear `app/` en la tarea R0.2 y R0.7 de `docs/tareas.md`. Se dejan aquí para que la CI y la documentación los conozcan antes de que exista la app.

| Archivo | Va a | Notas |
|---|---|---|
| `eas.json` | `app/eas.json` | Perfiles `development`, `preview`, `production` y envío a la pista interna (ADR 0024). Revisa la versión mínima de EAS CLI el día que lo copies. |

En `app/app.json` hay que agregar `"runtimeVersion": { "policy": "fingerprint" }` y `updates.url` (lo genera `eas update:configure`).
