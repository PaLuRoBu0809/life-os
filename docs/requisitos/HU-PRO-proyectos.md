# Life OS · Historias de usuario · Proyectos

17 dic 2026 · Isaac Cano y Pablo Rodríguez

## Cómo leer este documento

Estas 22 historias describen el módulo de Proyectos: cómo se crean, cómo se miden y cómo se conectan con tu día. Siguen el mismo formato que las de Gimnasio (Dado / Cuando / Entonces) y están listas para pasar a `docs/requisitos/RF-PRO.md`.

**Qué se mide en un proyecto:**

- **Esfuerzo** (indicador de avance): horas de trabajo profundo y bloques cumplidos frente a planeados.
- **Avance** (indicador de avance): tareas, subtareas e hitos cerrados.
- **Impacto** (indicador de resultado): el % de cada resultado clave del OKR.
- **Enfoque**: la respuesta “¿me acercó a la meta?” al cerrar cada bloque.
- **Fricción**: bloqueos abiertos y cuántos días llevan.

Si hay esfuerzo y el impacto no se mueve, falla la estrategia; si no hay esfuerzo, falla la disciplina.

**Modelo:** Proyecto → OKR trimestral (objetivo + resultados clave) → Hitos → Tareas → Subtareas → Bloques en el calendario.

**Reglas que cumplen todas las historias:**

1. **Máximo 3 proyectos activos a la vez.** Los pausados no cuentan.
2. **OKR obligatorio.** Ningún proyecto se guarda sin objetivo y al menos un resultado clave medible con fecha.
3. **Los números los calcula el código** (horas, %, tendencias); la IA solo propone y redacta.
4. **La app sugiere, tú decides.** Prioridades, fechas y cierres siempre se confirman.
5. **Registrar es rápido.** Cerrar un bloque toma un toque; lo demás es opcional.
6. **Sin datos fijos del usuario.** Proyectos, OKR y tareas se crean en la app.

Las historias con **(Debe)** van en la primera versión; las de **(Debería)** pueden esperar.

## Épica 1 · Crear y gestionar proyectos

Un proyecto tiene nombre, tipo (Negocio o Personal), estado y su OKR; nunca hay más de 3 activos.

### HU-PRO-01 · Crear un proyecto (Debe)

*Como Isaac, quiero crear un proyecto con nombre, tipo y descripción corta, para empezar a medirlo desde el primer día.*

1. **Dado** la pestaña Proyectos, **cuando** toco “+ Nuevo proyecto”, **entonces** escribo el nombre, una línea de para qué es, elijo tipo Negocio o Personal y un color.
2. **Dado** el formulario, **cuando** lo lleno, **entonces** escribo mi meta semanal de horas profundas para ese proyecto; es obligatoria y no tiene valor por defecto.
3. **Dado** el formulario, **cuando** intento guardar sin OKR, **entonces** la app me lleva al paso del OKR (HU-PRO-05) y no guarda el proyecto hasta completarlo.
4. **Dado** un proyecto guardado, **cuando** vuelvo a la lista, **entonces** aparece como Activo con su % de OKR en 0.

### HU-PRO-02 · Límite de 3 proyectos activos (Debe)

*Como Isaac, quiero que la app no me deje tener más de 3 proyectos activos, para no dispersar mi foco.*

1. **Dado** 3 proyectos activos, **cuando** toco “+ Nuevo proyecto”, **entonces** la app me avisa del límite y me ofrece pausar o cerrar uno de los 3.
2. **Dado** que pauso uno, **cuando** confirmo, **entonces** puedo crear el nuevo y el pausado deja de contar en el límite.
3. **Dado** la lista, **cuando** la veo, **entonces** arriba dice “2 de 3 activos” (o el número que corresponda).

### HU-PRO-03 · Pausar, reactivar y cerrar (Debe)

*Como Isaac, quiero pausar o cerrar un proyecto sin perder su historial, para cambiar de prioridades con orden.*

1. **Dado** un proyecto activo, **cuando** lo pauso, **entonces** sus tareas salen de las sugerencias del día y su OKR queda congelado.
2. **Dado** un proyecto pausado, **cuando** lo reactivo con 3 activos, **entonces** la app me pide pausar otro primero.
3. **Dado** un proyecto, **cuando** lo cierro, **entonces** elijo “Logrado” o “Abandonado”, escribo una línea de aprendizaje opcional y queda en Archivados con todo su historial.

### HU-PRO-04 · Cambiar el tipo de proyecto (Debería)

*Como Isaac, quiero cambiar un proyecto de Personal a Negocio o al revés, porque un proyecto personal puede volverse negocio.*

1. **Dado** un proyecto, **cuando** cambio el tipo, **entonces** se conservan su OKR, tareas e historial.
2. **Dado** que pasa a Negocio, **cuando** edito resultados clave, **entonces** ya puedo usar las unidades dinero y clientes.

## Épica 2 · OKR obligatorio y resultados clave

Cada proyecto activo tiene un OKR por trimestre: un objetivo cualitativo y de 1 a 4 resultados clave medibles.

### HU-PRO-05 · Definir el OKR al crear el proyecto (Debe)

*Como Isaac, quiero definir el objetivo y sus resultados clave al crear el proyecto, para que todo lo que haga se mida contra algo concreto.*

1. **Dado** el paso OKR, **cuando** escribo el objetivo, **entonces** es una frase de lo que quiero lograr (“Tener Life OS como mi herramienta diaria”).
2. **Dado** el objetivo, **cuando** agrego un resultado clave, **entonces** escribo qué mido, el valor inicial, el valor meta, la unidad y la fecha límite.
3. **Dado** las unidades, **cuando** el proyecto es Personal, **entonces** elijo número, porcentaje o hecho / no hecho; si es Negocio, también dinero (COP o EUR) y clientes.
4. **Dado** que tengo 0 resultados clave o más de 4, **cuando** intento guardar, **entonces** la app no lo permite y explica por qué.
5. **Dado** el OKR, **cuando** lo guardo, **entonces** su fecha por defecto es el fin del trimestre actual y la puedo cambiar.

### HU-PRO-06 · Actualizar un resultado clave (Debe)

*Como Isaac, quiero actualizar el valor actual de cada resultado clave, para ver cuánto he avanzado de verdad.*

1. **Dado** un resultado clave manual, **cuando** toco “Actualizar”, **entonces** escribo el valor nuevo y queda registrado con fecha.
2. **Dado** un resultado clave que la app puede medir sola (por ejemplo “usar la app 25 de 30 días” o “horas en el proyecto”), **cuando** lo creo, **entonces** puedo marcarlo como automático y se actualiza sin que haga nada.
3. **Dado** los valores registrados, **cuando** veo el resultado clave, **entonces** veo su % (de inicial a meta), su curva y si va a tiempo frente a la fecha.
4. **Dado** un resultado clave sin actualizar en 7 días, **cuando** abro la revisión semanal, **entonces** la app me pide actualizarlo.

### HU-PRO-07 · Ver si el OKR va a tiempo (Debe)

*Como Isaac, quiero saber si llegaré a mi OKR, para corregir a tiempo.*

1. **Dado** un OKR, **cuando** lo veo, **entonces** su % es el promedio del % de sus resultados clave.
2. **Dado** el ritmo de cada resultado clave, **cuando** el código proyecta el valor a la fecha límite, **entonces** lo marca como “a tiempo”, “en riesgo” o “atrasado”.
3. **Dado** un resultado clave en riesgo, **cuando** pasa a ese estado, **entonces** llega un aviso a la bandeja, sin sonar.

## Épica 3 · Hitos, tareas, subtareas y tablero Kanban

Los hitos son entregables con fecha; las tareas son lo que pones en tu día y se dividen en subtareas (divide y vencerás).

### HU-PRO-08 · Crear hitos (Debe)

*Como Isaac, quiero definir los entregables grandes del proyecto con fecha, para saber qué tengo que terminar para lograr el OKR.*

1. **Dado** un proyecto, **cuando** agrego un hito, **entonces** escribo nombre, fecha límite y a qué resultado clave aporta (opcional).
2. **Dado** los hitos, **cuando** los veo, **entonces** aparecen en una línea de tiempo con su avance (% de sus tareas hechas) y si van a tiempo.
3. **Dado** que todas las tareas del hito están hechas, **cuando** cierro la última, **entonces** la app me pregunta si el hito está cumplido.

### HU-PRO-09 · Crear tareas y subtareas (Debe)

*Como Isaac, quiero dividir el trabajo en tareas y subtareas, para avanzar en pasos pequeños y ver qué hice.*

1. **Dado** un proyecto, **cuando** creo una tarea, **entonces** escribo el título y, opcionalmente, hito, estimado en horas, fecha y subtareas.
2. **Dado** una tarea, **cuando** agrego subtareas, **entonces** cada una es una línea que se marca con un toque.
3. **Dado** una tarea, **cuando** la veo, **entonces** muestra “2 de 4 subtareas” y el tiempo invertido frente al estimado.
4. **Dado** la creación rápida (botón + de Hoy), **cuando** escribo “Llamar proveedor”, **entonces** puedo asignarla a un proyecto y queda en la bandeja si no tiene hora.

### HU-PRO-10 · Tablero Kanban por proyecto (Debe)

*Como Isaac, quiero ver las tareas en columnas Por hacer, En curso y Hecho, para saber de un vistazo cómo va el trabajo.*

1. **Dado** un proyecto, **cuando** abro su tablero, **entonces** veo tres columnas con sus tareas y el número de cada una.
2. **Dado** una tarea, **cuando** la arrastro a otra columna, **entonces** cambia de estado.
3. **Dado** una tarea con un bloque programado para hoy, **cuando** empieza el bloque, **entonces** pasa sola a En curso.
4. **Dado** que marco todas las subtareas, **cuando** marco la última, **entonces** la tarea pasa a Hecho (y puedo devolverla).
5. **Dado** 3 tareas En curso, **cuando** intento mover una cuarta, **entonces** la app me avisa del límite y puedo aceptarlo igual o terminar otra primero. El límite se cambia en Ajustes.

### HU-PRO-11 · Llevar una tarea al calendario (Debe)

*Como Isaac, quiero poner una tarea en un hueco de mi día, para que deje de ser una lista y se vuelva tiempo reservado.*

1. **Dado** una tarea, **cuando** toco “Programar”, **entonces** elijo día, hora y duración y se crea un bloque en mi calendario con el color del proyecto.
2. **Dado** el tablero o la bandeja, **cuando** arrastro una tarea a un hueco del día, **entonces** se crea el bloque.
3. **Dado** una tarea grande, **cuando** la programo, **entonces** puede tener varios bloques en días distintos.

## Épica 4 · Trabajar en el calendario y cerrar el bloque

El trabajo se mide dentro del bloque: el tiempo corre solo y al cerrar respondes una sola pregunta.

### HU-PRO-12 · Abrir un bloque de proyecto (Debe)

*Como Isaac, quiero abrir el bloque y ver solo lo que toca, para empezar a trabajar sin buscar nada.*

1. **Dado** un bloque de proyecto en Hoy, **cuando** lo toco, **entonces** veo la tarea, sus subtareas, el hito y el resultado clave al que aporta.
2. **Dado** el bloque abierto, **cuando** toco “Empezar”, **entonces** arranca el tiempo de trabajo profundo; si no lo toco, cuenta la duración planeada al cerrarlo.
3. **Dado** el bloque en curso, **cuando** marco subtareas, **entonces** se guardan al instante y la tarea muestra su avance.
4. **Dado** que necesito pausar, **cuando** toco “Pausa”, **entonces** el tiempo se detiene y no cuenta como profundo.

### HU-PRO-13 · Cerrar el bloque en 10 segundos (Debe)

*Como Isaac, quiero cerrar el bloque con un toque, para registrar sin llenar formularios.*

1. **Dado** que termino o se acaba la hora, **cuando** cierro el bloque, **entonces** la app pregunta “¿Te acercó a la meta?” con tres opciones: Sí, Parcial, No.
2. **Dado** el cierre, **cuando** quiero, **entonces** escribo una línea de resultado y marco un bloqueo; ambos son opcionales.
3. **Dado** que no cierro el bloque, **cuando** pasa su hora de fin, **entonces** queda como “sin cerrar” y la app me lo recuerda en el resumen del día, sin sonar.
4. **Dado** el cierre, **cuando** se guarda, **entonces** suman las horas profundas del proyecto, las subtareas marcadas y la respuesta de enfoque.

### HU-PRO-14 · Tareas sugeridas al organizar el día (Debería)

*Como Isaac, quiero que al organizar mi mañana la app me proponga tareas de mis proyectos, para que mis prioridades semanales lleguen al día.*

1. **Dado** las 3 prioridades de la semana, **cuando** organizo el día, **entonces** aparecen primero entre las sugerencias para los huecos.
2. **Dado** una tarea con fecha de hoy o vencida, **cuando** organizo el día, **entonces** aparece marcada.
3. **Dado** un proyecto sin horas en 5 días, **cuando** organizo el día, **entonces** la app me lo recuerda.

## Épica 5 · Bloqueos

Un bloqueo es lo que te impide avanzar; la app lo hace visible hasta que se resuelve.

### HU-PRO-15 · Registrar un bloqueo (Debe)

*Como Isaac, quiero anotar qué me frena, para no olvidarlo y resolverlo a tiempo.*

1. **Dado** el cierre de un bloque o una tarea, **cuando** toco “+ Bloqueo”, **entonces** escribo una línea y, si quiero, de quién o qué depende.
2. **Dado** un bloqueo, **cuando** se guarda, **entonces** queda ligado a la tarea y la tarea muestra un ícono de bloqueada.
3. **Dado** un proyecto, **cuando** lo veo, **entonces** sus bloqueos abiertos aparecen arriba con los días que llevan.

### HU-PRO-16 · Resolver un bloqueo y recibir alertas (Debe)

*Como Isaac, quiero que la app me avise si un bloqueo lleva mucho tiempo, para que no detenga el proyecto en silencio.*

1. **Dado** un bloqueo, **cuando** lo marco como resuelto, **entonces** registro una línea de cómo se resolvió (opcional) y la tarea se desbloquea.
2. **Dado** un bloqueo abierto 5 días o más, **cuando** pasa ese plazo, **entonces** llega un aviso a la bandeja y aparece en la revisión semanal.
3. **Dado** el historial, **cuando** veo un proyecto, **entonces** veo cuántos bloqueos tuvo y cuánto tardaron en resolverse en promedio.

## Épica 6 · Revisión semanal y scorecard

Una vez por semana (domingo por defecto) la app arma el scorecard de cada proyecto y tú solo confirmas y eliges prioridades.

### HU-PRO-17 · Scorecard semanal automático (Debe)

*Como Isaac, quiero ver en una tarjeta cómo fue la semana de cada proyecto, para revisarlo en 5 minutos.*

1. **Dado** que es domingo, **cuando** abro la revisión, **entonces** cada proyecto activo muestra: horas profundas frente a meta semanal, tareas cerradas, avance de hitos, % de cada resultado clave, respuestas “¿me acercó?” (sí / parcial / no) y bloqueos abiertos.
2. **Dado** cada métrica, **cuando** se muestra, **entonces** aparece en verde o naranja según cumpla su meta, y con su tendencia de las últimas 13 semanas.
3. **Dado** un resultado clave manual sin actualizar, **cuando** llego a él, **entonces** puedo actualizarlo ahí mismo.
4. **Dado** el scorecard, **cuando** lo veo, **entonces** la app explica en una línea el diagnóstico: “Muchas horas y el resultado no se mueve: revisa la estrategia” o “Pocas horas: revisa tu agenda”.

### HU-PRO-18 · Elegir las 3 prioridades de la semana (Debe)

*Como Isaac, quiero elegir 3 tareas prioritarias por semana, para enfocarme en lo que mueve el OKR.*

1. **Dado** la revisión, **cuando** llego al final, **entonces** la app propone hasta 3 tareas (las que más aportan a resultados clave en riesgo o a hitos próximos).
2. **Dado** la propuesta, **cuando** la ajusto, **entonces** puedo cambiar cualquiera por otra tarea de mis proyectos.
3. **Dado** las prioridades guardadas, **cuando** pasa la semana, **entonces** aparecen marcadas con estrella en el tablero y en las sugerencias del día.

### HU-PRO-19 · Meta semanal de horas por proyecto (Debería)

*Como Isaac, quiero fijar cuántas horas profundas quiero por semana en cada proyecto, para que el esfuerzo se mida contra algo.*

1. **Dado** un proyecto, **cuando** lo creo, **entonces** defino su meta semanal de horas (HU-PRO-01) y la puedo cambiar después desde el proyecto.
2. **Dado** la semana en curso, **cuando** abro el proyecto, **entonces** veo “6 de 8 h” y cuántas quedan por día para llegar.

## Épica 7 · Progreso, cierre de trimestre e integración

El progreso del proyecto se ve en curvas, el trimestre se cierra con un balance y todo se conecta con Hoy y Avisos.

### HU-PRO-20 · Pantalla de progreso del proyecto (Debe)

*Como Isaac, quiero ver la evolución del proyecto en gráficos, para saber si estoy creciendo.*

1. **Dado** un proyecto, **cuando** abro Progreso, **entonces** veo horas profundas por semana, tareas cerradas por semana y la curva de cada resultado clave.
2. **Dado** las respuestas de enfoque, **cuando** las veo, **entonces** aparece el % de bloques que me acercaron a la meta por semana.
3. **Dado** la lista de proyectos, **cuando** la veo, **entonces** cada tarjeta muestra % del OKR, horas de la semana y estado (a tiempo, en riesgo, bloqueado).

### HU-PRO-21 · Cerrar el trimestre y crear el siguiente OKR (Debe)

*Como Isaac, quiero cerrar cada OKR con su resultado final, para aprender y empezar el siguiente trimestre con claridad.*

1. **Dado** que llega la fecha de un OKR, **cuando** abro el proyecto, **entonces** la app me pide cerrarlo con el % final de cada resultado clave.
2. **Dado** el cierre, **cuando** lo confirmo, **entonces** escribo una línea de qué funcionó y qué no (opcional) y queda en el historial de OKR.
3. **Dado** un OKR cerrado, **cuando** el proyecto sigue activo, **entonces** la app me obliga a crear el OKR del nuevo trimestre y propone resultados clave a partir de los anteriores.

### HU-PRO-22 · Proyectos en Hoy, Historial y Avisos (Debe)

*Como Isaac, quiero que mis proyectos aparezcan en mi día y en mis avisos, para no tener que ir a buscarlos.*

1. **Dado** un bloque de proyecto en Hoy, **cuando** lo veo, **entonces** muestra la tarea, “2 de 4 subtareas” y el resultado clave al que empuja.
2. **Dado** el resumen del día, **cuando** termina el último bloque, **entonces** aparecen las horas profundas y las tareas cerradas por proyecto.
3. **Dado** el historial tipo Flo, **cuando** toco un día, **entonces** veo qué tareas de proyectos hice.
4. **Dado** un resultado clave en riesgo, un bloqueo de 5 días o un hito próximo a vencer (3 días), **cuando** ocurre, **entonces** llega un aviso a la bandeja, sin sonar.

## Decisiones tomadas y preguntas abiertas

Las ocho decisiones del 17 de diciembre ya están aplicadas; los valores marcados como “por defecto” son propuestas que puedes cambiar.

| Tema | Decisión | Historias |
| --- | --- | --- |
| Proyectos activos | Máximo 3; los pausados no cuentan | HU-PRO-02, HU-PRO-03 |
| Tipo de proyecto | Negocio o Personal, cambiable; Negocio admite dinero y clientes como unidades | HU-PRO-01, HU-PRO-04, HU-PRO-05 |
| OKR | Obligatorio en todos; 1 a 4 resultados clave; uno por trimestre | HU-PRO-05, HU-PRO-21 |
| Tablero Kanban | Por hacer · En curso · Hecho, con límite de 3 En curso por defecto | HU-PRO-10 |
| Meta de horas | La define el usuario al crear el proyecto; obligatoria, sin valor por defecto | HU-PRO-01, HU-PRO-19 |
| Aviso de bloqueo | A los 5 días de abierto | HU-PRO-16, HU-PRO-22 |
| Revisión semanal | Los domingos, con resumen de lo hecho y lo avanzado | HU-PRO-17 |
| % del OKR | Promedio simple de sus resultados clave, sin pesos | HU-PRO-07 |

**Preguntas abiertas:**

Ninguna por ahora: las cuatro quedaron resueltas el 17 de diciembre y están en la tabla.
