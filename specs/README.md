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
| [001-ci-base](001-ci-base/spec.md) | R0 | En construcción: falta `SONAR_TOKEN` |
| [002-app-expo](002-app-expo/spec.md) | R0 | En construcción: falta ver el quality gate |
| [003-tokens-componentes](003-tokens-componentes/spec.md) | R0 | En construcción: falta verla en un Android |
| [004-componentes-compuestos](004-componentes-compuestos/spec.md) | R0 | En construcción: falta verla en un Android |
| [005-supabase-nucleo](005-supabase-nucleo/spec.md) | R0 | En construcción: falta aplicarla en la nube |
| [006-autenticacion](006-autenticacion/spec.md) | R0 | En construcción: falta probar Google y verla en un Android |
| [007-prueba-local-first](007-prueba-local-first/spec.md) | R0 | Terminada: elige PowerSync |
| [008-datos-y-acciones](008-datos-y-acciones/spec.md) | R0 | En construcción: falta probarla en un Android |
| [009-eas](009-eas/spec.md) | R0 | En construcción: falta la cuenta de Expo |
| [010-recordatorios](010-recordatorios/spec.md) | R0 | En construcción: falta probarla en un Android |
| [011-primer-uso](011-primer-uso/spec.md) | R1 | En construcción: falta probarla en un Android |
| [012-hoy-en-vivo](012-hoy-en-vivo/spec.md) | R1 | En construcción: falta probarla en un Android |
| [013-mover-bloques](013-mover-bloques/spec.md) | R1 | En construcción: falta probarla en un Android |
| [014-organiza-tu-dia](014-organiza-tu-dia/spec.md) | R1 | En construcción: falta probarla en un Android |
| [015-gimnasio-configuracion](015-gimnasio-configuracion/spec.md) | R1 | En construcción: falta probarla en un Android |
| [016-sesion-de-gimnasio](016-sesion-de-gimnasio/spec.md) | R1 | En construcción: falta probarla en un Android |
| [017-cierre-del-dia](017-cierre-del-dia/spec.md) | R1 | En construcción: falta probarla en un Android |
| [018-constancia](018-constancia/spec.md) | R1 | En construcción: falta probarla en un Android |
| [019-metas-gimnasio](019-metas-gimnasio/spec.md) | R1 | En construcción: falta probarla en un Android |

NNN = número de etapa de [`docs/sesiones.md`](../docs/sesiones.md).

Las specs 001–015 de la PWA están en [`docs/historico/specs-pwa/`](../docs/historico/specs-pwa/) (ADR 0026).
