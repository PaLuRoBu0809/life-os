# Life OS

App móvil personal para organizar el día en un calendario. **El calendario es el centro**: cada bloque de la línea de tiempo abre su herramienta (gimnasio, proyectos, aprendizaje, lectura), la app mide el progreso con constancia de 28 días, sin rachas, y el asistente es Claude conectado a los datos por MCP.

Equipo: Isaac Cano Orozco y Pablo Luis Rodríguez Burgos.

**Empieza aquí:** [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md) (todo en una página) y [`docs/README.md`](docs/README.md) (el índice del SDD). Mockups definitivos: https://claude.ai/artifact/UitDvza4pWf9JYkdVTctjP

## Estado (26 de diciembre de 2026)

| Release | Contenido | Estado |
|---|---|---|
| Diseño | 177 historias en 8 secciones, mockups definitivos, ADR 0015–0025 | ✅ decisiones confirmadas y ADR aceptados (26 dic); plan por sesiones en `docs/sesiones.md` |
| R0 · Fundaciones móviles | Expo, tokens, Supabase con RLS, Auth, local-first, EAS, avisos | 🔜 |
| R1 · Hoy + Gimnasio | Organiza tu día, línea de tiempo, sesión con RIR, cierre del día | 🔜 |
| R2 · Proyectos + Lectura | OKR, Kanban, libros, notas, ideas — Gate de 14 días | 🔜 |
| R3 · Aprendizaje | Habilidades, niveles, tarjetas FSRS | 🔜 |
| R4 · Notas, Historial y Avisos | Notas transversales, historial del mes, bandeja | 🔜 |
| R5 · Google Calendar, Metas y Claude | Sincronización, reportes, conector MCP — Gate de 66 días | 🔜 |

`web/` tiene la PWA de la R0 anterior (React + Vite, Supabase con RLS e inicio de sesión). Queda **congelada** como referencia (ADR 0015).

## Stack

Expo (React Native) + TypeScript estricto · Expo Router · NativeWind · SQLite local-first · Supabase (Postgres con RLS, Auth, Edge Functions) · notificaciones locales · Google Calendar · Claude vía MCP · GitHub Actions · SonarQube Cloud · EAS Build/Update/Submit.

## Cómo correrlo (desde R0.2)

```bash
cd app && npm ci && npx expo start            # cliente de desarrollo en Android
cd app && npm run lint && npm run typecheck && npm test
supabase start && supabase db reset           # Supabase local (requiere Docker)
node scripts/calidad/revisar.mjs origin/main  # las mismas reglas que la CI
```

## Cómo está organizado

| Carpeta | Contenido |
|---|---|
| `app/` | La app móvil (se crea en R0.2) |
| `supabase/` | Migraciones y Edge Functions |
| `docs/` | Especificación, decisiones, plan, calidad y tareas |
| `specs/` | Una carpeta por funcionalidad con `spec.md`, `plan.md` y `tasks.md` |
| `contracts/` | Vectores de prueba de las fórmulas |
| `evals/` | Evaluación de los prompts de IA |
| `scripts/calidad/` | Reglas que comparten los hooks de Claude Code y la CI |
| `.claude/` | Hooks y ajustes de Claude Code |
| `plugins/lifeos-dev/` | Skills, agente revisor y comandos para Claude Code |
| `web/` | PWA anterior, congelada |

Se construye con **SDD (Spec-Driven Development)** y casi todo el código lo escribe Claude Code con hooks que lo frenan si no sale limpio: ver [`CLAUDE.md`](CLAUDE.md) y [`docs/calidad.md`](docs/calidad.md).
