# Life OS: documentación del proyecto en una página

Revisado el 2026-12-26. La versión anterior (PWA) está en [`historico/DOCUMENTACION-v1.md`](historico/DOCUMENTACION-v1.md).

- **Repositorio:** https://github.com/PaLuRoBu0809/life-os
- **Equipo:** Isaac Cano Orozco y Pablo Luis Rodríguez Burgos.
- **Estado:** especificación y diseño completos (177 historias, 8 secciones con mockups definitivos); ADR 0015–0026 aceptados y las 26 decisiones de producto confirmadas (26 dic); construcción de la app móvil por empezar, por etapas de una sesión (`sesiones.md`, etapa actual en `tareas.md`). `web/` (PWA de la R1 anterior) queda congelada (ADR 0026).

## Qué es

Una app móvil personal para organizar el día en un calendario. Cada bloque abre su herramienta: gimnasio (series con RIR y 1RM), proyectos (OKR y Kanban), aprendizaje (habilidades, niveles, tarjetas FSRS) y lectura (páginas, notas, ideas). La app mide con constancia de 28 días, sin rachas, y el asistente es Claude conectado a los datos por MCP. Detalle en [`producto.md`](producto.md).

## Stack

| Parte | Tecnología | ADR |
|---|---|---|
| App | Expo (React Native) + TypeScript estricto, Expo Router, NativeWind | 0015, 0016 |
| Datos en el teléfono | SQLite local-first con sincronización | 0017 |
| Backend | Supabase: Auth, Postgres con RLS, Edge Functions, pg_cron | 0003 |
| Recordatorios | Notificaciones locales (`expo-notifications`) | 0018 |
| Calendario externo | Google Calendar (lectura + calendario propio "Life OS") | 0022 |
| Asistente | Claude vía MCP (fase 1 solo lectura, fase 2 propio) | 0021 |
| IA automática | OpenRouter desde una Edge Function | 0007 (vigente en parte) |
| Calidad | Hooks de Claude Code, GitHub Actions, SonarQube Cloud, CodeQL, Dependabot | 0023 |
| Publicación | EAS Build/Update/Submit, Google Play por pistas | 0024 |

## Dónde está cada cosa

| Necesito… | Ver |
|---|---|
| Qué hace cada sección | [`requisitos/`](requisitos/README.md) |
| Cómo se ve | [`diseno.md`](diseno.md) y el canvas |
| Qué se decidió y qué falta | [`decisiones.md`](decisiones.md) |
| Cómo está armado | [`arquitectura.md`](arquitectura.md) |
| Qué tablas hay y qué fórmulas | [`datos.md`](datos.md) |
| Cómo se conecta Claude | [`mcp.md`](mcp.md) |
| Cómo se asegura la calidad | [`calidad.md`](calidad.md) |
| Qué sigue | [`tareas.md`](tareas.md) |

## Cómo arrancar (cuando exista `app/`)

```bash
# App
cd app && npm ci && npx expo start            # cliente de desarrollo en el Android
cd app && npm run lint && npm run typecheck && npm test

# Supabase local
supabase start && supabase db reset
supabase gen types typescript --local > app/src/shared/supabase/tipos.ts

# Reglas de calidad (lo mismo que la CI)
node scripts/calidad/revisar.mjs origin/main
```

## Costos esperados

Planes gratuitos de Supabase, EAS y SonarQube Cloud para dos usuarios. Gastos únicos: cuenta de desarrollador de Google Play y, si se usa, 10 USD de créditos de OpenRouter. Claude, con la suscripción que ya tienen.
