# Requisitos (historias de usuario)

Primera capa del SDD: **qué debe hacer Life OS**. Cada historia tiene un ID (`HU-<SECCIÓN>-NN`), la forma *Como Isaac, quiero… para…*, prioridad **(Debe)** = MVP o **(Debería)** = si alcanza el tiempo, y criterios numerados **Dado / Cuando / Entonces**. Cada criterio se cubre con una prueba (Definition of Done).

Estos archivos se exportaron el 2026-12-26 desde los documentos de trabajo en Claude, donde se revisaron con el equipo. **A partir de ahora el repositorio es la fuente de verdad**: un cambio a una historia se hace aquí, en un PR.

| Sección | Archivo | Historias | Decisiones |
|---|---|---|---|
| Gimnasio | [HU-GYM-gimnasio.md](HU-GYM-gimnasio.md) | 27 | 6 confirmadas (17 dic) |
| Proyectos | [HU-PRO-proyectos.md](HU-PRO-proyectos.md) | 22 | 8 confirmadas (17 dic) |
| Aprendizaje y habilidades | [HU-APR-aprendizaje.md](HU-APR-aprendizaje.md) | 24 | 10 confirmadas (22 dic) |
| Lectura y mindset | [HU-LEC-lectura.md](HU-LEC-lectura.md) | 22 | 11 confirmadas (22 dic) |
| Hoy, Historial y Avisos | [HU-HOY-hoy-historial-avisos.md](HU-HOY-hoy-historial-avisos.md) | 24 | 8 confirmadas (22 dic) |
| Notas transversales | [HU-NOT-notas.md](HU-NOT-notas.md) | 20 | 8 confirmadas |
| Metas y reportes | [HU-MET-metas-reportes.md](HU-MET-metas-reportes.md) | 16 | 9 confirmadas |
| Primer uso y Ajustes | [HU-AJU-primer-uso-ajustes.md](HU-AJU-primer-uso-ajustes.md) | 22 | 9 confirmadas |
| **Total** | | **177** | 69 confirmadas |

El registro consolidado de todas las decisiones está en [`../decisiones.md`](../decisiones.md).

## Estado de cada historia

Se lleva en `docs/tareas.md` por release. Una historia está **lista para construir** cuando: sus decisiones están confirmadas, tiene mockup en el canvas, sus datos están en `docs/datos.md` y, si tiene fórmulas, sus vectores están en `contracts/`.

## Fuera del MVP

Universidad, Finanzas, Alimentación, un chat dentro de la app (el asistente es Claude vía MCP, ADR 0021), editar Google Calendar en los dos sentidos y generar preguntas desde PDF.

Las historias de la versión anterior (PWA con hábitos y check-ins) están en [`../historico/requisitos-v1/`](../historico/requisitos-v1/README.md) solo como referencia.
