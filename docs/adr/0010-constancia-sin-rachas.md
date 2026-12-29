# ADR 0010 — Constancia sin rachas que castigan

- **Estado:** propuesta
- **Fecha:** 2026-12-04
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

En el estudio de Lally et al. (2010, UCL), la automaticidad tardó en promedio 66 días (de 18 a 254), y saltarse un día casi no afectó la formación del hábito, aunque las omisiones repetidas sí la bajaron. Una racha que vuelve a cero desmotiva justo después del primer fallo.

## Decisión

- Métrica principal de un hábito: **% de días cumplidos en los últimos 28 días** (solo cuentan los días en que tocaba; `PARCIAL` = 0,5).
- Regla visible: **"No falles dos veces seguidas"**, resaltada cuando hay dos fallos consecutivos.
- No hay contador de racha en la v1.

## Consecuencias

- Fórmula en `app/src/features/historial/domain/constancia.ts`, con vectores en `contracts/vectores-constancia.json`.
- El gate del roadmap usa 66 días por la misma evidencia.
