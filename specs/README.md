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
| [002-nucleo-datos](002-nucleo-datos/spec.md) | R1a | ⬜ lista para construir |
| 003-areas-y-asistente | R1a | por escribir |
| 004-check-in | R1a | por escribir |
| [005-fuerza](005-fuerza/spec.md) | R1a | ⬜ lista para construir (depende de 002 y 004) |
| 006-constancia | R1a | por escribir |
| 007-hoy | R1a | por escribir |
