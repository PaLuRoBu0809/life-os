# Life OS

Herramienta personal (PWA) para organizar la vida en un solo lugar: la pantalla **Hoy** con lo que toca y cómo vas, hábitos que se miden según su tipo (gimnasio, proyectos, habilidades, lectura y mindset), metas por niveles, notas conectadas y una IA que analiza el progreso sin inventar números. Se instala en el teléfono y en el PC.

Equipo: Isaac Cano Orozco y Pablo Luis Rodríguez Burgos.

**Documentación completa:** [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md). Explica el stack, las pantallas, los módulos, el despliegue y el roadmap.

## Estado

| Release | Estado |
|---|---|
| R0 · Fundaciones | 🟡 Desplegada en https://life-os-bice-mu.vercel.app: PWA instalable, Supabase (perfil con RLS y Realtime), inicio de sesión con Google. Falta: probar la instalación en el teléfono |
| R1a · Núcleo + Gimnasio | 🔜 Metas, hábitos, check-ins, Fuerza con plan escrito, constancia, pantalla Hoy |
| R1b · Lectura, mindset y notas | 🔜 Ideas clave de libros, estado personal, notas con búsqueda, recordatorios |
| R1c · Proyectos, habilidades y metas | 🔜 OKR y Scorecard, grafo de habilidades con repaso FSRS, metas por niveles |
| R2 · Calendario, cuerpo y datos | 🔜 Google Calendar, alimentación ligera, Claude por MCP |
| R3 · IA en la app y offline | 🔜 IA gratuita, registro por voz, coach, modo sin conexión |

Visión personal y prioridades: [`docs/mi-vida.md`](docs/mi-vida.md). Universidad y Finanzas están aplazadas (ADR 0015).

## Stack

React 19 + Vite 8 + TypeScript estricto · Tailwind CSS 4 + shadcn/ui · React Router · TanStack Query · Zustand · React Hook Form + Zod · vite-plugin-pwa · Vitest · oxlint · Supabase (PostgreSQL, Auth, Realtime, Edge Functions) · Vercel.

## Cómo correrlo

```bash
cd web
npm ci
npm run db:start          # Supabase local (requiere Docker)
npm run dev               # http://localhost:5173
npm run lint && npm run typecheck && npm test
```

## Cómo está organizado

| Carpeta | Contenido |
|---|---|
| `web/` | La PWA |
| `supabase/` | Migraciones y Edge Functions |
| `docs/` | Especificación, plan (ADRs, arquitectura, datos) y tareas |
| `specs/` | Una carpeta por funcionalidad con `spec.md`, `plan.md` y `tasks.md` |
| `contracts/` | Vectores de prueba de los cálculos |
| `evals/` | Evaluación de los prompts de IA |
| `scripts/calidad/` | Reglas que comparten los hooks de Claude Code y la CI |
| `plugins/lifeos-dev/` | Skills, agente revisor y comandos para Claude Code |

Se construye con **SDD (Spec-Driven Development)**: ver [`docs/README.md`](docs/README.md) y [`CLAUDE.md`](CLAUDE.md).
