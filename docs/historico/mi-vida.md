# Mi vida: visión personal de Isaac para Life OS

> **Para el agente que construye Life OS.** Este documento es el paso 1 de la "Nueva dirección propuesta" de `docs/DOCUMENTACION.md` §9. Describe cómo quiere Isaac usar la app día a día: semana típica, qué registra en cada módulo, cómo se mide y qué metas maneja.
>
> **Estado: visión aceptada el 2026-12-14 por Isaac y Pablo.** Las 10 decisiones de la sección 9 quedaron registradas en los ADR 0015–0020, en las historias HU-58…HU-81 de `docs/requisitos/` y como P-16…P-25 en `docs/preguntas-abiertas.md` (Decididas). Este documento es el **porqué**; lo que se construye manda en `docs/requisitos/`, `docs/adr/` y `docs/tareas.md`. Si chocan, ganan esos.
>
> Autor: Isaac Cano Orozco, con Claude · Fecha: 2026-12-14

---

## 0. El problema que resuelve

**Lo que hizo dejar Notion y otras apps de hábitos:** todo era **estático**. Había que entrar, marcar un checklist y nada más. La app no devolvía nada: ni métricas, ni tendencias, ni si se estaba mejorando. De Notion solo sirvió el calendario que avisaba los eventos del día.

**Lo que tiene que ser Life OS:**

1. **Al abrir, la app muestra cómo voy**, sin pedir nada primero: lo que toca hoy, avance de metas, KPIs y lo que falta registrar (pantalla Hoy, R1.10).
2. **Registrar es rápido** (P6: un check-in estándar en menos de 60 s). Si cuesta, se abandona igual que Notion.
3. **Todo se conecta**: una nota de lectura alimenta una habilidad, una habilidad empuja una meta de proyecto y un entreno ajusta el siguiente entreno.
4. **Hecho a la medida de Isaac**, no una app genérica de rutinas.
5. **Robusto pero ligero**: sin infraestructura de más (P7). Lo que ya está construido (React + Supabase + Vercel) se mantiene.

---

## 1. Prioridad de módulos

| Prioridad | Módulo | Motivo |
|---|---|---|
| 🔴 Ahora | **Gimnasio** | Uso diario, método ya probado que da resultados |
| 🔴 Ahora | **Proyectos** | Necesita saber si avanza y si va en la dirección correcta |
| 🔴 Ahora | **Habilidades / roadmap** | Aprender y no olvidar |
| 🔴 Ahora | **Lectura y mindset** | Notas útiles de libros y estado personal |
| 🔴 Transversal | **Notas** | Va en todos los módulos |
| ⏸️ Después | **Universidad** | Ahora mismo no está cursando materias en su universidad |
| ⏸️ Después | **Finanzas** | Quiere ser responsable con el dinero, pero hoy no es lo esencial |

**Fuera de alcance:** relaciones personales (familia, amigos, pareja). Isaac decidió no incluirlas.

**Sugerencia de orden de construcción** (dentro del roadmap R1/R2 existente): Fuerza (R1.6) → Lectura con notas (R1.8) → Hoy (R1.10) → Proyecto y Habilidad (adelantar de R2 si el equipo lo aprueba) → repaso FSRS → integración con Claude por MCP.

---

## 2. Semana típica y calendario

**Realidad:** los días cambian de la noche a la mañana, así que no hay horario fijo. Sí hay **franjas** estables:

| Franja | Uso habitual |
|---|---|
| Mañana | Gimnasio |
| Tarde | Proyectos / trabajo |
| Noche | Lectura, repaso de habilidades, reflexión |

**Lo que se necesita:**

- **Plantilla semanal por bloques flexibles**: una guía, no una regla.
- **Ajuste del día**: mover, saltar o agregar bloques del día sin rehacer la semana.
- **Avisos en el celular**. **Decisión de Isaac: integración con Google Calendar** ("va porque va"). La app crea o sincroniza los bloques como eventos y el calendario avisa. Los Web Push propios (ADR 0005) siguen para los recordatorios de hábitos.
- **Planeado vs. hecho**: al final del día y de la semana, cuántos bloques planeados se cumplieron.

> Nuevo frente a lo planeado: la sincronización con Google Calendar no está en ningún ADR. Requiere OAuth con el alcance de Calendar (ya existe login con Google en Supabase Auth) y una Edge Function que escriba los eventos. Necesita un ADR.

---

## 3. Gimnasio (tipo `FUERZA`)

### 3.1 El método de Isaac (debe respetarse)

Isaac **predice** su siguiente sesión. No registra "a lo bestia":

1. Hoy hace press de banca **45 kg × 10**.
2. En ese momento anota para la próxima sesión de pecho: **47,5 kg × 5** (o la combinación que crea que puede hacer).
3. En la próxima sesión ve si le sale y registra el **real**: "+2 reps sobre lo planeado" o "−2".
4. Con eso ajusta la siguiente predicción.

Es **sobrecarga progresiva autorregulada** (doble progresión: subir reps hasta un tope y luego subir peso). Le ha funcionado para ganar masa muscular.

### 3.2 Qué se registra

- **Rutinas**: 5 rutinas distintas, cada una con sus ejercicios en orden (HU-19).
- **Por serie**: peso, repeticiones, **descanso entre series** (con temporizador) y, opcional, RIR (HU-20 ya lo tiene).
- **Plan de la próxima sesión por ejercicio**: peso y reps objetivo, escritos por Isaac.
- **Real vs. plan**: diferencia en reps y en peso.
- **Nota rápida** de la sesión (durante el entreno, una línea).

### 3.3 Ejemplo de registro

```
Rutina: Pecho y tríceps · 2026-12-14 · energía 4/5
Press de banca
  Plan:  47,5 × 5
  Real:  47,5 × 7 · 47,5 × 6 · 47,5 × 5     descanso 2:30
  Δ vs plan: +2 reps en la serie 1  →  próxima: 47,5 × 8 (propuesta, Isaac confirma)
Nota: me sentí fuerte, el hombro bien.
```

### 3.4 Qué muestra

- Al abrir un ejercicio: **"Anterior"** + **"Plan de hoy"** (el que escribió Isaac) + propuesta de la app.
- Al cerrar: resumen por ejercicio (HU-50) **más** porcentaje de series que cumplieron o superaron el plan.
- Progresión por ejercicio (1RM estimado, volumen), récords y frecuencia semanal.

### 3.5 Indicadores

| Tipo | Indicador |
|---|---|
| Avance (lead) | Sesiones por semana vs. meta; % de series que cumplen o superan el plan |
| Resultado (lag) | 1RM estimado de 3 ejercicios clave; volumen semanal; peso corporal (promedio semanal) |

### 3.6 Alimentación: ligera, sin contar calorías

Isaac **no quiere** un registro rígido tipo FatSecret: come lo que hay en casa (desayuno, almuerzo y cena) y ajusta porciones o cardio según la tendencia del peso.

- **Peso corporal** varias veces por semana → la app muestra el **promedio semanal** y su tendencia.
- **Por comida**, opcional y en un toque: porción *menos / normal / más*, con nota libre.
- **Minutos de cardio** (tipo `CARDIO`).
- **Objetivo de la fase**: volumen, definición o mantenimiento.
- **Regla**: si la tendencia de 2–3 semanas no va en la dirección del objetivo, la app sugiere ajustar porción o cardio. Isaac decide.

> Diferencia con `NUTRICION` (R2): ese tipo gira en torno a kcal y proteína. Para Isaac hace falta un modo **ligero** basado en peso y porciones. Lenguaje neutro, sin dietas (regla de IA 7).

---

## 4. Proyectos (tipo `PROYECTO`)

### 4.1 Contexto

Los proyectos de Isaac son de **construcción y negocio**: apps (WEVEH, SuperERP, esta misma app), agentes de IA y ventas. El tipo `PROYECTO` planeado está centrado en validación de clientes (Mom Test). Eso sirve como **una parte**, pero hace falta medir también **avance de construcción y dirección**.

### 4.2 Cómo lo hacen las empresas (investigación)

1. **OKRs** (Intel → Google, John Doerr, *Measure What Matters*): cada objetivo cualitativo se mide con 2–4 resultados clave numéricos, por trimestre.
2. **Indicadores de avance vs. de resultado** (*4 Disciplines of Execution*, FranklinCovey): el de resultado dice si lograste la meta; el de avance, si es probable que la logres, y depende de tus propias acciones. Sus 4 disciplinas son: enfocarse en lo extremadamente importante, actuar sobre los indicadores de avance, llevar un marcador visible y tener una cadencia de rendición de cuentas.
3. **Scorecard semanal de EOS**: 5–15 métricas de actividad por semana, vistas en tendencia de 13 semanas. Lo que está en rojo pasa a una lista de problemas. Si una métrica lleva muchas semanas en verde, se sube la meta.

**Cómo saber si se está creciendo:** si los indicadores de avance están en verde y el resultado no se mueve, falla la **estrategia**. Si los de avance están en rojo, falla la **disciplina**.

### 4.3 Qué se registra

**Check-in diario por proyecto** (≤ 2 min):

| Campo | Ejemplo |
|---|---|
| Qué avancé hoy | "Terminé la migración de perfil con RLS" |
| Qué aprendí | "Cómo probar RLS con dos usuarios" |
| Bloqueos | "Falta crear el proyecto Supabase en la nube" |
| Siguiente paso concreto | "Desplegar en Vercel" |
| Horas de trabajo profundo | 2,5 |
| ¿Me acerca a la meta? | Sí / Parcial / No + una línea de por qué |

**Por proyecto, una vez por trimestre:** OKR = objetivo + 2–4 resultados clave + 3–5 indicadores de avance semanales.

### 4.4 Ritmo

| Ritmo | Qué pasa |
|---|---|
| Diario | Check-in de arriba |
| **Semanal** (≈15 min, domingo) | **Revisión semanal**: Scorecard (indicadores de avance en verde/rojo, tendencia de 13 semanas), lista de problemas y prioridades de la semana |
| Trimestral | Cierre del OKR (porcentaje logrado) y nuevo OKR |

### 4.5 Ejemplo de OKR

```
Proyecto: Life OS · T1 2027
Objetivo: Tener Life OS como mi herramienta diaria real
  RC1: Uso la app 25 de los últimos 30 días
  RC2: Gimnasio, Lectura, Proyectos y Hoy funcionando en producción
  RC3: Check-in estándar en < 60 s en el celular
Indicadores de avance (semanales):
  - Horas de trabajo profundo ≥ 8
  - Historias cerradas ≥ 2
  - Días con check-in ≥ 6
```

---

## 5. Habilidades y roadmap (tipo `HABILIDAD`)

### 5.1 Qué se registra

- Qué aprendí hoy, fuente (curso, doc, proyecto), si es **nuevo o repaso** y **si me está funcionando**.
- Minutos deliberados y dificultad 1–5 (ya planeado).
- Nivel percibido por habilidad (1–5).
- Una nota estructurada (sección 8).

### 5.2 Grafo de conocimientos (nuevo)

- Cada **habilidad** es un nodo y **Isaac crea las conexiones**. Ejemplo: Python → NumPy → PyTorch → Machine Learning. No es otro Platzi: no trae rutas prediseñadas, es el mapa propio.
- El color del nodo depende de la **retención** (ver 5.3): verde si la domina, ámbar si se está olvidando, rojo si la olvidó.
- **¿Voy enfocado?**: cada registro se marca como dentro del roadmap o como desvío. Se muestra el porcentaje semanal de tiempo dentro del roadmap.
- Implementación sugerida: React Flow o Cytoscape.js. Tabla `habilidad_relacion (origen, destino)` con RLS.

### 5.3 Aprender y no olvidar (investigación)

La evidencia más sólida apoya seis estrategias: práctica espaciada, intercalado, **práctica de recuperación**, elaboración, ejemplos concretos y codificación dual (Weinstein, Madan y Sumeracki, 2018). Las dos más potentes:

- **Práctica de recuperación**: intentar recordar sin mirar, en lugar de releer.
- **Práctica espaciada**: repasar en intervalos crecientes.

Combinadas forman el **re-aprendizaje sucesivo** (Dunlosky y Rawson). Matiz: ninguna estrategia garantiza más aprendizaje en todos los casos.

**En la app** (ya planeado con `ts-fsrs` y ADR 0014):

- Cada nota de habilidad o lectura genera **1–3 preguntas de repaso**. Las escribe Isaac o las propone la IA y él las confirma (P4).
- Bloque **"Repasos de hoy"** en la pantalla Hoy (5–10 preguntas). Calificación: olvidé / difícil / bien / fácil → FSRS programa el siguiente repaso.
- Campo opcional **"Explícalo simple"** (técnica Feynman) en notas importantes.

### 5.4 Indicadores

| Tipo | Indicador |
|---|---|
| Avance | Minutos deliberados por semana; repasos hechos al día; % del tiempo dentro del roadmap |
| Resultado | **% de aciertos en repasos por habilidad (retención)**; nivel percibido |

Con esto hay tres medidas distintas: cuánto estudia (avance), cuánto retiene (resultado) y cómo se conecta (grafo).

---

## 6. Lectura y mindset (tipos `LECTURA` y `BIENESTAR`)

### 6.1 Lectura: qué se registra

| Campo | Ejemplo |
|---|---|
| Libro y páginas / capítulo de hoy | *Hábitos atómicos*, cap. 3 |
| Idea clave (1–2 frases, sin mirar) | "Los hábitos se forman por repetición, no por tiempo" |
| ¿Cómo lo aplico a mi vida? | "Registrar el gimnasio justo al terminar cada serie" |
| Citas que marcaron | (opcional) |
| Conexión | Enlace opcional a una habilidad o proyecto |

Cada idea clave puede volverse pregunta de repaso (5.3).

### 6.2 Mindset (≤ 1 minuto)

- Cómo me siento (1–5) + una palabra.
- Energía y enfoque (1–5).
- Qué funcionó hoy / qué no.
- Una lección del día.

Lenguaje neutro, sin diagnósticos (regla de IA 7). La app puede mostrar relaciones con otras áreas (por ejemplo, energía vs. rendimiento en el gimnasio) **solo si los datos lo muestran**.

---

## 7. Metas por niveles (en cada módulo)

**Diaria → semanal → mensual → trimestral → semestral.**

- Cada meta pertenece a un módulo (área) y **puede enlazarse a la meta del nivel superior**: la semanal sirve a la mensual, que sirve a la trimestral.
- Todas son **medibles** y alcanzables en su plazo ("entrenar 4 veces esta semana", no "ser constante").
- **El avance se calcula solo** a partir de los check-ins: no hay checklist manual. Esto es justo lo que diferencia la app de Notion.
- Las metas no son fijas: Isaac las crea, edita y reorganiza desde la app.

| Módulo | Diaria | Semanal | Mensual | Trimestral (OKR) | Semestral |
|---|---|---|---|---|---|
| Gimnasio | Cumplir el plan de la rutina del día | 4–5 sesiones | +X kg en press de banca | 1RM objetivo en 3 básicos | Composición corporal objetivo |
| Proyectos | Check-in + siguiente paso | Indicadores de avance en verde | Hito del proyecto | OKR del proyecto | Proyecto lanzado o validado |
| Habilidades | Repasos de hoy al día | N minutos deliberados | Habilidad nueva conectada al grafo | Nivel 3 en una habilidad clave | Roadmap de ML avanzado |
| Lectura | N páginas + idea clave | Días leídos ≥ 5/7 | 1 libro terminado | 3 libros | 6 libros + notas repasadas |
| Mindset | Registro del estado | Revisión semanal hecha | — | — | — |

> Encaje con el modelo actual: **Área → Objetivo → Hábito → Check-in** (ADR 0011). Las metas por niveles son **objetivos con horizonte** y con un `objetivo_padre` opcional. Hay que decidir si se extiende la tabla `objetivo` o se crea otra (ver §9).

---

## 8. Notas (transversal)

- **Un solo componente de notas** para todos los módulos: título, idea, descripción, resumen y etiquetas.
- Se enlazan a un check-in, un hábito, un objetivo, una habilidad, un libro o un proyecto.
- **Búsqueda global** sobre todas las notas.
- Rápidas de escribir en el celular y en el PC. Sin parametrizar de más: es "una hoja estructurada", no un formulario.
- Una nota puede generar preguntas de repaso (5.3).

---

## 9. Diferencias con lo ya planeado y cómo se decidieron (2026-12-14)

| # | Tema | Antes en `docs/` | Lo que pide esta visión | Decidido → dónde quedó |
|---|---|---|---|---|
| 1 | Enfoque del producto | Dos usuarios, gate de 66 días, posible venta | Herramienta personal | ADR 0015 · P-16 |
| 2 | Calendario | Solo Web Push (ADR 0005) | **Google Calendar** sincronizado | ADR 0016 · RF-CAL (HU-76..79) · función `calendario` · P-17 |
| 3 | Fuerza | Sugerencia de carga según RIR (HU-21) | **Plan escrito por Isaac** por ejercicio + real vs. plan; la sugerencia automática queda como apoyo | RF-FUE (HU-58, 59, 60) · P-18 |
| 4 | Nutrición | Kcal y proteína | **Modo ligero**: peso promedio semanal, porciones, cardio | Variante `LIGERO` del tipo Nutrición · RF-NUT (HU-61) · P-19 |
| 5 | Proyecto | Pipeline Mom Test | + **OKR trimestral, check-in de construcción, Scorecard semanal** | RF-PRO (HU-62..64), adelantado a R1c; Mom Test opcional · P-20 |
| 6 | Habilidad | Minutos y dificultad | + **grafo de conocimientos**, retención por FSRS, % dentro del roadmap | ADR 0020 · RF-HBL (HU-65..68) · P-21 |
| 7 | Metas | Objetivo con fecha | **5 horizontes enlazados** con avance automático | ADR 0017 (se extiende `objetivo`) · RF-MET (HU-71, 72) · P-22 |
| 8 | Notas | Solo reflexión del check-in | **Notas transversales** con búsqueda | ADR 0018 · RF-NOT (HU-73..75) · P-23 |
| 9 | IA | OpenRouter `:free` en lote nocturno | Igual **+ Claude por MCP** para análisis profundo (§10) | ADR 0019 · RF-IA (HU-80, 81) · P-24 |
| 10 | Universidad y Finanzas | R1 / R2 | Aplazados | ADR 0015 · sección "Aplazado" de `tareas.md` · P-25 |

**Se mantiene sin cambios:** constancia como % de 28 días **sin rachas** (ADR 0010), los números los calcula el código (P3), la IA propone y la persona decide (P4), RLS en todas las tablas (P5) y simple antes que completo (P7).

---

## 10. Agente de IA: dos capas

La app **funciona completa sin IA**. Primero van registro, tablero y metas; la IA es una capa encima.

### Capa 1: agente básico dentro de la app (OpenRouter `:free`, ya planeado)

- Ayuda a escribir notas y check-ins (intérprete).
- Propone preguntas de repaso desde el material de Isaac (ADR 0014).
- Propone el plan del siguiente entreno (Isaac confirma).
- Resúmenes cortos diarios y semanales (analista + revisor, ADR 0012).

### Capa 2: Claude para análisis profundo, conectado por MCP

Isaac entra a Claude y Claude **ya tiene acceso a sus datos** de Life OS para dar retroalimentación y retrospectivas, sin pagar API: usa su plan de Claude.

**Opción recomendada: servidor MCP propio, de solo lectura**

- Una Edge Function de Supabase (o un servicio mínimo) que expone un servidor MCP remoto por HTTP, con 4–6 herramientas que devuelven **resúmenes ya calculados** (coherente con P3):
  - `obtener_resumen_semanal(semana)`
  - `obtener_gimnasio(desde, hasta)`
  - `obtener_proyectos(desde, hasta)` (check-ins, OKR, scorecard)
  - `obtener_habilidades()` (grafo + retención)
  - `obtener_notas(modulo, desde, hasta)`
  - `obtener_metas(horizonte)`
- **Solo lectura**: Claude no puede escribir ni borrar.
- Autenticación por usuario (OAuth o token personal), con RLS respetado. Nunca la `service_role` expuesta.
- Se agrega en Claude como **conector personalizado**.

**Opción no recomendada para datos reales:** el servidor MCP oficial de Supabase. Supabase advierte que no debe conectarse a datos de producción y que está pensado para desarrollo y pruebas. Además da acceso a toda la base de datos.

**Alternativa sin servidor:** botón **"Exportar mi semana"** (Markdown o JSON) para pegarlo en Claude. Sirve como primer paso antes del MCP.

---

## 11. Criterios de éxito personales

- Uso la app **≥ 25 de 30 días**.
- Un check-in estándar me toma **< 60 s** en el celular.
- Cada domingo hago la **revisión semanal** en ≤ 15 min y salgo con prioridades claras.
- Puedo responder con datos: **¿estoy más fuerte?, ¿mis proyectos avanzan?, ¿retengo lo que aprendo?**

---

## Referencias

- Doerr, J. (2018). *Measure What Matters*. Portfolio. https://www.whatmatters.com
- McChesney, C., Covey, S. y Huling, J. *The 4 Disciplines of Execution*. FranklinCovey: https://www.franklincovey.com/the-4-disciplines/discipline-2-act/
- EOS Worldwide, Scorecard: https://www.eosworldwide.com/scorecard · Ninety, *Effective EOS Scorecard*: https://www.ninety.io/eos/blog/effective-eos-scorecard
- Weinstein, Y., Madan, C. y Sumeracki, M. (2018). *Teaching the science of learning*. Cognitive Research. https://cognitiveresearchjournal.springeropen.com/articles/10.1186/s41235-017-0087-y
- Carpenter, S. K., Pan, S. C. y Butler, A. C. (2022). *The science of effective learning with spacing and retrieval practice*. Nature Reviews Psychology. https://www.nature.com/articles/s44159-022-00089-1
- Rawson, K. y Dunlosky, J. *Successive relearning*. Current Directions in Psychological Science. https://journals.sagepub.com/doi/full/10.1177/09637214221100484
- Anki, algoritmos SM-2 y FSRS: https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm · FSRS: https://github.com/open-spaced-repetition
- Supabase MCP Server (advertencias de seguridad): https://supabase.com/docs/guides/ai-tools/mcp
- Model Context Protocol: https://modelcontextprotocol.io/introduction
- React Flow: https://reactflow.dev · Cytoscape.js: https://js.cytoscape.org
