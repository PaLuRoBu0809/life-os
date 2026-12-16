# Plan de construcción (tareas)

Tercera capa del SDD: **qué falta construir, en qué orden y cómo se verifica**. Cada tarea enlaza su historia o ADR. Se marca `[x]` cuando su PR se fusiona con pruebas y CI en verde. Creado el 2026-12-04; reordenado el 2026-12-14 según [`mi-vida.md`](mi-vida.md) (ADR 0015).

**Release actual: R0 · Fundaciones**: R0.1–R0.8 hechas; falta la prueba en el teléfono (cierre). R1.1–R1.3 fusionadas (PR #4). **R1 completo (R1.4–R1.17) construido en `dev/r1`** (P-27), en un solo PR; cada tarea se marca al fusionar. Los gates (cierre de R0 en el teléfono, cierre de R1a y 14 días de uso) siguen pendientes.

**Prioridad de módulos (ADR 0015):** Gimnasio → Lectura y mindset → Notas → Proyectos → Habilidades → Metas por niveles → Calendario. Universidad (Estudio) y Finanzas quedan **aplazadas**.

## Antes de R0 (decisiones del equipo)

- [ ] Isaac y Pablo revisan y aceptan (o cambian) los ADR 0001–0014; se actualiza su estado. (Los ADR 0015–0020 se aceptaron el 2026-12-14.)
- [ ] Responder las preguntas abiertas P-01 a P-07 y las propuestas P-08 a P-15 (`preguntas-abiertas.md`).

## R0 · Fundaciones (HU-01, 02, 03 · ADR 0001–0003, 0008)

Spec: [`specs/001-fundaciones/`](../specs/001-fundaciones/spec.md).

- [x] **R0.1** Repo `life-os` en GitHub con este kit, rama `main` protegida, CI (`higiene` + `web` + `datos`) en verde.
- [x] **R0.2** `web/` con Vite + React + TS estricto, oxlint (ADR 0002), Vitest, Tailwind, shadcn/ui, React Router, TanStack Query; versiones anotadas en ADR 0002.
- [x] **R0.3** PWA instalable: `vite-plugin-pwa` (injectManifest), manifiesto, íconos, guía de instalación en iOS (HU-02).
- [x] **R0.4** Proyecto Supabase `life-os` (región São Paulo, `vbjsanjajovaixlhthhv`), `supabase/` inicializado, migración `perfil` con RLS, tipos generados.
- [x] **R0.5** Auth con Google y enlace mágico; portada; cierre de sesión que limpia la caché (HU-01).
- [x] **R0.6** Prueba de RLS con dos usuarios (plantilla reutilizable para cada tabla).
- [x] **R0.7** Realtime: una tabla de prueba sincronizada entre dos pestañas en < 5 s (HU-03).
- [x] **R0.8** Despliegue en Vercel (`web/` como raíz), vistas previas por PR. Producción: https://life-os-bice-mu.vercel.app
- [ ] **Cierre R0**: la PWA instalada en el teléfono muestra "Hola, <nombre>" tras iniciar sesión con Google; CI en verde.

## R1a · Núcleo + Gimnasio (MVP)

Cada tarea lleva su `specs/NNN-nombre/` con spec, plan y tareas.

- [ ] **R1.1** Migraciones del núcleo: `area`, `objetivo` (con `horizonte` y `objetivo_padre_id`, ADR 0017), `habito`, `check_in` (con `secuencia`, P-08), `metrica_personalizada`, `nota` (ADR 0018). RLS + pruebas con dos usuarios. Spec `002-nucleo-datos`.
- [ ] **R1.2** Contrato `TipoDeSeguimiento` y registro de tipos (ADR 0011); los tipos que aún no existen se muestran como "Pronto". Spec `002-nucleo-datos`.
- [ ] **R1.3** Áreas (HU-14) y asistente de hábitos de 6 pasos (HU-07, HU-17). Spec `003-areas-y-asistente`.
- [ ] **R1.5** Tipo Personalizado (HU-15) con `contracts/vectores-personalizado.json` (P-10). Spec `003-areas-y-asistente`. *Construida en `dev/r1`; se marca al fusionar.*
- [ ] **R1.4** Check-in en tres niveles con capas de datos, estado y reflexión (HU-08, ADR 0013). Spec `004-check-in`.
- [ ] **R1.6** Tipo Fuerza con el método de plan escrito: rutinas, series con descanso, plan de la próxima sesión, real vs. plan, 1RM, volumen, resumen de sesión (HU-19, 20, 58, 59, 60, 50; HU-21 como apoyo) con `contracts/vectores-fuerza.json` (P-09). Spec [`005-fuerza`](../specs/005-fuerza/spec.md). *Construida en `dev/r1`; se marca al fusionar.*
- [ ] **R1.9** Constancia de 28 días (HU-39) con `contracts/vectores-constancia.json`. Spec [`006-constancia`](../specs/006-constancia/spec.md). *Construida en `dev/r1`; se marca al fusionar.*
- [ ] **R1.10** Pantalla Hoy en su versión R1a: KPIs, alerta, agenda de hábitos, vista Semana (HU-06, 43) con `contracts/vectores-kpis.json` y vectores de alertas (P-11 a P-14). Spec [`007-hoy`](../specs/007-hoy/spec.md). *Construida en `dev/r1`; se marca al fusionar.*
- [ ] **Cierre R1a**: Isaac y Pablo registran el gimnasio en la app instalada.
- [ ] **Gate R1a (14 días)**: uso diario 14 días seguidos. Si no, se corrige la fricción (RNF-01) antes de seguir. Anotar el resultado aquí.

## R1b · Lectura, mindset y notas

- [ ] **R1.8** Tipo Lectura con idea clave, "cómo lo aplico" y enlaces (HU-30, 31, 69). Spec [`008-lectura`](../specs/008-lectura/spec.md). *Construida en `dev/r1`; se marca al fusionar.*
- [ ] **R1.12** Mindset en menos de 1 minuto, tipo Bienestar (HU-70). Spec [`009-bienestar`](../specs/009-bienestar/spec.md). *Construida en `dev/r1`; se marca al fusionar.*
- [ ] **R1.13** Notas transversales y búsqueda global (HU-73, 74; ADR 0018). Spec [`010-notas`](../specs/010-notas/spec.md). *Construida en `dev/r1`; se marca al fusionar.*
- [ ] **R1.11** Push: suscripción, `recordatorios` + `pg_cron`, límite y silencio (HU-09, 10, ADR 0005). Depende de P-01. Spec [`011-recordatorios`](../specs/011-recordatorios/spec.md). *Construida en `dev/r1`; faltan las llaves VAPID y los secretos (T5); se marca al fusionar.*

## R1c · Proyectos, habilidades y metas

- [ ] **R1.14** Tipo Proyecto ampliado: check-in de construcción, OKR trimestral, Scorecard semanal (HU-62, 63, 64). Spec [`012-proyecto`](../specs/012-proyecto/spec.md). *Construida en `dev/r1`; se marca al fusionar.*
- [ ] **R1.15** Tipo Habilidad con grafo de conocimientos y % dentro del roadmap (HU-65, 66, 68; ADR 0020). Spec [`013-habilidad`](../specs/013-habilidad/spec.md). *Construida en `dev/r1`; se marca al fusionar.*
- [ ] **R1.16** Repaso con FSRS: preguntas desde notas, "Repasos de hoy", retención por habilidad (HU-75, 56, 27, 67). Spec [`014-repaso`](../specs/014-repaso/spec.md). *Construida en `dev/r1`; se marca al fusionar.*
- [ ] **R1.17** Metas por niveles con avance automático (HU-71, 72; ADR 0017) y revisión semanal (HU-40). Spec [`015-metas`](../specs/015-metas/spec.md). *Construida en `dev/r1`; se marca al fusionar.*
- [ ] **Cierre R1**: los cuatro módulos prioritarios (Gimnasio, Proyectos, Habilidades, Lectura y mindset) y Notas en uso real.

## R2 · Calendario, cuerpo y datos

- [ ] **R2.1** Plantilla semanal por franjas, ajuste del día, planeado vs. hecho (HU-76, 77, 79).
- [ ] **R2.2** Sincronización con Google Calendar (HU-78; ADR 0016).
- [ ] **R2.3** Nutrición en modo ligero y Cardio (HU-61).
- [ ] **R2.4** Récords, series por músculo, peso corporal (HU-22, 23).
- [ ] **R2.5** "Exportar mi semana" (HU-80) y conector MCP de solo lectura para Claude (HU-81; ADR 0019).
- [ ] **R2.6** "No lo hice" con motivo y ranking (HU-46); detalle y elección de KPIs (HU-44, 45); archivar (HU-18).
- [ ] **R2.7** Packs de inicio (HU-49); posponer tareas (HU-11); resumen matutino (HU-13); fecha estimada de lectura (HU-32).

## R3 · IA en la app y offline

- [ ] **R3.1** Cliente OpenRouter con respaldo y tope diario; `uso_ia`; configuración de privacidad en OpenRouter (ADR 0007).
- [ ] **R3.2** Calculadora de resúmenes + `validar-cifras.ts` + evals del analista (ADR 0012).
- [ ] **R3.3** `ia-lote` con intérprete, analista y revisor; memoria semanal (HU-42, 51); propuesta del plan del siguiente entreno.
- [ ] **R3.4** Registro por voz (HU-41) e IA que sugiere el tipo (HU-48).
- [ ] **R3.5** Coach con funciones de consulta (HU-52).
- [ ] **R3.6** Cola offline (HU-04, ADR 0006) y exportación completa (HU-05).
- [ ] **Revisión de uso (66 días)**: con datos reales, revisar qué se usa y qué sobra (ADR 0015). Ya no es una decisión de venta.

## Aplazado (ADR 0015)

Se retoma cuando Isaac o Pablo lo pidan:

- **Universidad:** tipo Estudio (HU-53, 24, 54, 25, 26, 28, 55, 29, 57), material y preguntas desde el material (ADR 0014), foto del plato (HU-38).
- **Finanzas:** tipo `FINANZAS`, presupuesto y patrimonio.
- **Validación de clientes (Mom Test):** HU-33..36, como parte opcional del tipo Proyecto.
- **Tipo Dejar un hábito.**

## Bitácora

| Fecha | Quién | Qué se hizo | Qué sigue |
|---|---|---|---|
| 2026-12-04 | Isaac + Claude | Kit SDD inicial: CLAUDE.md, docs, ADR 0001–0014, hooks, plugin | Aprobar ADRs y empezar R0.1 |
| 2026-12-04 | Pablo + Claude | Revisión de huecos de la spec; propuesta de MVP (R1a = núcleo + Fuerza) y P-08 a P-15 | Isaac revisa el PR `dev/alcance-mvp`; crear el repo en GitHub (R0.1) |
| 2026-12-09 | Pablo + Claude | R0.2/R0.3 en `dev/fundaciones`: `web/` con app mínima (Hoy + navegación), `sw.ts` con precaché, guía de instalación iOS, tokens de diseño, shadcn configurado; lint, typecheck, pruebas y build en verde; oxlint en lugar de ESLint (ADR 0002) | Probar la instalación en el teléfono (criterios 5 y 6), abrir PR; R0.4 Supabase |
| 2026-12-09 | Pablo + Claude | R0.4–R0.7 en `dev/fundaciones`: `supabase/` (puertos 5543x), migración `perfil` con RLS, trigger y Realtime; tipos generados; portada con Google y enlace mágico (P-02 según la propuesta: ambos), cerrar sesión que limpia la caché, pantalla Cuenta; ayudante `web/src/test/rls.ts`; 10 pruebas de integración (RLS con dos usuarios, Realtime < 5 s) y job `datos` en la CI | Probar en local; crear el proyecto Supabase en la nube (São Paulo) y las credenciales de Google; R0.8 Vercel |
| 2026-12-15 | Pablo + Claude | Visión personal (`mi-vida.md`, de Isaac) llevada a `docs/`: ADR 0015–0020 aceptados, HU-58..81, P-16..P-25 decididas, R1 reordenado (R1a gimnasio, R1b lectura/mindset/notas, R1c proyectos/habilidades/metas), Universidad y Finanzas aplazadas; integra el PR #1; specs 002 y 005 | Cerrar R0 (Supabase en la nube, Google, Vercel); construir R1.1 |
| 2026-12-15 | Pablo + Claude | R0.1–R0.8: PR #3 fusionado en `main` (con admin, falta la aprobación de Isaac); proyecto Supabase `life-os` en São Paulo con la migración `perfil`; Vercel en https://life-os-bice-mu.vercel.app; Google OAuth en modo prueba; inicio de sesión con Google verificado en producción; prueba de Realtime de la CI corregida (espera el `system ok` de `postgres_changes`) | Instalar la PWA en el teléfono (cierre R0); desactivar las llaves heredadas de Supabase; construir R1.1 |
| 2026-12-15 | Pablo + Claude | R1.1 y R1.2 en `dev/nucleo-datos`: migración `crear_nucleo` (seis tablas con RLS, trigger de meta padre, búsqueda de notas sin tildes con `buscar_notas`, limpieza de enlaces, Realtime en `area`/`habito`/`check_in`); plantilla `probarRlsDeTabla` y 76 pruebas de integración; contrato `TipoDeSeguimiento`, catálogo y registro (todo "Pronto" hasta Fuerza y Personalizado); P-26 (contrato sin `Formulario`) | Isaac revisa el PR y P-26; aplicar la migración en la nube tras fusionar; R1.3 |
| 2026-12-15 | Pablo + Claude | R1.3 en `dev/areas-asistente`: pantalla Áreas (crear con ícono y color), asistente "Nuevo hábito" de 6 pasos (tipo con detalle y "Pronto", área y meta, plan si-entonces y días, meta precargada, nivel de reflexión, hora), hábitos del día como frase en Hoy y pestaña Áreas; 72 pruebas unitarias y 78 de integración | Probar en el celular; R1.5 métricas de Personalizado; R1.4 check-in |
| 2026-12-15 | Pablo + Claude | PR #4 fusionado (R1.1–R1.3) y migración `crear_nucleo` aplicada en la nube; `main` pasa a 0 aprobaciones requeridas (decisión de Pablo); P-01: solo Android. R1.4 en `dev/check-in`: botón de un toque en Hoy, registro en tres niveles con motivo obligatorio en "No lo hice", preguntas condicionales y edición del registro del día | Probar en el celular (RNF-01 cronometrado); R1.6 Fuerza |
| 2026-12-16 | Pablo + Claude | Rama `dev/r1` (R1 completo, P-27). R1.5: migración `ampliar_metrica_personalizada` (principal, rango, orden), editor de métricas en el asistente, formulario de métricas en el check-in con validación por forma, `check_in.datos` se guarda y se lee, mapa de formularios por tipo (P-26), contrato ampliado (P-28), `shared/fechas.ts`, `vectores-personalizado.json` | R1.6 Fuerza |
| 2026-12-16 | Pablo + Claude | R1.6 en `dev/r1`: migración `crear_fuerza` (ejercicio, rutina, ejercicio_rutina, serie, plan_ejercicio) con RLS y RPC `guardar_sesion_fuerza` todo o nada; dominio con `vectores-fuerza` y `vectores-plan-fuerza`; editor de rutinas, sesión con Anterior / Plan de hoy / propuesta, temporizador por marca de tiempo, sesión persistida en el teléfono, resumen con plan de la próxima confirmado; tipo FUERZA registrado | R1.9 Constancia |
| 2026-12-16 | Pablo + Claude | R1.9 en `dev/r1`: spec 006, `features/progreso` con constancia de 28 días (`vectores-constancia.json`), días antes de crear el hábito y hoy sin registro no cuentan, pantalla Progreso con 28 puntos y "No falles dos veces seguidas"; navegación con Progreso y Más | R1.10 Hoy |
| 2026-12-16 | Pablo + Claude | R1.10 en `dev/r1`: spec 007, `features/hoy` con KPIs (máximo 5, tendencia y barra), alerta única por prioridad (`vectores-alertas.json`), agenda con constancia y aviso de dos fallos, vista Semana con mapa de calor y KPIs semanales | R1.8 Lectura |
| 2026-12-16 | Pablo + Claude | R1.8 en `dev/r1`: spec 008, migración `crear_lectura` (`libro`, `sesion_lectura` proyectada desde `check_in.datos` por trigger, libro terminado al llegar a la última página), `vectores-lectura.json`, formulario en el check-in con libro nuevo en línea, Biblioteca e ideas clave por capítulo; R1b abierto en el asistente | R1.12 Bienestar |
| 2026-12-16 | Pablo + Claude | R1.12 en `dev/r1`: spec 009, tipo Bienestar sin migración (ánimo obligatorio, energía, enfoque, sueño, lección en `check_in.datos`), KPI ánimo promedio de 7 días y relación energía–rendimiento con ≥ 8 pares (P-30, `vectores-bienestar.json`), vista Mindset | R1.13 Notas |
| 2026-12-16 | Pablo + Claude | R1.13 en `dev/r1`: spec 010, `features/notas` (editor, notas sueltas y enlazadas a check-in y libro, "Sin enlace", búsqueda con `buscar_notas` y resaltado por raíz sin tildes, `vectores-notas.json`), pestaña Notas | R1.11 Push |
| 2026-12-16 | Pablo + Claude | R1.11 en `dev/r1`: spec 011, migración `crear_push` (`suscripcion_push`, `envio_notificacion` único por hábito y día, `pg_cron` + `pg_net` con URL y llave desde Vault), decisión pura con `vectores-recordatorios.json`, Edge Function `recordatorios` con `web-push` (`deno check` en verde), `sw.ts` con `push` y `notificationclick`, tarjeta de recordatorios en Cuenta | R1.14 Proyecto; el equipo genera las llaves VAPID |
| 2026-12-16 | Pablo + Claude | R1.14 en `dev/r1`: spec 012, migración `crear_proyectos` (proyecto, `check_in_proyecto` proyectado por trigger, indicadores con valores manuales, problemas; OKR con resultados clave TRIMESTRALES, P-31), `vectores-proyecto.json`, check-in de construcción, siguiente paso y bloqueos arriba, OKR con %, Scorecard de 13 semanas con "revisa la estrategia" y "sube la meta"; R1c abierto | R1.15 Habilidad |
| 2026-12-16 | Pablo + Claude | R1.15 en `dev/r1`: spec 013, migración `crear_habilidades` (habilidad, conexiones sin ciclos, `sesion_habilidad` proyectada con la foto de `en_roadmap`, P-32), `vectores-habilidades.json`, registro de aprendizaje, lista por niveles, conexiones, grafo con `@xyflow/react` en un chunk diferido y % dentro del roadmap | R1.16 Repaso FSRS |
| 2026-12-16 | Pablo + Claude | R1.16 en `dev/r1`: spec 014, migración `crear_repaso` (`pregunta`, `repaso` que nace por trigger, `registro_repaso` P-29, RPC `responder_repaso` todo o nada), `ts-fsrs` sin fuzz, `vectores-repaso.json`, "Crear preguntas" en cada nota, "Explícalo simple" destacado, Repasos de hoy con "Atrasado", tarjeta en Hoy y retención por habilidad en el mapa | R1.17 Metas y revisión semanal |
| 2026-12-16 | Pablo + Claude | R1.17 en `dev/r1`: spec 015, migración `crear_revision_semanal` (hijas sin padre al archivar, `revision_semanal`), `features/metas` con `vectores-metas.json` (periodo, avance por conteo o promedio de hijas, cierre con % final), pantalla Metas por horizonte con dos niveles, revisión semanal por área con 3 prioridades arriba en Hoy y rojos de Proyecto a problemas (P-33) | Documentación de R1 y PR |
| 2026-12-16 | Pablo + Claude | `docs(r1)`: estados de las historias y de las specs 001–015, release actual, nota en ADR 0011 con el contrato como quedó (P-26, P-28); HU-40, 56 y 27 se adelantan a R1c como dice este plan (P-29, spec 015) | PR de R1; Isaac revisa; aplicar migraciones en la nube; VAPID; probar en el teléfono |
