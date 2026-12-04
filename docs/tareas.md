# Plan de construcción (tareas)

Tercera capa del SDD: **qué falta construir, en qué orden y cómo se verifica**. Cada tarea enlaza su historia o ADR. Se marca `[x]` cuando su PR se fusiona con pruebas y CI en verde. Creado el 2026-12-04.

**Release actual: R0 · Fundaciones.** Siguiente tarea: **R0.1**.

## Antes de R0 (decisiones del equipo)

- [ ] Isaac y Pablo revisan y aceptan (o cambian) los ADR 0001–0014; se actualiza su estado.
- [ ] Responder las preguntas abiertas P-01 a P-04 (`preguntas-abiertas.md`).

## R0 · Fundaciones (HU-01, 02, 03 · ADR 0001–0003, 0008)

Spec: [`specs/001-fundaciones/`](../specs/001-fundaciones/spec.md).

- [ ] **R0.1** Repo `life-os` en GitHub con este kit, rama `main` protegida, CI (`higiene` + `web`) en verde.
- [ ] **R0.2** `web/` con Vite + React + TS estricto, ESLint, Vitest, Tailwind, shadcn/ui, React Router, TanStack Query; versiones anotadas en ADR 0002.
- [ ] **R0.3** PWA instalable: `vite-plugin-pwa` (injectManifest), manifiesto, íconos, guía de instalación en iOS (HU-02).
- [ ] **R0.4** Proyecto Supabase (región São Paulo), `supabase/` inicializado, migración `perfil` con RLS, tipos generados.
- [ ] **R0.5** Auth con Google y enlace mágico; portada; cierre de sesión que limpia la caché (HU-01).
- [ ] **R0.6** Prueba de RLS con dos usuarios (plantilla reutilizable para cada tabla).
- [ ] **R0.7** Realtime: una tabla de prueba sincronizada entre dos pestañas en < 5 s (HU-03).
- [ ] **R0.8** Despliegue en Vercel (`web/` como raíz), vistas previas por PR.
- [ ] **Cierre R0**: la PWA instalada en el teléfono de Isaac muestra "Hola, <nombre>" tras iniciar sesión con Google; CI en verde.

## R1 · Núcleo diario

R1 se divide en **R1a (MVP: núcleo + Fuerza)** y **R1b** (propuesta de Pablo, 2026-12-04, pendiente de que Isaac la acepte). Cada tarea lleva su `specs/NNN-nombre/` con spec, plan y tareas.

### R1a · MVP

- [ ] **R1.1** Migraciones del núcleo: `area`, `objetivo`, `habito`, `check_in` (con `secuencia`, P-08), `metrica_personalizada` (RLS + pruebas). Spec `002-nucleo-datos`.
- [ ] **R1.2** Contrato `TipoDeSeguimiento` y registro de tipos (ADR 0011); fuera del MVP se muestran como "Pronto". Spec `002-nucleo-datos`.
- [ ] **R1.3** Áreas (HU-14) y asistente de hábitos de 6 pasos (HU-07, HU-17). Spec `003-areas-y-asistente`.
- [ ] **R1.5** Tipo Personalizado (HU-15) con `contracts/vectores-personalizado.json` (P-10). Spec `003-areas-y-asistente`.
- [ ] **R1.4** Check-in en tres niveles con capas de datos, estado y reflexión (HU-08, ADR 0013). Spec `004-check-in`.
- [ ] **R1.6** Tipo Fuerza: rutinas, series, 1RM, volumen, sugerencia, resumen de sesión (HU-19, 20, 21, 50) con `contracts/vectores-fuerza.json` (P-09). Spec `005-fuerza`.
- [ ] **R1.9** Constancia de 28 días (HU-39) con `contracts/vectores-constancia.json`. Spec `006-constancia`.
- [ ] **R1.10** Pantalla Hoy en su versión R1a: KPIs, alerta, agenda de hábitos, vista Semana (HU-06, 43) con `contracts/vectores-kpis.json` y vectores de alertas (P-11 a P-14). Spec `007-hoy`.
- [ ] **Cierre R1a (MVP)**: Isaac y Pablo usan la app instalada para sus hábitos reales.
- [ ] **Gate R1a (14 días)**: uso diario 14 días seguidos. Si no, se corrige la fricción (RNF-01) antes de seguir. Anotar el resultado aquí.

### R1b · Estudio, Lectura y recordatorios

- [ ] **R1.7** Tipo Estudio: materias, temas, foco, recuerdo libre, autoevaluación con preguntas propias mínimas (P-15), "qué aprendí", notas (HU-53, 24, 54, 25, 26, 28) con `contracts/vectores-estudio.json`.
- [ ] **R1.8** Tipo Lectura (HU-30, 31).
- [ ] **R1.11** Push: suscripción, `recordatorios` + `pg_cron`, límite y silencio (HU-09, 10, ADR 0005). Depende de P-01.
- [ ] **Cierre R1**: R1b en uso real; luego R2.

## R2 · Más tipos

- [ ] **R2.1** Tipos Cardio, Nutrición (HU-37), Proyecto (HU-33..36), Habilidad, Bienestar, Dejar, Finanzas.
- [ ] **R2.2** Packs de inicio (HU-49).
- [ ] **R2.3** "No lo hice" con motivo y ranking (HU-46); objetivos con avance (HU-47).
- [ ] **R2.4** Banco de preguntas propias y FSRS (HU-55, 56, 27); subir material y extraer fragmentos (función `material`).
- [ ] **R2.5** Revisión semanal (HU-40); detalle y elección de KPIs (HU-44, 45).
- [ ] **R2.6** Récords, series por músculo, peso corporal (HU-22, 23); fecha estimada de lectura (HU-32); predicción de nota (HU-29).
- [ ] **R2.7** Posponer tareas (HU-11); resumen matutino (HU-13); archivar (HU-18).

## R3 · IA y offline

- [ ] **R3.1** Cliente OpenRouter con respaldo y tope diario; `uso_ia`; configuración de privacidad en OpenRouter (ADR 0007).
- [ ] **R3.2** Calculadora de resúmenes + `validar-cifras.ts` + evals del analista (ADR 0012).
- [ ] **R3.3** `ia-lote` con intérprete, analista y revisor; memoria semanal (HU-42, 51).
- [ ] **R3.4** Registro por voz (HU-41) e IA que sugiere el tipo (HU-48).
- [ ] **R3.5** Preguntas desde el material con cita verificada (HU-57) + evals.
- [ ] **R3.6** Foto del plato (HU-38).
- [ ] **R3.7** Coach con funciones de consulta (HU-52).
- [ ] **R3.8** Cola offline (HU-04, ADR 0006) y exportación (HU-05).
- [ ] **Gate R3 (66 días)**: con datos reales, decidir si se comercializa o sigue personal. Registrar la decisión en un ADR.

## Bitácora

| Fecha | Quién | Qué se hizo | Qué sigue |
|---|---|---|---|
| 2026-12-04 | Isaac + Claude | Kit SDD inicial: CLAUDE.md, docs, ADR 0001–0014, hooks, plugin | Aprobar ADRs y empezar R0.1 |
| 2026-12-04 | Pablo + Claude | Revisión de huecos de la spec; propuesta de MVP (R1a = núcleo + Fuerza) y P-08 a P-15 | Isaac revisa el PR `dev/alcance-mvp`; crear el repo en GitHub (R0.1) |
