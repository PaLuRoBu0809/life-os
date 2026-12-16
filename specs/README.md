# Specs por funcionalidad

Una carpeta por funcionalidad: `specs/NNN-nombre-corto/` con tres archivos, en este orden.

| Archivo | Responde | Comando |
|---|---|---|
| `spec.md` | Qué y por qué: historias, criterios verificables, casos de falla, fuera de alcance | `/lifeos-dev:especificar` |
| `plan.md` | Cómo: archivos, tablas, funciones, pruebas, riesgos | `/lifeos-dev:planear` |
| `tasks.md` | Pasos pequeños y verificables, cada uno con los criterios que cubre | `/lifeos-dev:planear` |

Plantillas en [`_plantillas/`](_plantillas/). Reglas:

- La spec no repite la historia de `docs/requisitos/`: la enlaza y agrega lo que hace falta para construir (casos borde, qué pasa si algo falla).
- Criterios en Dado/Cuando/Entonces o en EARS (`CUANDO <evento>, EL SISTEMA DEBE <respuesta>`; `MIENTRAS <estado>…`; `SI <condición no deseada>, ENTONCES…`).
- Si `plan.md` repite `spec.md` con otras palabras, sobra detalle.
- Si la implementación muestra que la spec estaba mal, se corrige la spec primero.

| Spec | Release | Estado |
|---|---|---|
| [001-fundaciones](001-fundaciones/spec.md) | R0 | 🟡 (desplegada; falta la prueba en el teléfono) |
| [002-nucleo-datos](002-nucleo-datos/spec.md) | R1a | ✅ fusionada (PR #4) |
| [003-areas-y-asistente](003-areas-y-asistente/spec.md) | R1a | 🟡 asistente fusionado (PR #4); Personalizado en `dev/r1` |
| [004-check-in](004-check-in/spec.md) | R1a | 🟡 construida en `dev/r1` |
| [005-fuerza](005-fuerza/spec.md) | R1a | 🟡 construida en `dev/r1` |
| [006-constancia](006-constancia/spec.md) | R1a | 🟡 construida en `dev/r1` |
| [007-hoy](007-hoy/spec.md) | R1a | 🟡 construida en `dev/r1` |
| [008-lectura](008-lectura/spec.md) | R1b | 🟡 construida en `dev/r1` |
| [009-bienestar](009-bienestar/spec.md) | R1b | 🟡 construida en `dev/r1` |
| [010-notas](010-notas/spec.md) | R1b | 🟡 construida en `dev/r1` |
| [011-recordatorios](011-recordatorios/spec.md) | R1b | 🟡 construida en `dev/r1`; faltan llaves VAPID y secretos |
| [012-proyecto](012-proyecto/spec.md) | R1c | 🟡 construida en `dev/r1` |
| [013-habilidad](013-habilidad/spec.md) | R1c | 🟡 construida en `dev/r1` |
| [014-repaso](014-repaso/spec.md) | R1c | 🟡 construida en `dev/r1` |
| [015-metas](015-metas/spec.md) | R1c | 🟡 construida en `dev/r1` |