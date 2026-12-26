# Decisiones de arquitectura (ADR)

Un ADR registra una decisión difícil de revertir: contexto, opciones, decisión y consecuencias. **No se borra**: si cambia, se escribe uno nuevo que lo reemplaza y el viejo se marca "reemplazado por ADR NNNN". Plantilla: [`0000-plantilla.md`](0000-plantilla.md).

Estados: **propuesta** (falta que Isaac y Pablo la aprueben) · **aceptada** · **reemplazada** · **rechazada**.

## Vigentes (dirección de diciembre de 2026)

| ADR | Decisión | Estado |
|---|---|---|
| [0003](0003-supabase.md) | Supabase como backend (Auth, Postgres con RLS, Edge Functions) | propuesta |
| [0004](0004-modelo-hibrido.md) | Modelo híbrido: núcleo + tablas por sección (el núcleo cambia con 0019) | propuesta |
| [0010](0010-constancia-sin-rachas.md) | Constancia = % de 28 días, sin rachas (aplica a bloques, ver 0019) | propuesta |
| [0015](0015-app-movil-expo.md) | App móvil nativa con Expo, Android primero | aceptada |
| [0016](0016-ui-movil.md) | UI móvil: tokens propios, NativeWind y componentes base | aceptada |
| [0017](0017-local-first-sqlite.md) | Local-first: SQLite sincronizado con Supabase | aceptada |
| [0018](0018-notificaciones-locales.md) | Recordatorios como notificaciones locales | aceptada |
| [0019](0019-calendario-centro.md) | El calendario es el centro: el Bloque como unidad | aceptada |
| [0020](0020-calculos-una-fuente.md) | Cálculos con una sola fuente y resúmenes guardados | aceptada |
| [0021](0021-claude-asistente-mcp.md) | El asistente es Claude vía MCP | aceptada |
| [0022](0022-google-calendar.md) | Google Calendar en un solo sentido para editar | aceptada |
| [0023](0023-calidad-ci-cd.md) | Calidad: hooks, GitHub Actions y SonarQube Cloud | aceptada |
| [0024](0024-distribucion-play.md) | Distribución con EAS y Google Play por pistas | aceptada |
| [0025](0025-monorepo.md) | Un solo repositorio | aceptada |
| [0026](0026-integrar-v2-reiniciar-migraciones.md) | Integrar la v2 en `life-os` y reiniciar las migraciones | aceptada |

## Vigentes en parte

| ADR | Qué sigue vigente | Reemplazado por |
|---|---|---|
| [0007](0007-openrouter-free.md) | OpenRouter solo para funciones automáticas desde Edge Functions | 0021 |
| [0012](0012-flujo-de-agentes.md) | Calculadora en código y revisor de cifras | 0021 |
| [0014](0014-estudio-desde-material.md) | Tarjetas con FSRS | 0019 |

## Reemplazadas

| ADR | Decisión original | Reemplazada por |
|---|---|---|
| [0001](0001-pwa.md) | PWA | 0015 |
| [0002](0002-frontend.md) | React + Vite | 0015 |
| [0005](0005-web-push-pg-cron.md) | Web Push + pg_cron | 0018 |
| [0006](0006-offline-cola-local.md) | Offline con cola local | 0017 |
| [0008](0008-vercel.md) | Vercel | 0015 |
| [0009](0009-ui.md) | Tailwind + shadcn/ui | 0016 |
| [0011](0011-tipos-de-seguimiento.md) | Tipos de seguimiento | 0019 |
| [0013](0013-check-in-tres-niveles.md) | Check-in en tres niveles | 0019 |

## Archivados de la PWA (R1, 14–16 dic)

Los ADR 0015–0020 que se escribieron para la PWA tienen números que ahora usa la v2. Están en [`../historico/adr-pwa/`](../historico/adr-pwa/) (ver ADR 0026).
