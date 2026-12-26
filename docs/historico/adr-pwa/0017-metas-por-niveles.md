# ADR 0017 — Metas por niveles extendiendo `objetivo`

- **Estado:** aceptada
- **Fecha:** 2026-12-14
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

[`mi-vida.md`](../mi-vida.md) §7 pide metas **diarias, semanales, mensuales, trimestrales y semestrales** en cada módulo, enlazadas (la semanal sirve a la mensual) y con **avance calculado desde los check-ins**, sin checklist manual. El modelo actual es Área → Objetivo → Hábito → Check-in (ADR 0011), con `objetivo` = resultado con fecha.

## Opciones

1. **Tabla nueva `meta`** aparte de `objetivo`: dos conceptos casi iguales y dos formas de enlazar hábitos.
2. **Extender `objetivo`** con horizonte y padre: un solo concepto, el árbol vive en la misma tabla.

## Decisión

Opción 2. `objetivo` gana:

- `horizonte` (`DIARIO`, `SEMANAL`, `MENSUAL`, `TRIMESTRAL`, `SEMESTRAL`), con `periodo_inicio` y `periodo_fin` derivados del horizonte.
- `objetivo_padre_id` opcional (mismo usuario, horizonte mayor; lo valida un trigger).
- `medicion jsonb`: qué KPI o conteo de check-ins mide el avance (por ejemplo, sesiones de gimnasio por semana ≥ 4).

El avance es una **función pura** en `web/src/features/metas/domain/` con vectores en `contracts/vectores-metas.json`. Un OKR de Proyecto (HU-63) es un objetivo `TRIMESTRAL` con resultados clave como hijos.

## Consecuencias

- La migración del núcleo (R1.1) crea `objetivo` ya con estas columnas; no hace falta migrar datos.
- `docs/datos.md` y RF-MET (HU-71, 72) cambian; HU-47 queda incluida.
- Riesgo: árboles profundos difíciles de ver en el celular. Se muestran dos niveles a la vez.

## Cuándo revisarla

Si las metas necesitan reglas que no caben en `medicion` (por ejemplo, combinar varios KPIs).
