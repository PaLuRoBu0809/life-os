# Plan 007 — Pantalla Hoy

- `features/hoy/domain/`: `kpis.ts` (tendencia, progreso, `kpisDeHoy` con `MAXIMO_KPIS = 5`), `alertas.ts` (`elegirAlerta`, `alertasDeHabitos`), `semana.ts` (`mapaDeCalor`, `kpisDeLaSemana`). TypeScript puro, probado con `vectores-kpis.json` y `vectores-alertas.json`.
- `features/hoy/application/useHoy.ts`: lee hábitos y check-ins de los últimos 40 días (28 de constancia + semana anterior para la tendencia) con `useCheckInsDeRango` y arma la entrada de cada tipo desde el registro.
- `features/hoy/presentation/`: `FranjaKpis`, `VistaSemana` y `PantallaHoy` con selector Día / Semana. Sin Recharts: barras y celdas con CSS.
- Sin migraciones.
