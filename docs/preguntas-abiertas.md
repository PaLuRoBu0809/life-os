# Preguntas abiertas

Revisado el 2026-12-15. Una pregunta abierta bloquea las historias que afecta. Al decidirla se anota la respuesta, la fecha y, si es difícil de revertir, un ADR.

| ID | Pregunta | Afecta | Propuesta | Estado |
|---|---|---|---|---|
| P-01 | ¿Pablo usa iPhone o Android? | HU-02, HU-09 (esfuerzo en la guía de iOS) | Hacer la guía de iOS en R0 de todos modos | **Decidida (2026-12-15):** por ahora solo Android; los avisos push se prueban en Android y la guía de iOS queda como está |
| P-02 | ¿Login con Google, enlace mágico o ambos? | HU-01 | Ambos | Abierta |
| P-03 | ¿Se compran los 10 USD de créditos de OpenRouter? | R3, RNF-15 | Sí, antes de R3 | Abierta |
| P-04 | ¿Nombre definitivo de la app y del repo? | R0.1 | "Life OS" / `life-os` | Abierta |
| P-05 | ¿Cuál es la meta de calorías y proteína y quién la define? | HU-37, KPI de calorías | El usuario la escribe; la app no calcula metas nutricionales | Abierta |
| P-06 | ¿Se suben PDF de material protegidos por derechos (diapositivas del curso)? | HU-57 | Solo para uso personal, en un bucket privado; nunca se comparten | Abierta |
| P-07 | ¿A qué hora corre el lote nocturno? | R3.3 | 03:00 en la zona horaria del usuario | Abierta |
| P-08 | ¿Cómo se aplica "un check-in por hábito y día" si la excepción (`config.variasPorDia`) vive en `habito` y un índice único no puede leerla? | R1.1, HU-08 | Columna `check_in.secuencia smallint default 1` y `unique (habito_id, fecha, secuencia)`; solo los hábitos con varias sesiones al día usan `secuencia > 1` (lo valida la app) | Propuesta (PR `dev/alcance-mvp`) |
| P-09 | En Fuerza, ¿las series viven en `serie` o en `check_in.datos`? | R1.6, ADR 0004 | `serie` es la fuente de verdad; `check_in.datos` de Fuerza guarda solo `{ rutinaId, duracionMinutos }` | Propuesta |
| P-10 | ¿Qué forma tiene `check_in.datos` en el tipo Personalizado? | R1.5, HU-15 | `{ valores: { [metricaId]: valor } }`, validado con un esquema Zod armado desde `metrica_personalizada` | Propuesta |
| P-11 | ¿Qué KPIs muestra Hoy en R1a si HU-45 (elegir KPIs) es de R2? | R1.10, HU-06 | KPI principal de cada hábito activo, máximo 5, ordenados por número de check-ins en 28 días | Propuesta |
| P-12 | ¿Cuál es "la alerta de mayor prioridad"? | R1.10, HU-06 | `ReglaAlerta` gana `prioridad: number` (mayor gana; empate: la más reciente); vectores en `contracts/vectores-alertas.json` | Propuesta |
| P-13 | HU-06 pide comidas, tareas y repasos, que son de R2 | R1.10 | En R1a la agenda muestra solo hábitos; comidas, tareas y repasos entran con sus historias | Propuesta |
| P-14 | ¿Qué es "más intenso con más volumen" en el mapa de calor y cómo se calculan "horas de foco" y "días en meta"? | R1.10, HU-43 | En R1a la intensidad depende solo del estado (HECHO, PARCIAL, NO_HECHO); KPIs semanales: % de la semana cumplida y sesiones vs meta. Volumen y foco llegan con Estudio y R2 | Propuesta |
| P-15 | HU-25 (Must R1) usa "las preguntas del tema", pero el banco (HU-55) es de R2 | R1.7, HU-25 | HU-25 pasa a R1b con Estudio y adelanta lo mínimo de HU-55: escribir preguntas propias del tema | Propuesta |
| P-26 | El contrato de ADR 0011 incluye `Formulario: ComponentType`, pero la spec 002 (criterio 11) no lo pide y `domain` no puede importar React | R1.2, ADR 0011, specs 003/004 | `TipoDeSeguimiento` vive en `features/tipos/domain/contrato.ts` sin `Formulario` y con `esquemaDatos`, `esquemaConfig`, `release` y `calcularKpiPrincipal` (en vez de `calcular` + `kpiPrincipal`); el formulario de cada tipo se registra en `presentation` con la spec 003/004. Si se acepta, se actualiza el bloque de código de ADR 0011 | Propuesta (PR `dev/nucleo-datos`) |
| P-27 | Pablo pidió construir R1 completo (R1a, R1b y R1c) en una sola rama, pero `tareas.md` y el CLAUDE.md piden cerrar cada release y el gate de 14 días tras R1a | R1, CLAUDE.md §4 | Se construye todo R1 en `dev/r1` (instrucción de Pablo, que manda según la constitución). Los cierres por teléfono y el gate de 14 días quedan **pendientes** y se hacen con la app completa; si el uso muestra fricción, se ajusta antes de R2 | Propuesta (PR `dev/r1`) |
| P-28 | El contrato no tenía fecha de referencia ni dirección del KPI, y `check_in.datos` puede no traer datos (check-in de un toque) | R1.5, R1.10, P-26 | `EntradaDelTipo` suma `hoy` y `metaSemanal`; `ValorKpi` suma `nombre`, `direccion` (MAS/MENOS/RANGO) y `rango`; `CheckInDelTipo.datos` es `Datos \| null`. `metrica_personalizada` suma `principal`, `rango_min`, `rango_max` y `orden` | Propuesta (PR `dev/r1`) |

## Decididas

| ID | Decisión | Fecha |
|---|---|---|
| P-16 | **Enfoque del producto:** Life OS es una herramienta personal de Isaac y Pablo (dos usuarios, datos aislados), sin comercialización; el gate de 66 días pasa a ser revisión de uso. ADR 0015 | 2026-12-14 |
| P-17 | **Calendario:** la plantilla semanal se sincroniza con Google Calendar (Life OS → Google, calendario dedicado, alcance `calendar.app.created`); Web Push sigue para hábitos. ADR 0016, RF-CAL | 2026-12-14 |
| P-18 | **Fuerza:** manda el plan de la próxima sesión escrito por el usuario, con real vs. plan; la sugerencia automática (HU-21) queda como apoyo. HU-58, 59, 60 | 2026-12-14 |
| P-19 | **Nutrición:** variante `LIGERO` (peso promedio semanal, porción menos/normal/más, cardio, fase) sin contar calorías; P-05 no aplica en este modo. HU-61 | 2026-12-14 |
| P-20 | **Proyecto:** check-in de construcción, OKR trimestral y Scorecard semanal, adelantados a R1c; Mom Test queda opcional y aplazado. HU-62, 63, 64 | 2026-12-14 |
| P-21 | **Habilidad:** grafo de conocimientos propio, retención por FSRS y % dentro del roadmap. ADR 0020, RF-HBL | 2026-12-14 |
| P-22 | **Metas:** cinco horizontes enlazados con avance automático, extendiendo la tabla `objetivo`. ADR 0017, RF-MET | 2026-12-14 |
| P-23 | **Notas:** tabla `nota` transversal con enlace polimórfico y búsqueda en español. ADR 0018, RF-NOT | 2026-12-14 |
| P-24 | **IA:** además de OpenRouter `:free`, Claude por un servidor MCP propio de solo lectura; primero "Exportar mi semana". ADR 0019, HU-80, 81 | 2026-12-14 |
| P-25 | **Universidad y Finanzas:** aplazadas; relaciones personales fuera de alcance. ADR 0015, sección "Aplazado" de `tareas.md` | 2026-12-14 |
| P-30 | `tipos-de-seguimiento.md` pone como KPI de Bienestar las horas de sueño, pero HU-70 no registra sueño; y HU-70 no define "rendimiento" | R1.12, HU-70 | KPI = ánimo promedio de 7 días; el sueño es opcional y mantiene su alerta (< 6 h tres noches). Rendimiento de un día = % de los otros hábitos que tocaban y se cumplieron (PARCIAL = 0,5); relación por Pearson con ≥ 8 pares, hoy no cuenta | Propuesta |
| P-31 | HU-63 pide resultados clave como hijos de un OKR TRIMESTRAL, pero `validar_objetivo_padre` exige un padre de horizonte mayor; y el KPI "indicadores en verde (x de n)" no cabe en el contrato del tipo (solo recibe check-ins) | R1.14, HU-63, ADR 0017 | El OKR lleva `medicion.tipo = 'OKR'` y sus resultados clave son TRIMESTRALES con `medicion.tipo = 'RESULTADO_CLAVE'`; el trigger acepta ese caso y nada más (migración `crear_proyectos`). KPI de Hoy: horas profundas de la semana; los indicadores en verde viven en el Scorecard | Propuesta |
| P-32 | ADR 0020 solo prohíbe ciclos de un paso, pero la lista por niveles (HU-66) necesita un mapa sin ciclos; y el KPI "retención de las habilidades del roadmap" no cabe en el contrato del tipo (solo recibe check-ins) | R1.15, HU-66, 67, ADR 0020 | La base rechaza cualquier ciclo (trigger `validar_relacion_sin_ciclo`). KPI de Hoy: minutos deliberados de la semana; la retención vive en Habilidades. `sesion_habilidad.en_roadmap` es una foto al guardar (el desvío no cambia si luego se mueve la habilidad) | Propuesta |
| P-29 | ADR 0020 define la retención con los repasos de 28 días, pero `repaso` solo guarda el último estado FSRS: no hay historial | R1.16, HU-67, ADR 0020 | Tabla nueva `registro_repaso` (una fila por respuesta con su calificación y fecha local). Acierto = toda calificación menos "Otra vez". FSRS sin fuzz. HU-56 y HU-27 se adelantan a R1c como dice `tareas.md` (RF-EST las tenía en R2) | Propuesta |
| P-33 | HU-71 permite medir una meta con "un KPI de un hábito", pero los KPIs se calculan en ventanas de 7 días y no encajan en periodos mensuales o semestrales; y HU-40 no dice qué semana revisar si no es domingo | R1.17, HU-71, 72, 40 | Medición = contar check-ins HECHO de un hábito con meta numérica, o promedio de sus metas hijas (los resultados clave de OKR usan su %). El cierre con % final lo hace la app al abrir Metas. Domingo → se revisa la semana que termina; otro día → la anterior. Las prioridades se ven toda la semana siguiente, no solo el lunes | Propuesta |
