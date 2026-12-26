---
name: implementar-historia
description: Flujo SDD completo de Life OS para construir una historia de usuario (HU-XX) de punta a punta, abrir y cerrar una sesión de trabajo y saber cuándo está terminada. Úsala siempre que vayas a construir una historia, empezar una tarea de docs/tareas.md o cerrar la sesión.
---

# Implementar una historia con SDD

La especificación manda (`CLAUDE.md`, `docs/constitucion.md`). El orden es siempre: **spec → plan → tareas → código → verificación**. No escribas código de una historia que no tenga spec "lista para construir".

## 1. Abrir la sesión

1. Lee `docs/tareas.md`: release actual y siguiente tarea. No saltes dependencias ni releases.
2. Lee la historia en `docs/requisitos/RF-*.md` y, si existe, `specs/NNN-*/`.
3. Revisa `docs/preguntas-abiertas.md`: si una pregunta abierta afecta la historia, para y pregunta.
4. Lee los ADR y las secciones de `docs/datos.md`, `docs/funciones.md` o `docs/tipos-de-seguimiento.md` que toque.

## 2. Especificar (`specs/NNN-nombre/spec.md`)

Desde `specs/_plantillas/spec.md`:
- Enlaza la historia; no la copies.
- Criterios verificables (Dado/Cuando/Entonces o EARS). Cada uno debe poder convertirse en una prueba.
- **Qué pasa cuando algo falla** (sin red, RLS rechaza, la IA no responde). Un agente no lo deduce solo.
- Fuera de alcance explícito.
- Muestra la spec al usuario y espera su visto bueno si hay decisiones nuevas.

## 3. Planear (`plan.md` y `tasks.md`)

- Archivos por capa (domain → application → infrastructure → presentation), tablas con RLS, funciones, pruebas por criterio.
- Si hay una decisión difícil de revertir: ADR nuevo con `docs/adr/0000-plantilla.md`.
- Tareas pequeñas; cada una dice qué criterios cubre.
- Señal de sobre-especificación: el plan repite la spec o se lee como código.

## 4. Construir

- Rama `dev/<tema>`. Una tarea a la vez.
- Primero el dominio puro con sus pruebas y vectores (`contracts/`); luego datos (migración + RLS + prueba con dos usuarios); luego hooks y UI.
- Si la implementación muestra que la spec estaba mal: **corrige la spec primero** y dilo.
- Skills según lo que toques: `arquitectura`, `feature-movil`, `supabase-datos`, `ia-openrouter`. (`feature-web`, `tipos-de-seguimiento`, `notificaciones-push` y `estudio` están obsoletas: solo para leer `web/`.)

## 5. Terminada (Definition of Done, CLAUDE.md §11)

- [ ] Cada criterio cubierto por una prueba (o evidencia manual anotada en el PR para instalación o push).
- [ ] `npm run lint`, `npm run typecheck`, `npm test -- --run` en verde; `supabase db reset` aplica.
- [ ] Tablas nuevas con RLS y prueba con dos usuarios.
- [ ] Si tocó IA: evals y `evals/results.md`.
- [ ] `docs/` al día (datos, funciones, tareas, estado del requisito).
- [ ] Probado en el teléfono con la PWA instalada.
- [ ] `/lifeos-dev:revisar` sin bloqueantes.

## 6. Cerrar la sesión

1. Marca la tarea en `docs/tareas.md` y agrega una fila a la bitácora.
2. Actualiza el estado de la historia en `docs/requisitos/README.md`.
3. Commit con Conventional Commits (`feat(hoy): franja de KPIs`).
4. Resume al usuario: qué hiciste, qué probaste (con la salida real), qué decidiste provisionalmente y qué necesitas de él.
