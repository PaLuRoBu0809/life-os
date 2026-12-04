# Life OS

App personal (PWA) para organizar la vida: la pantalla **Hoy** con KPIs del día y la semana, hábitos que se miden según su tipo, check-ins con reflexión y una IA gratuita que analiza el progreso sin inventar números.

Equipo: Isaac Cano Orozco y Pablo Luis Rodríguez Burgos.

## Cómo está organizado

Se construye con **SDD (Spec-Driven Development)**: primero se especifica, luego se planea y luego se construye. Empieza por [`docs/README.md`](docs/README.md). Las instrucciones para Claude Code están en [`CLAUDE.md`](CLAUDE.md) y en el plugin [`plugins/lifeos-dev/`](plugins/lifeos-dev/).

| Carpeta | Contenido |
|---|---|
| `docs/` | Especificación, plan (ADRs, arquitectura, datos) y tareas |
| `specs/` | Una carpeta por funcionalidad con `spec.md`, `plan.md` y `tasks.md` |
| `contracts/` | Vectores de prueba de los cálculos |
| `evals/` | Evaluación de los prompts de IA |
| `web/` | La PWA (se crea en R0) |
| `supabase/` | Migraciones y Edge Functions (se crea en R0) |
| `scripts/calidad/` | Reglas que comparten los hooks de Claude Code y la CI |
| `plugins/lifeos-dev/` | Skills, agente revisor y comandos SDD para Claude Code |

## Primeros pasos

1. Abre la carpeta en VS Code con la extensión de Claude Code.
2. Instala el plugin del proyecto: `/plugin marketplace add ./` y `/plugin install lifeos-dev@lifeos`.
3. Pídele a Claude: "Lee CLAUDE.md y arranca la tarea R0.1 de docs/tareas.md".
