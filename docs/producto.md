# Producto: visión, usuarios y alcance

Revisado el 2026-12-15. Enfoque: **herramienta personal** (ADR 0015). Detalle de cómo se usa: [`mi-vida.md`](mi-vida.md).

## Problema

La información personal está repartida entre Notion, calendario, notas y hojas de cálculo. Notion se abandonó porque era **estático**: se marcaba un checklist y no devolvía nada (ni métricas, ni tendencias, ni si se estaba mejorando). No hay un lugar que diga qué toca hoy, que recuerde hacerlo en el momento justo y que muestre con métricas claras si se está progresando en gimnasio, proyectos, habilidades, lectura y estado personal.

## Visión

Una herramienta hecha a la medida de Isaac y Pablo que, **al abrirla, muestra cómo van** sin pedir nada; se registra en segundos y responde cada domingo: "¿estoy mejorando o no, y qué ajusto?". Todo se conecta: una nota de lectura alimenta una habilidad, una habilidad empuja una meta de proyecto y un entreno ajusta el siguiente.

Preguntas que debe poder responder con datos: **¿estoy más fuerte?, ¿mis proyectos avanzan?, ¿retengo lo que aprendo?**

## Usuarios

| Usuario | Descripción | Etapa |
|---|---|---|
| Isaac (principal) | Ingeniería de Sistemas; entrena con un método de plan escrito, construye apps y agentes de IA, lee sobre mindset | v1 |
| Pablo | Mismo perfil técnico; sus datos separados | v1 |

No hay usuarios externos: Life OS no se comercializa (ADR 0015). Relaciones personales quedan fuera de alcance.

## Estructura del producto

```
Área (Gimnasio, Proyectos, Habilidades, Lectura y mindset)   nunca termina
 └── Objetivo / meta por nivel                 diaria → semanal → mensual → trimestral → semestral (ADR 0017)
      ├── Hábito ("Si llego al gym, abro la rutina")   tiene un tipo de seguimiento
      │    └── Check-in                        datos + estado + reflexión
      └── Notas                                enlazadas a cualquier elemento (ADR 0018)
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
| Metas | ¿Lo de hoy sirve a lo del semestre? | RF-MET |
| Habilidades (grafo) | ¿Qué sé, qué estoy olvidando y voy enfocado? | RF-HBL |
| Notas | ¿Dónde anoté eso? | RF-NOT |
| Semana (plantilla) | ¿Qué bloques tengo y cuántos cumplí? | RF-CAL |
| Coach / Claude por MCP | ¿Qué está fallando y qué hago? | RF-IA |

## Principios de diseño respaldados por evidencia

| Principio | Evidencia | Decisión |
|---|---|---|
| Registrar el progreso ayuda a lograr metas, más si es frecuente y queda registrado | Harkin et al. (2016), metaanálisis, *Psychological Bulletin* | El registro es el centro; tiene que ser rápido |
| Registro + meta + retroalimentación supera al registro solo | Michie et al. (2009), *Health Psychology* | Cada métrica tiene meta y tendencia |
| Los planes "si-entonces" aumentan el logro (d = .65) | Gollwitzer y Sheeran (2006) | Los hábitos se definen así |
| Un hábito tarda en promedio 66 días (18–254) y fallar un día casi no lo afecta | Lally et al. (2010), UCL | Constancia de 28 días sin rachas; revisión de uso a los 66 días |
| La práctica de recuperación y el espaciado son de las técnicas de estudio más eficaces | Dunlosky et al. (2013); Carpenter, Pan y Butler (2022) | Autoevaluación sin apuntes, recuerdo libre, FSRS |
| El exceso de notificaciones lleva a desactivarlas | Localytics (2017): 37 % las desactiva con 2–5 por semana | Límite diario y horas de silencio |
| Objetivos con 2–4 resultados clave numéricos por trimestre | Doerr, *Measure What Matters* (OKR) | OKR por proyecto (HU-63) |
| Los indicadores de avance dependen de tus acciones y predicen el resultado | McChesney, Covey y Huling, *The 4 Disciplines of Execution* | Scorecard semanal (HU-64) |
| Sobrecarga progresiva con doble progresión | Práctica de entrenamiento de fuerza | Plan escrito por el usuario y real vs. plan (HU-58, 59) |
| Validar con hechos, no opiniones | Fitzpatrick, *The Mom Test* | Ficha de conversación (aplazada, opcional en Proyecto) |

## Alcance

Ver `CLAUDE.md` §2 y `requisitos/README.md`. Lo que no está ahí no se construye sin pedirlo.

## Criterios de éxito personales

- Usar la app **≥ 25 de 30 días**.
- Un check-in estándar toma **< 60 s** en el celular.
- La revisión semanal del domingo toma **≤ 15 min** y deja prioridades claras.

La comercialización salió del plan (ADR 0015). Si en la revisión de uso de 66 días aparece interés real de terceros, se reabre con un ADR nuevo.
