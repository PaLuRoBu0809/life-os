# Life OS · Historias de usuario · Aprendizaje y habilidades

17 dic 2026 · Isaac Cano y Pablo Rodríguez

## Cómo leer este documento

Estas 24 historias describen el módulo de Aprendizaje y habilidades: cómo se crea una habilidad, cómo se mide y cómo llega a tu día. Siguen el formato de Gimnasio y Proyectos (Dado / Cuando / Entonces) y están listas para pasar a `docs/requisitos/RF-APR.md`. Las reglas marcadas como provisionales están en la última sección para que las confirmes.

**Modelo:** Habilidad → Meta de la habilidad → Ruta de temas (con prerrequisitos) → Tema (recursos, nivel 1 a 5, evidencias) → Tarjetas de repaso → Bloques en el calendario (Estudio, Práctica, Repaso).

**Dos formas de aprender dentro de una misma habilidad:**

- **Conocimiento** (conceptos, vocabulario, fórmulas, comandos): se retiene con tarjetas y repaso espaciado.
- **Habilidad práctica** (programar, hablar, presentar): se gana con práctica de objetivo concreto y evidencias.

**Qué se mide en una habilidad:**

| Indicador | Qué es | Cómo lo calcula el código |
| --- | --- | --- |
| Esfuerzo | Horas de estudio y práctica | Horas de la semana frente a la meta semanal que defines |
| Avance | Cuánto de la ruta llevas | Temas en nivel 3 o más sobre el total de la ruta |
| Retención | Cuánto recuerdas de verdad | % de tarjetas acertadas al repasar, frente a la retención deseada (90% por defecto) |
| Dominio | Qué tan bien lo aplicas | Nivel promedio de los temas; solo sube con evidencias |
| Constancia | Si repasas lo que toca | % de días con los repasos al día en las últimas 4 semanas, sin rachas (ADR 0010) |

Si hay esfuerzo y la retención baja, estás viendo contenido nuevo sin repasar; si hay retención y no hay evidencias, falta practicar lo que ya sabes.

**Reglas que cumplen todas las historias:**

1. **Máximo 3 habilidades activas a la vez.** Las pausadas no cuentan.
2. **Meta obligatoria con valor concreto y fecha.** Ninguna habilidad se guarda sin ella.
3. **El nivel de un tema solo sube con una evidencia.** La app propone, tú confirmas.
4. **Los números los calcula el código** (horas, %, retención, próximo repaso con FSRS); la IA solo propone y redacta.
5. **Registrar es rápido.** Cerrar un bloque toma un toque; crear tarjetas es opcional.
6. **Sin datos fijos del usuario.** Habilidades, rutas, temas y tarjetas se crean en la app.

Las historias con **(Debe)** van en la primera versión; las de **(Debería)** pueden esperar.

## Épica 1 · Crear y gestionar habilidades

Una habilidad tiene nombre, color, meta concreta con fecha y meta semanal de horas; nunca hay más de 3 activas.

### HU-APR-01 · Crear una habilidad (Debe)

*Como Isaac, quiero crear una habilidad con su meta, para medir desde el primer día si avanzo.*

1. **Dado** la pestaña Aprendizaje, **cuando** toco “+ Nueva habilidad”, **entonces** escribo el nombre (“Machine Learning”), una línea de para qué la quiero y elijo un color.
2. **Dado** el formulario, **cuando** lo lleno, **entonces** escribo mi meta semanal de horas de estudio y práctica; es obligatoria y no tiene valor por defecto.
3. **Dado** el formulario, **cuando** llego al paso de meta, **entonces** escribo una meta con valor concreto y fecha que yo elijo (HU-APR-04); sin ella no se guarda.
4. **Dado** una habilidad guardada, **cuando** vuelvo a la lista, **entonces** aparece como Activa, con su ruta vacía y la invitación a agregar el primer tema.

### HU-APR-02 · Límite de 3 habilidades activas (Debe)

*Como Isaac, quiero que la app no me deje aprender más de 3 cosas a la vez, para no diluir mi foco.*

1. **Dado** 3 habilidades activas, **cuando** toco “+ Nueva habilidad”, **entonces** la app me avisa del límite y me ofrece pausar una.
2. **Dado** que pauso una, **cuando** confirmo, **entonces** puedo crear la nueva y la pausada deja de contar.
3. **Dado** la lista, **cuando** la veo, **entonces** arriba dice “2 de 3 activas”.

### HU-APR-03 · Pausar, reactivar y cerrar (Debe)

*Como Isaac, quiero pausar o cerrar una habilidad sin perder lo aprendido, para cambiar de prioridades sin empezar de cero.*

1. **Dado** una habilidad activa, **cuando** la pauso, **entonces** sus bloques salen de las sugerencias del día, pero sus tarjetas siguen en los repasos (lo aprendido no se deja olvidar).
2. **Dado** una habilidad pausada, **cuando** la reactivo con 3 activas, **entonces** la app me pide pausar otra primero.
3. **Dado** una habilidad, **cuando** la cierro, **entonces** elijo “Lograda” o “Abandonada”, escribo una línea opcional de aprendizaje y queda en Archivadas con todo su historial; puedo elegir si sus tarjetas siguen en repaso o se archivan.

### HU-APR-04 · Definir la meta de la habilidad (Debe)

*Como Isaac, quiero fijar una meta concreta con fecha, para saber qué significa “aprender” esta habilidad.*

1. **Dado** el paso de meta, **cuando** la escribo, **entonces** elijo un tipo: dominio de la ruta (“8 de 12 temas en nivel 3”), certificación o examen (“B2 en inglés”) o entregable (“entrenar y desplegar un modelo propio”).
2. **Dado** el tipo, **cuando** pongo el valor y la fecha, **entonces** la fecha es libre y la elijo yo; no hay plazo por defecto.
3. **Dado** una meta de dominio, **cuando** avanzo, **entonces** su % lo calcula el código desde los niveles de la ruta; en las demás la marco yo con una evidencia.
4. **Dado** la meta, **cuando** la veo, **entonces** muestra si voy a tiempo, en riesgo o atrasado según el ritmo de las últimas 4 semanas.

## Épica 2 · Ruta de temas, niveles y evidencias

La ruta es el mapa de la habilidad: temas con prerrequisitos, cada uno con su nivel de 1 a 5, que solo sube cuando dejas una evidencia.

**Los 5 niveles de un tema** (basados en el modelo de Dreyfus):

| Nivel | Nombre | Qué significa | Evidencia típica para llegar |
| --- | --- | --- | --- |
| 1 | Nuevo | Lo empecé a ver | Ninguna: es el punto de partida |
| 2 | Lo sigo con guía | Lo hago con el tutorial o la documentación abierta | Ejercicio guiado terminado |
| 3 | Lo hago solo | Lo resuelvo sin copiar, consultando a veces | Ejercicio o mini proyecto propio |
| 4 | Lo resuelvo bien | Lo aplico en casos nuevos y detecto errores | Proyecto real o examen aprobado |
| 5 | Lo enseño | Lo explico en simple y respondo preguntas | Explicación Feynman, clase o publicación |

### HU-APR-05 · Armar la ruta de temas (Debe)

*Como Isaac, quiero dividir la habilidad en temas con orden, para saber qué estudiar primero y qué viene después.*

1. **Dado** una habilidad, **cuando** agrego un tema, **entonces** escribo su nombre y, opcionalmente, una etapa (“Fundamentos”, “Redes neuronales”) y sus prerrequisitos.
2. **Dado** un tema con prerrequisitos, **cuando** sus prerrequisitos no llegan a nivel 2, **entonces** aparece como “bloqueado”, pero puedo empezarlo igual si quiero.
3. **Dado** la ruta, **cuando** la veo en el celular, **entonces** aparece como lista por etapas con el nivel de cada tema; un botón abre la vista de grafo con las conexiones.
4. **Dado** la ruta, **cuando** la reordeno o cambio un prerrequisito, **entonces** se guarda sin perder niveles ni evidencias.

### HU-APR-06 · Agregar recursos a un tema (Debe)

*Como Isaac, quiero guardar con qué voy a aprender cada tema, para no buscarlo cada vez que me siento a estudiar.*

1. **Dado** un tema, **cuando** agrego un recurso, **entonces** elijo el tipo (curso, video, documentación, capítulo de libro, otro), escribo el nombre y, opcionalmente, un enlace y su tamaño (lecciones, minutos o páginas).
2. **Dado** un recurso con tamaño, **cuando** registro una sesión con él, **entonces** marco hasta dónde llegué y la app muestra su avance (“lección 7 de 20”).
3. **Dado** un recurso terminado, **cuando** lo marco, **entonces** queda como hecho, pero el nivel del tema no sube solo: ver contenido no es evidencia.

### HU-APR-07 · Subir de nivel con una evidencia (Debe)

*Como Isaac, quiero que mi nivel en un tema refleje lo que puedo hacer, no lo que he visto.*

1. **Dado** un tema, **cuando** toco “Subir de nivel”, **entonces** la app me pide una evidencia: tipo (ejercicio, mini proyecto, explicación Feynman, examen, proyecto de Proyectos), una línea de qué hice y, opcionalmente, un enlace o una foto.
2. **Dado** la evidencia, **cuando** la guardo, **entonces** el tema sube un nivel y la evidencia queda en su historial con fecha.
3. **Dado** un tema, **cuando** quiero bajar su nivel (me di cuenta de que no lo domino), **entonces** puedo hacerlo sin evidencia y queda registrado.
4. **Dado** una explicación Feynman, **cuando** la escribo, **entonces** la app me pide explicarlo en 5 líneas sin mirar el material y marcar dónde me trabé.

### HU-APR-08 · Usar un proyecto como evidencia (Debería)

*Como Isaac, quiero que lo que construyo en mis proyectos cuente para mis habilidades.*

1. **Dado** una tarea terminada en Proyectos, **cuando** la elijo como evidencia, **entonces** queda enlazada al tema y desde el tema puedo abrirla.
2. **Dado** un tema, **cuando** lo enlazo a un proyecto, **entonces** las tareas de ese proyecto que lo usen aparecen como posibles evidencias al cerrarlas.

## Épica 3 · Sesiones de estudio y práctica en el calendario

El aprendizaje ocurre en bloques: Estudio para material nuevo, Práctica para hacer con un objetivo concreto. Al cerrar respondes una pregunta y, si quieres, dejas tarjetas.

### HU-APR-09 · Programar un bloque de estudio o práctica (Debe)

*Como Isaac, quiero reservar tiempo para aprender en mi calendario, para que no dependa de “cuando tenga tiempo”.*

1. **Dado** un tema, **cuando** toco “Programar”, **entonces** elijo tipo (Estudio o Práctica), día, hora y duración, y se crea un bloque con el color de la habilidad.
2. **Dado** un bloque de Práctica, **cuando** lo creo, **entonces** escribo su objetivo concreto (“entrenar una CNN en MNIST sin copiar código”); es obligatorio.
3. **Dado** un bloque de Estudio, **cuando** lo creo, **entonces** elijo el recurso y, opcionalmente, hasta dónde quiero llegar (“lecciones 7 a 9”).
4. **Dado** un hueco libre en Hoy, **cuando** arrastro un tema, **entonces** se crea el bloque en ese hueco.

### HU-APR-10 · Abrir el bloque y trabajar (Debe)

*Como Isaac, quiero abrir el bloque y ver solo lo que toca, para empezar sin buscar nada.*

1. **Dado** un bloque de aprendizaje en Hoy, **cuando** lo toco, **entonces** veo el tema, su nivel, el recurso con el punto donde quedé y el objetivo de la sesión.
2. **Dado** el bloque abierto, **cuando** toco “Empezar”, **entonces** corre el tiempo; “Pausa” lo detiene y ese tiempo no cuenta. Si no lo toco, al cerrar cuenta la duración planeada.
3. **Dado** el bloque en curso, **cuando** se me ocurre una pregunta para repasar, **entonces** la anoto con un toque sin salir del bloque.

### HU-APR-11 · Cerrar el bloque en 10 segundos (Debe)

*Como Isaac, quiero cerrar la sesión rápido y que quede lo importante.*

1. **Dado** un bloque de Estudio, **cuando** lo cierro, **entonces** la app pregunta “¿Lo entendiste?” con tres opciones: Sí, A medias, No.
2. **Dado** un bloque de Práctica, **cuando** lo cierro, **entonces** pregunta “¿Lograste el objetivo?” con Sí, A medias, No, y si quiero, escribo qué salió mal.
3. **Dado** el cierre, **cuando** quiero, **entonces** convierto mis preguntas anotadas en tarjetas (HU-APR-14) o escribo hasta 3 nuevas; es opcional.
4. **Dado** un cierre con “No”, **cuando** se guarda, **entonces** la app sugiere repetir el tema en otro bloque, sin agendarlo sola.
5. **Dado** el cierre, **cuando** se guarda, **entonces** suman las horas de la habilidad, el avance del recurso y la respuesta.

### HU-APR-12 · Bloque sin cerrar (Debe)

*Como Isaac, quiero que un bloque que olvidé cerrar no se pierda ni me castigue.*

1. **Dado** que no cierro el bloque, **cuando** pasa su hora de fin, **entonces** queda “sin cerrar”, cuenta la duración planeada y aparece en el resumen del día para cerrarlo; no suena.

### HU-APR-13 · Sugerencias al organizar el día (Debería)

*Como Isaac, quiero que al organizar mi mañana la app me proponga qué aprender hoy.*

1. **Dado** las tarjetas pendientes de hoy, **cuando** organizo el día, **entonces** aparece un bloque de Repaso con su cantidad y minutos estimados (“12 tarjetas · 8 min”).
2. **Dado** una habilidad con menos horas de las que pide su meta semanal, **cuando** organizo el día, **entonces** la app propone el siguiente tema desbloqueado de su ruta para un hueco libre.
3. **Dado** una habilidad sin bloques en 5 días, **cuando** organizo el día, **entonces** la app me la recuerda.

## Épica 4 · Tarjetas y repasos con FSRS

Las tarjetas guardan el conocimiento que no quieres olvidar; el algoritmo FSRS decide cuándo vuelve cada una, según la retención que pidas (90% por defecto).

### HU-APR-14 · Crear tarjetas (Debe)

*Como Isaac, quiero convertir lo que estudio en preguntas, para recordarlo dentro de un mes.*

1. **Dado** un tema o el cierre de un bloque, **cuando** creo una tarjeta, **entonces** escribo una pregunta (frente) y su respuesta (reverso), y queda ligada al tema.
2. **Dado** una tarjeta, **cuando** la guardo, **entonces** puede llevar código o una imagen en el reverso.
3. **Dado** una tarjeta nueva, **cuando** se guarda, **entonces** su primer repaso queda para mañana.
4. **Dado** un tema, **cuando** lo abro, **entonces** veo cuántas tarjetas tiene y su retención.

### HU-APR-15 · Repasar las tarjetas de hoy (Debe)

*Como Isaac, quiero repasar solo lo que toca hoy, en pocos minutos.*

1. **Dado** tarjetas pendientes, **cuando** abro “Repasos de hoy”, **entonces** veo el frente, intento recordar y toco “Mostrar respuesta”.
2. **Dado** la respuesta, **cuando** me califico, **entonces** elijo Otra vez, Difícil, Bien o Fácil, y el código calcula con FSRS cuándo vuelve.
3. **Dado** “Otra vez”, **cuando** la marco, **entonces** la tarjeta vuelve en esa misma sesión.
4. **Dado** el repaso terminado, **cuando** acabo, **entonces** veo cuántas acerté, el tiempo que tomó y cuántas vienen mañana.

### HU-APR-16 · Tope diario y repasos atrasados (Debe)

*Como Isaac, quiero que los repasos nunca se vuelvan una montaña que me haga abandonar.*

1. **Dado** el tope diario (30 tarjetas por defecto, editable), **cuando** hay más pendientes, **entonces** la app muestra primero las más atrasadas y el resto pasa al día siguiente.
2. **Dado** días sin repasar, **cuando** vuelvo, **entonces** la app no muestra culpa ni rachas: dice cuántas hay y propone repartirlas en varios días.
3. **Dado** el tope de tarjetas nuevas por día (10 por defecto, editable), **cuando** lo alcanzo, **entonces** las nuevas esperan sin perderse.

### HU-APR-17 · Ajustar la retención deseada (Debería)

*Como Isaac, quiero decidir cuánto quiero recordar frente a cuánto quiero repasar.*

1. **Dado** Ajustes de Aprendizaje, **cuando** cambio la retención deseada (entre 80% y 95%), **entonces** la app muestra cómo cambiaría el número de repasos por día antes de guardar.
2. **Dado** 1.000 repasos registrados, **cuando** pasan, **entonces** la app ofrece ajustar FSRS a mis datos, y yo decido si acepto.

### HU-APR-18 · Editar, suspender y buscar tarjetas (Debería)

*Como Isaac, quiero corregir o sacar tarjetas malas, para que el repaso siga siendo útil.*

1. **Dado** una tarjeta, **cuando** la edito, **entonces** conserva su historial de repasos.
2. **Dado** una tarjeta que ya no me sirve, **cuando** la suspendo, **entonces** sale de los repasos sin borrarse.
3. **Dado** la lista de tarjetas, **cuando** busco una palabra, **entonces** la encuentro en cualquier habilidad.

## Épica 5 · Progreso, revisión semanal e integración

El progreso se ve en curvas, la semana se revisa el domingo junto con Proyectos, y todo se conecta con Hoy, Historial y Avisos.

### HU-APR-19 · Lista de habilidades (Debe)

*Como Isaac, quiero ver de un vistazo cómo va cada cosa que estoy aprendiendo.*

1. **Dado** la pestaña Aprendizaje, **cuando** la abro, **entonces** cada habilidad muestra: % de su meta, horas de la semana frente a la meta semanal, retención y estado (a tiempo, en riesgo, atrasado).
2. **Dado** tarjetas pendientes, **cuando** abro la pestaña, **entonces** arriba aparece “Repasos de hoy · 12 tarjetas · 8 min” con un botón para empezar.

### HU-APR-20 · Pantalla de progreso de una habilidad (Debe)

*Como Isaac, quiero ver en gráficos si estoy aprendiendo de verdad.*

1. **Dado** una habilidad, **cuando** abro Progreso, **entonces** veo horas por semana con la línea de meta, retención por semana y temas por nivel (cuántos en 1, 2, 3, 4 y 5).
2. **Dado** los indicadores, **cuando** se muestran, **entonces** la app explica en una línea el diagnóstico: “Muchas horas y la retención baja: repasa antes de ver más contenido” o “Buena retención y pocas evidencias: practica”.
3. **Dado** el historial, **cuando** lo veo, **entonces** aparecen las evidencias con fecha, del más reciente al más antiguo.

### HU-APR-21 · Revisión semanal de aprendizaje (Debe)

*Como Isaac, quiero revisar mis habilidades el domingo junto con mis proyectos, en una sola revisión.*

1. **Dado** que es domingo, **cuando** abro la revisión semanal, **entonces** después de los proyectos aparece cada habilidad activa con: horas frente a meta, temas que subieron de nivel, retención, bloques “¿lo entendiste?” y repasos atrasados.
2. **Dado** cada indicador, **cuando** se muestra, **entonces** aparece en verde o naranja según cumpla, con su tendencia de 13 semanas.
3. **Dado** la revisión, **cuando** llego al final, **entonces** la app propone el tema prioritario de cada habilidad para la semana y yo puedo cambiarlo.

### HU-APR-22 · Cumplir o vencer la meta de la habilidad (Debe)

*Como Isaac, quiero cerrar cada meta con su resultado, para aprender de cómo me fue.*

1. **Dado** que llega la fecha de la meta, **cuando** abro la habilidad, **entonces** la app me pide cerrarla: Lograda o No lograda, con una línea opcional de qué funcionó.
2. **Dado** una meta cerrada, **cuando** la habilidad sigue activa, **entonces** la app me pide una meta nueva y propone una a partir de la anterior.

### HU-APR-23 · Aprendizaje en Hoy, Historial y Avisos (Debe)

*Como Isaac, quiero que lo que aprendo aparezca en mi día y en mis avisos sin ir a buscarlo.*

1. **Dado** un bloque de aprendizaje en Hoy, **cuando** lo veo, **entonces** muestra el tema, su nivel y el objetivo o el recurso.
2. **Dado** el resumen del día, **cuando** termina el último bloque, **entonces** aparecen las horas por habilidad, las tarjetas repasadas y los temas que subieron de nivel.
3. **Dado** el historial tipo Flo, **cuando** toco un día, **entonces** veo qué estudié, practiqué y repasé.
4. **Dado** repasos pendientes a cierta hora (configurable), una meta en riesgo o una habilidad sin bloques en 5 días, **cuando** ocurre, **entonces** llega un aviso a la bandeja; solo el recordatorio de repasos puede sonar, y solo si lo activo.

### HU-APR-24 · Importar tarjetas de Anki (Debería)

*Como Isaac, quiero traer las tarjetas que ya tengo, para no empezar de cero.*

1. **Dado** un archivo de Anki (.apkg o .csv), **cuando** lo importo, **entonces** elijo la habilidad y el tema destino, y las tarjetas entran como nuevas.
2. **Dado** una importación grande, **cuando** termina, **entonces** las tarjetas nuevas se reparten según el tope diario de HU-APR-16.

## Decisiones tomadas

Las 10 reglas quedaron confirmadas el 22 de diciembre de 2026; las historias ya las usan.

| # | Tema | Regla | Historias | Estado |
| --- | --- | --- | --- | --- |
| 1 | Habilidades activas | Máximo 3; las pausadas no cuentan | HU-APR-02, 03 | Confirmada |
| 2 | Meta de la habilidad | Obligatoria, con valor concreto y fecha que eliges; tres tipos: dominio de ruta, examen o entregable | HU-APR-01, 04, 22 | Confirmada |
| 3 | Forma de la ruta | Grafo con prerrequisitos; en el celular se ve como lista por etapas, con vista de grafo aparte | HU-APR-05 | Confirmada |
| 4 | Tarjetas | Dentro de la app con FSRS, retención deseada 90% editable; importar de Anki después | HU-APR-14 a 17, 24 | Confirmada |
| 5 | Subir de nivel | Solo con una evidencia; bajar no la necesita | HU-APR-07 | Confirmada |
| 6 | Niveles | 5: Nuevo · Lo sigo con guía · Lo hago solo · Lo resuelvo bien · Lo enseño | HU-APR-07 | Confirmada |
| 7 | Meta semanal de horas | La defines al crear la habilidad; obligatoria, sin valor por defecto | HU-APR-01, 19 | Confirmada |
| 8 | Relación con Proyectos | Una tarea terminada de un proyecto puede ser evidencia | HU-APR-08 | Confirmada |
| 9 | Repasos sin hacer | Tope diario de 30 repasos y 10 nuevas, editable; el resto pasa al día siguiente sin culpa | HU-APR-16 | Confirmada |
| 10 | Universidad | Fuera de este módulo; queda para la etapa 2 | Ninguna | Confirmada |

**Supuestos míos que también puedes cambiar:** los nombres de los niveles, la pregunta de cierre (“¿Lo entendiste?” en Estudio y “¿Lograste el objetivo?” en Práctica), los 5 días para el aviso de habilidad sin bloques, que la revisión de aprendizaje vaya en la misma revisión del domingo que Proyectos y que las tarjetas de una habilidad pausada sigan en repaso.
