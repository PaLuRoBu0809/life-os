# Plan 003 — Áreas y asistente de hábitos

## Archivos

| Archivo | Qué hace |
|---|---|
| `web/src/features/tipos/domain/claves.ts` | El catálogo gana `queRegistra`, `queCalcula`, `kpiPrincipal`, `preguntas`, `metaPorDefecto` y `RELEASES_ABIERTOS` |
| `web/src/features/tipos/domain/registro.ts` | `disponible` = release abierto (se puede elegir); `modulo` = cálculos del tipo cuando existan |
| `web/src/features/areas/` | `domain/area.ts` (esquema, íconos, colores), `infrastructure/areas.ts`, `application/useAreas.ts`, `presentation/{PantallaAreas,FormularioArea,InsigniaDeArea}` |
| `web/src/features/habitos/` | `domain/habito.ts` (esquemas por paso, `fraseDelPlan`, `tocaEnFecha`, `describirDias`), `infrastructure/habitos.ts`, `application/useHabitos.ts`, `presentation/{AsistenteHabito,pasos,HabitosDeHoy}` |
| `web/src/features/hoy/presentation/PantallaHoy.tsx` | Muestra los hábitos de hoy (versión mínima hasta R1.10) |
| `web/src/app/{caminos,pantallas,rutas,Disposicion}` | Rutas `/areas` y `/habitos/nuevo?area=`; pestaña Áreas |

## Datos

Sin migraciones: usa `area` y `habito` de la spec 002. `habito.meta` = `{ descripcion, valor, unidad, periodo: 'SEMANAL' }`. `area.icono` y `area.color` guardan claves (`FUERZA`, `AZUL`); un valor desconocido se lee con el de por defecto. Ids generados en el cliente (ADR 0006).

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1, 2 | `PantallaAreas.test.tsx`, `area.test.ts` | componente, unitaria |
| 3, 4 | `AsistenteHabito.test.tsx › tipos de R1a…`, `registro.test.ts` | componente, unitaria |
| 5, 6, 8, 9 | `AsistenteHabito.test.tsx › recorre los 6 pasos…`, `› al volver atrás…`, `habito.test.ts` | componente, unitaria |
| 7 | `AsistenteHabito.test.tsx › sin áreas…` | componente |
| 8 | `HabitosDeHoy.test.tsx`, `habitos.integracion.test.ts` | componente, integración |

## Decisiones provisionales

- "Disponible" en el catálogo depende del release abierto, no de que el módulo de cálculos exista: así se puede crear el hábito de Fuerza antes de la spec 005.
- El paso 6 solo guarda la hora; los avisos push son R1.11.
