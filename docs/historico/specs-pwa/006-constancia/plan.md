# Plan 006 — Constancia de 28 días

## Archivos

| Archivo | Qué hace |
|---|---|
| `web/src/features/progreso/domain/constancia.ts` | `calcularConstancia`, `diasDelHabito`, `constanciaDelHabito` (puras) |
| `web/src/features/progreso/application/useConstancias.ts` | Hábitos + check-ins de 28 días → constancia por hábito |
| `web/src/features/progreso/presentation/PantallaProgreso.tsx`, `DiasDeConstancia.tsx` | Pantalla Progreso (pestaña) y los 28 puntos |
| `web/src/features/check-in/infrastructure/checkIns.ts` | `leerCheckInsDeRango(desde, hasta)` |
| `web/src/features/habitos/infrastructure/habitos.ts` | `creadoEn` del hábito (fecha local) |

## Datos

Sin tablas nuevas: se calcula desde `habito.dias`, `habito.creado_en` y `check_in`.

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1, 2, 4, 5, 7 | `constancia.test.ts` con `vectores-constancia.json` | unitaria |
| 3 | `constancia.test.ts › días del hábito` | unitaria |
| 4, 6 | `PantallaProgreso.test.tsx` | unitaria |
