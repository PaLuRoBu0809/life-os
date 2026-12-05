# Requisitos funcionales (historias de usuario)

Formato: historia ("Como…, quiero…, para…") y criterios de aceptación en **Dado / Cuando / Entonces**. Cada PR enlaza los IDs que cubre y **cada criterio se cubre con al menos una prueba**. Prioridad MoSCoW: Must, Should, Could.

"Usuario" = Isaac o Pablo, cada uno con sus propios datos.

**Estados:** ✅ hecho · 🟡 parcial · ⬜ por construir · 🔜 release futuro · 🔁 cambia por una decisión nueva

Revisado el 2026-12-04. Los IDs HU-01…HU-52 son los de la especificación v2; HU-53…HU-57 vienen del diseño de estudio (ADR 0014).

| Archivo | Épica | Historias | Release |
|---|---|---|---|
| [RF-CTA](RF-CTA.md) | Cuenta, instalación y datos | HU-01…05 | R0 · R3 |
| [RF-HOY](RF-HOY.md) | Pantalla Hoy | HU-06, 43, 44, 45 | R1 · R2 |
| [RF-HAB](RF-HAB.md) | Hábitos, check-in y recordatorios | HU-07…11, 13, 46, 47 | R1 · R2 |
| [RF-TIP](RF-TIP.md) | Tipos de seguimiento | HU-14, 15, 17, 18, 48, 49 | R1 · R2 · R3 |
| [RF-FUE](RF-FUE.md) | Fuerza / gimnasio | HU-19…23, 50 | R1 · R2 |
| [RF-EST](RF-EST.md) | Estudio | HU-24…29, 53…57 | R1 · R2 · R3 |
| [RF-LEC](RF-LEC.md) | Lectura | HU-30…32 | R1 · R2 |
| [RF-PRO](RF-PRO.md) | Proyecto y validación de clientes | HU-33…36 | R2 |
| [RF-NUT](RF-NUT.md) | Nutrición | HU-37, 38 | R2 · R3 |
| [RF-PRG](RF-PRG.md) | Progreso y revisión semanal | HU-39, 40 | R1 · R2 |
| [RF-IA](RF-IA.md) | IA y Coach | HU-41, 42, 51, 52 | R3 |

## Resumen

| ID | Historia | Prioridad | Release | Estado |
|---|---|---|---|---|
| HU-01 | Iniciar sesión | Must | R0 | ⬜ |
| HU-02 | Instalar la PWA | Must | R0 | ⬜ |
| HU-03 | Sincronizar teléfono y PC | Must | R0 | ⬜ |
| HU-04 | Registrar sin internet | Should | R3 | 🔜 |
| HU-05 | Exportar mis datos | Should | R3 | 🔜 |
| HU-06 | Pantalla Hoy con 5 KPIs | Must | R1 | ⬜ |
| HU-43 | Vista Semana con mapa de calor | Must | R1 | ⬜ |
| HU-44 | Detalle de un KPI | Should | R2 | 🔜 |
| HU-45 | Elegir mis KPIs | Could | R2 | 🔜 |
| HU-07 | Crear hábito con asistente | Must | R1 | ⬜ |
| HU-08 | Check-in en tres niveles | Must | R1 | ⬜ |
| HU-09 | Recordatorio push | Must | R1 | ⬜ |
| HU-10 | Límite de notificaciones | Must | R1 | ⬜ |
| HU-11 | Posponer una tarea | Should | R2 | 🔜 |
| HU-13 | Resumen matutino | Could | R2 | 🔜 |
| HU-46 | "No lo hice" con motivo | Should | R2 | 🔜 |
| HU-47 | Objetivos con fecha | Should | R2 | 🔜 |
| HU-14 | Crear un área | Must | R1 | ⬜ |
| HU-17 | Elegir un tipo de seguimiento | Must | R1 | ⬜ |
| HU-15 | Tipo Personalizado | Should | R1 | ⬜ |
| HU-49 | Packs de inicio | Should | R2 | 🔜 |
| HU-18 | Archivar área u objetivo | Could | R2 | 🔜 |
| HU-48 | La IA sugiere el tipo | Could | R3 | 🔜 |
| HU-19 | Rutinas de gimnasio | Must | R1 | ⬜ |
| HU-20 | Registrar series | Must | R1 | ⬜ |
| HU-21 | Última sesión y sugerencia | Should | R1 | ⬜ |
| HU-50 | Comparativa al cerrar la sesión | Must | R1 | ⬜ |
| HU-22 | Récords y series por músculo | Should | R2 | 🔜 |
| HU-23 | Peso corporal | Could | R2 | 🔜 |
| HU-24 | Temporizador de foco | Must | R1 | ⬜ |
| HU-25 | Autoevaluación sin apuntes | Must | R1b | 🔁 |
| HU-26 | "Qué aprendí hoy" | Must | R1 | ⬜ |
| HU-28 | Notas y nota necesaria | Must | R1 | ⬜ |
| HU-53 | Temario por materia | Must | R1 | ⬜ |
| HU-54 | Recuerdo libre al cerrar | Must | R1 | ⬜ |
| HU-55 | Banco de preguntas propias | Should | R2 | 🔜 |
| HU-56 | Repaso por pregunta (FSRS) | Should | R2 | 🔜 |
| HU-27 | Repasos en Hoy | Should | R2 | 🔜 |
| HU-29 | Predecir mi nota | Could | R2 | 🔜 |
| HU-57 | Preguntas desde mi material (IA) | Could | R3 | 🔜 |
| HU-30 | Agregar libros | Must | R1 | ⬜ |
| HU-31 | Sesión de lectura con resumen | Must | R1 | ⬜ |
| HU-32 | Fecha estimada de término | Could | R2 | 🔜 |
| HU-33 | Ficha de conversación | Must | R2 | 🔜 |
| HU-34 | Tablero de validación | Should | R2 | 🔜 |
| HU-35 | Ranking de problemas | Should | R2 | 🔜 |
| HU-36 | Registro de decisiones | Should | R2 | 🔜 |
| HU-37 | Comidas plantilla | Should | R2 | 🔜 |
| HU-38 | Foto del plato | Could | R3 | 🔜 |
| HU-39 | Constancia de 28 días | Must | R1 | ⬜ |
| HU-40 | Revisión semanal | Must | R2 | 🔜 |
| HU-41 | Registro por voz | Could | R3 | 🔜 |
| HU-42 | Análisis del check-in | Should | R3 | 🔜 |
| HU-51 | Alertas con causas | Should | R3 | 🔜 |
| HU-52 | Coach conversacional | Could | R3 | 🔜 |

HU-12 (proyectos con tareas) quedó dentro de HU-47 (objetivos con hábitos y tareas).

**MVP (R1a, propuesta del 2026-12-04):** HU-01..03, 07, 08, 14, 15, 17, 19, 20, 21, 50, 39, 06 y 43 (versiones R1a en `RF-HOY.md`). Estudio (HU-53, 24, 54, 25, 26, 28), Lectura (HU-30, 31) y push (HU-09, 10) pasan a R1b. Ver `tareas.md` y P-08 a P-15.

## Lista para construir

Una historia está lista cuando: tiene criterios verificables, se sabe qué tablas o funciones toca (`datos.md`, `funciones.md`), existe el diseño o mockup de su pantalla y no depende de una pregunta abierta sin decidir. Si no, se dice qué falta antes de programar.
