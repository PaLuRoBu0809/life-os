# ADR 0020 — Cálculos con una sola fuente: dominio en TypeScript y resúmenes guardados

- **Estado:** aceptada (2026-12-26)
- **Fecha:** 2026-12-26
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Principio P3: los números los calcula el código (1RM con RIR, volumen, series efectivas, % del OKR, estado de metas, constancia, balance de horas, páginas necesarias por día). Hay dos lectores de esos números: la **app**, que trabaja sin conexión sobre SQLite, y **Claude**, que lee Supabase por MCP (ADR 0021). Si cada uno calcula por su lado, pueden dar cifras distintas.

## Opciones

1. **Vistas SQL en Supabase** para todo. Claude lee lo mismo que la app, pero la app sin conexión no puede usarlas.
2. **Funciones puras en TypeScript** en la app, y Claude recalcula a su manera. Riesgo de cifras distintas.
3. **Funciones puras en TypeScript como única fuente**, y la app **guarda los resultados** en tablas de resumen que se sincronizan; Claude lee esos resúmenes.

## Decisión

**Opción 3.**

- Toda fórmula vive en `app/src/features/<seccion>/domain/` como función pura, con prueba y **vector en `contracts/`**.
- Al cerrar un bloque, un día o una semana, la app escribe los números en `resumen_dia`, `resumen_semana` y `estado_meta` (con `version_formula`). Esas tablas se sincronizan como cualquier otra.
- En Supabase solo hay **vistas de lectura simples** (sumas por fecha, últimos registros) para que Claude no tenga que armar consultas complejas; ninguna vista reimplementa una fórmula de dominio.
- Si una fórmula cambia, sube `version_formula` y un script recalcula los resúmenes.

## Consecuencias

- Un solo lugar para cada número; Claude cita lo mismo que ve la persona.
- Las tablas de resumen ocupan algo más de espacio (despreciable para dos usuarios).
- `docs/datos.md` lista las tablas de resumen y `docs/mcp.md` le dice a Claude que lea esas primero.

## Cuándo revisarla

Si aparece un tercer cliente (por ejemplo, web) que necesite calcular en el servidor.
