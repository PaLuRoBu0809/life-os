# Requisitos funcionales (historias de usuario)

Formato: historia ("Como…, quiero…, para…") y criterios de aceptación en **Dado / Cuando / Entonces**. Cada PR enlaza los IDs que cubre y **cada criterio se cubre con al menos una prueba**. Prioridad MoSCoW: Must, Should, Could.

"Usuario" = Isaac o Pablo, cada uno con sus propios datos.

**Estados:** ✅ hecho · 🟡 parcial · ⬜ por construir · 🔜 release futuro · 🔁 cambia por una decisión nueva

Revisado el 2026-12-16 (R1 construido en `dev/r1`). Los IDs HU-01…HU-52 son los de la especificación v2; HU-53…HU-57 vienen del diseño de estudio (ADR 0014); HU-58…HU-81 vienen de la visión personal (`../mi-vida.md`, ADR 0015–0020).

Releases según `../tareas.md`: **R1a** núcleo + gimnasio · **R1b** lectura, mindset y notas · **R1c** proyectos, habilidades y metas · **R2** calendario, cuerpo y datos · **R3** IA en la app y offline · **Aplazado** (ADR 0015: Universidad, Finanzas, Mom Test).

| Archivo | Épica | Historias | Release |
|---|---|---|---|
| [RF-CTA](RF-CTA.md) | Cuenta, instalación y datos | HU-01…05 | R0 · R3 |
| [RF-HOY](RF-HOY.md) | Pantalla Hoy | HU-06, 43, 44, 45 | R1a · R2 |
| [RF-HAB](RF-HAB.md) | Hábitos, check-in y recordatorios | HU-07…11, 13, 46, 47 | R1a · R1b · R2 |
| [RF-TIP](RF-TIP.md) | Tipos de seguimiento | HU-14, 15, 17, 18, 48, 49 | R1a · R2 · R3 |
| [RF-FUE](RF-FUE.md) | Fuerza / gimnasio | HU-19…23, 50, 58…60 | R1a · R2 |
| [RF-LEC](RF-LEC.md) | Lectura y mindset | HU-30…32, 69, 70 | R1b · R2 |
| [RF-NOT](RF-NOT.md) | Notas | HU-73…75 | R1b · R1c |
| [RF-PRO](RF-PRO.md) | Proyecto (construcción, OKR, Scorecard) y validación de clientes | HU-62…64, 33…36 | R1c · Aplazado |
| [RF-HBL](RF-HBL.md) | Habilidades y roadmap | HU-65…68 | R1c |
| [RF-MET](RF-MET.md) | Metas por niveles | HU-71, 72 | R1c |
| [RF-PRG](RF-PRG.md) | Progreso y revisión semanal | HU-39, 40 | R1a · R1c |
| [RF-CAL](RF-CAL.md) | Plantilla semanal y calendario | HU-76…79 | R2 |
| [RF-NUT](RF-NUT.md) | Nutrición (modo ligero) | HU-61, 37, 38 | R2 · Aplazado |
| [RF-IA](RF-IA.md) | IA, Coach, exportación y MCP | HU-41, 42, 51, 52, 80, 81 | R2 · R3 |
| [RF-EST](RF-EST.md) | Estudio (Universidad) | HU-24…29, 53…57 | Aplazado |

## Resumen

| ID | Historia | Prioridad | Release | Estado |
|---|---|---|---|---|
| HU-01 | Iniciar sesión | Must | R0 | ✅ |
| HU-02 | Instalar la PWA | Must | R0 | 🟡 (falta probar en el teléfono) |
| HU-03 | Sincronizar teléfono y PC | Must | R0 | ✅ |
| HU-04 | Registrar sin internet | Should | R3 | 🔜 |
| HU-05 | Exportar mis datos | Should | R3 | 🔜 |
| HU-06 | Pantalla Hoy con 5 KPIs | Must | R1a | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-43 | Vista Semana con mapa de calor | Must | R1a | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-44 | Detalle de un KPI | Should | R2 | 🔜 |
| HU-45 | Elegir mis KPIs | Could | R2 | 🔜 |
| HU-07 | Crear hábito con asistente | Must | R1a | ✅ (PR #4; falta probar en el teléfono) |
| HU-08 | Check-in en tres niveles | Must | R1a | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-09 | Recordatorio push | Must | R1b | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-10 | Límite de notificaciones | Must | R1b | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-11 | Posponer una tarea | Should | R2 | 🔜 |
| HU-13 | Resumen matutino | Could | R2 | 🔜 |
| HU-46 | "No lo hice" con motivo | Should | R2 | 🔜 |
| HU-47 | Objetivos con fecha | Should | R1c | 🔁 (incluida en HU-71) |
| HU-14 | Crear un área | Must | R1a | ✅ (PR #4; falta probar en el teléfono) |
| HU-17 | Elegir un tipo de seguimiento | Must | R1a | ✅ (PR #4; falta probar en el teléfono) |
| HU-15 | Tipo Personalizado | Should | R1a | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-49 | Packs de inicio | Should | R2 | 🔜 |
| HU-18 | Archivar área u objetivo | Could | R2 | 🔜 |
| HU-48 | La IA sugiere el tipo | Could | R3 | 🔜 |
| HU-19 | Rutinas de gimnasio | Must | R1a | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-20 | Registrar series | Must | R1a | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-21 | Última sesión y sugerencia | Should | R1a | 🔁 (apoyo del plan, P-18) |
| HU-50 | Comparativa al cerrar la sesión | Must | R1a | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-58 | Plan de la próxima sesión | Must | R1a | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-59 | Real vs. plan y propuesta | Must | R1a | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-60 | Temporizador de descanso | Should | R1a | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-22 | Récords y series por músculo | Should | R2 | 🔜 |
| HU-23 | Peso corporal | Could | R2 | 🔜 |
| HU-30 | Agregar libros | Must | R1b | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-31 | Sesión de lectura con resumen | Must | R1b | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-69 | Idea clave y aplicación | Must | R1b | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-70 | Mindset en menos de 1 minuto | Must | R1b | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-32 | Fecha estimada de término | Could | R2 | 🔜 |
| HU-73 | Nota enlazada | Must | R1b | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-74 | Búsqueda global | Must | R1b | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-75 | Nota → preguntas de repaso | Should | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-62 | Check-in de construcción | Must | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-63 | OKR trimestral | Must | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-64 | Scorecard semanal | Must | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-65 | Registro de aprendizaje | Must | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-66 | Grafo y conexiones | Must | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-67 | Retención por habilidad | Should | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-68 | % dentro del roadmap | Should | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-55 | Banco de preguntas propias | Should | R1c | 🟡 (lo mínimo, vía HU-75, en `dev/r1`) |
| HU-56 | Repaso por pregunta (FSRS) | Should | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-27 | Repasos en Hoy | Should | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-71 | Metas por niveles enlazadas | Must | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-72 | Avance automático | Must | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-39 | Constancia de 28 días | Must | R1a | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-40 | Revisión semanal | Must | R1c | 🟡 (construida en `dev/r1`; falta el teléfono) |
| HU-76 | Plantilla semanal por franjas | Must | R2 | 🔜 |
| HU-77 | Ajuste del día | Must | R2 | 🔜 |
| HU-78 | Sincronizar con Google Calendar | Must | R2 | 🔜 |
| HU-79 | Planeado vs. hecho | Should | R2 | 🔜 |
| HU-61 | Nutrición en modo ligero | Should | R2 | 🔜 |
| HU-80 | Exportar mi semana | Must | R2 | 🔜 |
| HU-81 | Conector MCP para Claude | Should | R2 | 🔜 |
| HU-41 | Registro por voz | Could | R3 | 🔜 |
| HU-42 | Análisis del check-in | Should | R3 | 🔜 |
| HU-51 | Alertas con causas | Should | R3 | 🔜 |
| HU-52 | Coach conversacional | Could | R3 | 🔜 |
| HU-24 | Temporizador de foco | Must | Aplazado | 🔜 |
| HU-25 | Autoevaluación sin apuntes | Must | Aplazado | 🔜 |
| HU-26 | "Qué aprendí hoy" | Must | Aplazado | 🔜 |
| HU-28 | Notas y nota necesaria | Must | Aplazado | 🔜 |
| HU-29 | Predecir mi nota | Could | Aplazado | 🔜 |
| HU-53 | Temario por materia | Must | Aplazado | 🔜 |
| HU-54 | Recuerdo libre al cerrar | Must | Aplazado | 🔜 |
| HU-57 | Preguntas desde mi material (IA) | Could | Aplazado | 🔜 |
| HU-33 | Ficha de conversación | Must | Aplazado | 🔜 |
| HU-34 | Tablero de validación | Should | Aplazado | 🔜 |
| HU-35 | Ranking de problemas | Should | Aplazado | 🔜 |
| HU-36 | Registro de decisiones | Should | Aplazado | 🔜 |
| HU-37 | Comidas plantilla | Should | Aplazado | 🔜 |
| HU-38 | Foto del plato | Could | Aplazado | 🔜 |

HU-12 (proyectos con tareas) quedó dentro de HU-47 (objetivos con hábitos y tareas).

## Lista para construir

Una historia está lista cuando: tiene criterios verificables, se sabe qué tablas o funciones toca (`datos.md`, `funciones.md`), existe el diseño o mockup de su pantalla y no depende de una pregunta abierta sin decidir. Si no, se dice qué falta antes de programar.
