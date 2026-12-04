# Producto: visión, usuarios y alcance

Revisado el 2026-12-04.

## Problema

La información personal está repartida entre Notion, calendario, notas y hojas de cálculo. No hay un lugar que diga qué toca hoy, que recuerde hacerlo en el momento justo y que muestre con métricas claras si se está progresando en gimnasio, estudio, lectura, alimentación y proyectos.

## Visión

Una app que se usa en menos de 10 segundos por registro y responde cada domingo: "¿estoy mejorando o no, y qué ajusto?".

## Usuarios

| Usuario | Descripción | Etapa |
|---|---|---|
| Isaac (principal) | Estudiante de Ingeniería de Sistemas; entrena, lee, estudia ML, valida productos con talleres | v1 |
| Pablo | Mismo perfil técnico; sus datos separados | v1 |
| Usuario externo | Estudiante o fundador | Solo si se decide comercializar (gate de 66 días) |

## Estructura del producto

```
Área (Salud, Universidad, Negocio)            nunca termina
 └── Objetivo ("Banca 80 kg en marzo")         resultado medible con fecha
      ├── Hábito ("Si salgo de clase, voy al gym")   tiene un tipo de seguimiento
      │    └── Check-in                        datos + estado + reflexión
      └── Proyecto / tareas                    statement of purpose, parcial
```

## Pantallas principales

| Pantalla | Qué responde | Historias |
|---|---|---|
| Hoy (Día / Semana) | ¿Cómo voy hoy y esta semana? ¿Qué me toca ahora? | E2 |
| Nuevo hábito | ¿Cómo mido esto que quiero mejorar? | E3, E4 |
| Check-in | ¿Qué hice, cómo me sentí, qué aprendí? | E3, tipos |
| Resumen de sesión | ¿Gané, perdí o mantuve? ¿Por qué? | E5, E11 |
| Área (Estudio, Gimnasio…) | ¿Cómo va esta parte de mi vida? | E5–E9 |
| Progreso y revisión semanal | ¿Qué funcionó y qué ajusto? | E10 |
| Coach | ¿Qué está fallando y qué hago? | E11 |

## Principios de diseño respaldados por evidencia

| Principio | Evidencia | Decisión |
|---|---|---|
| Registrar el progreso ayuda a lograr metas, más si es frecuente y queda registrado | Harkin et al. (2016), metaanálisis, *Psychological Bulletin* | El registro es el centro; tiene que ser rápido |
| Registro + meta + retroalimentación supera al registro solo | Michie et al. (2009), *Health Psychology* | Cada métrica tiene meta y tendencia |
| Los planes "si-entonces" aumentan el logro (d = .65) | Gollwitzer y Sheeran (2006) | Los hábitos se definen así |
| Un hábito tarda en promedio 66 días (18–254) y fallar un día casi no lo afecta | Lally et al. (2010), UCL | Constancia de 28 días sin rachas; gate de 66 días |
| La práctica de recuperación y el espaciado son de las técnicas de estudio más eficaces | Dunlosky et al. (2013); Carpenter, Pan y Butler (2022) | Autoevaluación sin apuntes, recuerdo libre, FSRS |
| El exceso de notificaciones lleva a desactivarlas | Localytics (2017): 37 % las desactiva con 2–5 por semana | Límite diario y horas de silencio |
| Validar con hechos, no opiniones | Fitzpatrick, *The Mom Test* | Ficha de conversación y embudo de compromisos |

## Alcance

Ver `CLAUDE.md` §2 y `requisitos/README.md`. Lo que no está ahí no se construye sin pedirlo.

## Mercado (para el gate de 66 días)

Hay muchas apps "todo en uno" (TRAKL, Inallapp, SelfOS, HabitGenius, Habitify) y la retención del sector es baja. Diferenciadores posibles: medir el **aprendizaje real** en estudio, **registro por voz en español** con IA y un motor de tipos especializados. Se decide con datos de uso propios, no antes.
