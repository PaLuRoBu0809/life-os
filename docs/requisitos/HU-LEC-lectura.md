# Life OS · Historias de usuario · Lectura y mindset

22 dic 2026 · Isaac Cano y Pablo Rodríguez

## Cómo leer este documento

Estas 22 historias describen el módulo de Lectura y mindset: un objetivo diario que tú defines, como máximo 2 libros a la vez, notas rápidas con su página y un resumen al cerrar cada sesión. Siguen el formato de Gimnasio, Proyectos y Aprendizaje (Dado / Cuando / Entonces) y están listas para pasar a `docs/requisitos/RF-LEC.md`.

**Modelo:** Libro → Sesiones de lectura (bloques en el calendario) → Notas rápidas y resumen de cada sesión → Ficha final al terminar → Ideas de hoy, para recordar lo leído.

**Mindset** no es una sección aparte: es la parte de Lectura que llega a tu día. En la mañana aparece una **Idea para hoy** tomada de tus notas, y en la noche la app pregunta si la aplicaste.

**Qué se mide:**

| Indicador | Qué es | Cómo lo calcula el código |
| --- | --- | --- |
| Lectura del día | Páginas (libro o e-book) y minutos (audiolibro) de hoy | Suma de las sesiones del día frente a tus dos objetivos diarios |
| Constancia | Si lees de forma regular | % de días de las últimas 4 semanas en que cumpliste el objetivo, sin rachas (ADR 0010) |
| Ritmo | Qué tan rápido avanzas en un libro | Páginas por hora, o minutos de audio por día, promedio de sus sesiones |
| Fin estimado | Cuándo terminas un libro | Lo que falta ÷ tu ritmo diario real de las últimas 2 semanas |
| Meta del periodo | Libros terminados en el mes o trimestre | Terminados frente a tu meta, con proyección según tu ritmo |
| Profundidad | Si te quedas con algo | Notas por libro y sesiones con resumen |
| Aplicación | Si lo leído cambia algo | % de Ideas para hoy que marcaste como aplicadas |

**Reglas que cumplen todas las historias:**

1. **Un objetivo diario general que defines tú.** Obligatorio, sin valor por defecto; suman las páginas de cualquier libro. El audiolibro tiene su propio objetivo en minutos.
2. **Máximo 2 libros en Leyendo.** Por leer no tiene límite.
3. **Cada sesión se cierra con un resumen.** Una línea basta.
4. **Cada libro terminado lleva su ficha.** Sin ella no pasa a Terminado.
5. **Dejar un libro no castiga.** Queda como Dejado y no baja ningún indicador.
6. **Los números los calcula el código** (páginas, ritmo, fin estimado, proyección); la IA solo propone y redacta.
7. **Sin datos fijos del usuario.** Libros, objetivos y metas se crean en la app.

Las historias con **(Debe)** van en la primera versión; las de **(Debería)** pueden esperar.

## Épica 1 · Biblioteca, objetivo diario y metas por periodo

La biblioteca guarda tus libros por estado; el objetivo diario y la meta del periodo dicen cuánto quieres leer.

### HU-LEC-01 · Agregar un libro (Debe)

*Como Isaac, quiero agregar un libro con lo mínimo, para empezar a medirlo sin perder tiempo.*

1. **Dado** la pestaña Lectura, **cuando** toco “+ Agregar libro”, **entonces** escribo título y autor, y elijo formato: Libro físico, E-book o Audiolibro.
2. **Dado** un libro físico o e-book, **cuando** lo agrego, **entonces** escribo su total de páginas; **dado** un audiolibro, escribo su duración total en horas y minutos.
3. **Dado** el formulario, **cuando** lo lleno, **entonces** elijo el tipo: “Para estudiar” o “Para disfrutar”, y puedo ligarlo a una habilidad de Aprendizaje (HU-LEC-20).
4. **Dado** un libro guardado, **cuando** vuelvo a la biblioteca, **entonces** queda en Por leer, salvo que toque “Empezar ahora”.

### HU-LEC-02 · Biblioteca por estados (Debe)

*Como Isaac, quiero ver mis libros ordenados por estado, para saber qué leo ahora y qué viene.*

1. **Dado** la biblioteca, **cuando** la abro, **entonces** veo cuatro grupos: Leyendo, Por leer, Terminados y Dejados.
2. **Dado** un libro en Leyendo, **cuando** lo veo, **entonces** muestra su avance (“página 124 de 320” o “3 h 10 de 7 h 45”) y su fin estimado.
3. **Dado** Por leer, **cuando** lo veo, **entonces** puedo reordenarlo para marcar cuál sigue.

### HU-LEC-03 · Máximo 2 libros en Leyendo (Debe)

*Como Isaac, quiero leer como mucho 2 libros a la vez, para no perder el foco.*

1. **Dado** 2 libros en Leyendo, **cuando** quiero empezar otro, **entonces** la app me avisa del límite y me ofrece dejar uno o devolverlo a Por leer.
2. **Dado** un libro devuelto a Por leer, **cuando** lo retomo, **entonces** conserva su página, sus notas y sus sesiones.

### HU-LEC-04 · Definir mi objetivo diario (Debe)

*Como Isaac, quiero fijar cuánto leo cada día, para tener una meta pequeña que sí cumplo.*

1. **Dado** el primer uso de Lectura, **cuando** entro, **entonces** escribo mi objetivo diario de páginas; es obligatorio y no tiene valor por defecto.
2. **Dado** que escucho audiolibros, **cuando** configuro, **entonces** escribo también un objetivo diario de minutos de audio; es opcional.
3. **Dado** el objetivo, **cuando** leo, **entonces** suman las páginas de cualquier libro del día, y el día se cumple si llego a cualquiera de los dos objetivos.
4. **Dado** un día concreto, **cuando** quiero leer más o menos, **entonces** puedo cambiar el objetivo solo para hoy desde la pantalla de Lectura o al organizar mi día; el objetivo general no cambia.

### HU-LEC-05 · Meta de libros por periodo (Debería)

*Como Isaac, quiero proponerme un número de libros en un mes o un trimestre, para que mis páginas diarias se conviertan en libros terminados.*

1. **Dado** Lectura, **cuando** creo una meta de periodo, **entonces** elijo mes o trimestre y escribo cuántos libros quiero terminar (“2 libros en enero”).
2. **Dado** la meta, **cuando** la veo, **entonces** el código calcula cuántas páginas por día necesito con los libros que tengo en Leyendo y Por leer, y lo compara con mi objetivo diario.
3. **Dado** que mi objetivo diario no alcanza, **cuando** la app lo detecta, **entonces** me lo dice en una línea (“Con 10 páginas al día terminas 1 libro; para 2 necesitas 18”) y yo decido si cambio algo.
4. **Dado** que termina el periodo, **cuando** cierro la meta, **entonces** queda como lograda o no y puedo crear la del periodo siguiente.

### HU-LEC-06 · Dejar un libro sin culpa (Debe)

*Como Isaac, quiero dejar un libro que no me sirve, sin que eso me castigue.*

1. **Dado** un libro en Leyendo, **cuando** toco “Dejar”, **entonces** puedo escribir un motivo opcional y pasa a Dejados con su página, notas y sesiones.
2. **Dado** un libro dejado, **cuando** se calculan los indicadores, **entonces** sus páginas leídas siguen contando para los días en que las leí, y no baja la constancia ni la meta del periodo.
3. **Dado** un libro dejado, **cuando** quiero, **entonces** puedo retomarlo si hay espacio en Leyendo.

## Épica 2 · Sesiones de lectura en el calendario

Se lee en bloques: abres el libro donde quedaste, corre el tiempo y al cerrar marcas hasta dónde llegaste.

### HU-LEC-07 · Programar un bloque de lectura (Debe)

*Como Isaac, quiero reservar mi rato de lectura en el calendario, para que no dependa de que me sobre tiempo.*

1. **Dado** un libro en Leyendo, **cuando** toco “Programar”, **entonces** elijo día, hora y duración, y se crea un bloque con el color de Lectura.
2. **Dado** el bloque, **cuando** lo creo, **entonces** muestra cuánto falta para mi objetivo de hoy (“10 páginas · unos 20 min a tu ritmo”).
3. **Dado** que quiero leer siempre a la misma hora, **cuando** lo configuro, **entonces** el bloque se repite los días que elija.

### HU-LEC-08 · Abrir el bloque y leer (Debe)

*Como Isaac, quiero abrir el bloque y empezar a leer sin buscar nada.*

1. **Dado** un bloque de lectura en Hoy, **cuando** lo toco, **entonces** veo el libro, la página o el minuto donde quedé y cuánto me falta para el objetivo de hoy.
2. **Dado** el bloque abierto, **cuando** toco “Empezar”, **entonces** corre el tiempo; “Pausa” lo detiene. Si no lo toco, al cerrar cuenta la duración planeada.
3. **Dado** el bloque en curso, **cuando** quiero anotar algo, **entonces** abro una nota rápida sin salir del bloque (HU-LEC-11).
4. **Dado** que tengo 2 libros en Leyendo, **cuando** abro el bloque, **entonces** puedo cambiar de libro con un toque.

### HU-LEC-09 · Cerrar la sesión con la página final (Debe)

*Como Isaac, quiero cerrar la sesión diciendo hasta dónde llegué, y que la app haga las cuentas.*

1. **Dado** un libro físico o e-book, **cuando** cierro la sesión, **entonces** escribo la página donde quedé y el código calcula las páginas leídas y el ritmo.
2. **Dado** un audiolibro, **cuando** cierro la sesión, **entonces** escribo el minuto donde quedé, o la app toma el tiempo del cronómetro.
3. **Dado** el cierre, **cuando** escribo la página, **entonces** la app me pide el resumen de la sesión (HU-LEC-12) antes de guardar.
4. **Dado** que llego a la última página, **cuando** guardo, **entonces** la app me pregunta si terminé el libro y me lleva a la ficha final (HU-LEC-15).

### HU-LEC-10 · Lectura fuera de un bloque o sin cerrar (Debe)

*Como Isaac, quiero registrar lo que leí aunque no fuera en un bloque, para que cuente igual.*

1. **Dado** que leí sin bloque, **cuando** toco “Registrar lectura” en Lectura o en Hoy, **entonces** elijo el libro, escribo la página final y el resumen, y se guarda con la hora actual.
2. **Dado** un bloque que no cerré, **cuando** pasa su hora de fin, **entonces** queda “sin cerrar” y aparece en el resumen del día para cerrarlo; no cuenta páginas hasta que escriba dónde quedé y no suena.

## Épica 3 · Notas rápidas y resumen de la sesión

Mientras lees anotas lo que te quieres llevar, con su página; al cerrar dejas un resumen de lo que leíste.

### HU-LEC-11 · Tomar una nota rápida (Debe)

*Como Isaac, quiero anotar en segundos lo que me pareció importante de una página, para no perderlo.*

1. **Dado** un bloque abierto o un libro en Leyendo, **cuando** toco “Nota”, **entonces** escribo el texto y elijo su tipo: Cita, Idea mía o Pregunta.
2. **Dado** la nota, **cuando** la guardo, **entonces** lleva la página donde voy (o el minuto en un audiolibro); la app la propone y yo puedo cambiarla.
3. **Dado** la nota, **cuando** quiero, **entonces** adjunto una foto de la página; sacar el texto de la foto queda para cuando entre la IA.
4. **Dado** una nota guardada, **cuando** vuelvo al libro, **entonces** sigo justo donde estaba, sin perder el cronómetro.

### HU-LEC-12 · Resumen de la sesión (Debe)

*Como Isaac, quiero dejar un resumen de lo que leí cada vez, para saber de qué trataba sin releer.*

1. **Dado** el cierre de una sesión, **cuando** escribo la página final, **entonces** la app pide “¿Qué leíste hoy?” con espacio para 1 a 5 líneas; es obligatorio y una línea basta.
2. **Dado** notas tomadas en la sesión, **cuando** escribo el resumen, **entonces** las veo arriba para apoyarme.
3. **Dado** el resumen guardado, **cuando** termina el día, **entonces** aparece en el resumen de noche junto a las páginas leídas.

### HU-LEC-13 · Ver y buscar las notas (Debe)

*Como Isaac, quiero encontrar lo que anoté de un libro o de todos, para usarlo cuando lo necesite.*

1. **Dado** un libro, **cuando** abro Notas, **entonces** veo sus notas y resúmenes ordenados por página, con filtro por tipo.
2. **Dado** Lectura, **cuando** busco una palabra, **entonces** la encuentro en las notas y resúmenes de todos los libros.
3. **Dado** una nota, **cuando** la edito, **entonces** conserva su fecha y su página.

### HU-LEC-14 · Convertir una nota en tarjeta (Debe)

*Como Isaac, quiero que lo importante de un libro académico pase a mis repasos, para recordarlo y avanzar en mi ruta.*

1. **Dado** una nota, **cuando** toco “Hacer tarjeta”, **entonces** la app propone el frente y el reverso a partir de la nota, y yo los edito.
2. **Dado** un libro ligado a una habilidad, **cuando** creo la tarjeta, **entonces** elijo el tema de su ruta y la tarjeta entra en los repasos de Aprendizaje (FSRS).
3. **Dado** la tarjeta creada, **cuando** vuelvo a la nota, **entonces** muestra que ya es tarjeta y desde ahí la abro.

## Épica 4 · Terminar el libro y recordar sus ideas

Cada libro terminado deja una ficha, y sus mejores notas vuelven a tu día como Ideas para hoy.

### HU-LEC-15 · Ficha final del libro (Debe)

*Como Isaac, quiero cerrar cada libro con lo que me llevo, para que no se me olvide en un mes.*

1. **Dado** que marco un libro como terminado, **cuando** guardo, **entonces** la app pide la ficha; sin ella el libro no pasa a Terminados.
2. **Dado** un libro “Para estudiar”, **cuando** lleno la ficha, **entonces** escribo 3 ideas clave, 1 cosa que voy a aplicar y una calificación de 1 a 5.
3. **Dado** un libro “Para disfrutar”, **cuando** lleno la ficha, **entonces** basta 1 idea y la calificación.
4. **Dado** la ficha, **cuando** la escribo, **entonces** veo arriba mis resúmenes y notas del libro para apoyarme.
5. **Dado** la cosa que voy a aplicar, **cuando** la guardo, **entonces** la app ofrece crearla como tarea en un proyecto o como Idea para hoy.

### HU-LEC-16 · Ideas para hoy en la mañana (Debe)

*Como Isaac, quiero que cada mañana me vuelvan ideas de lo que he leído, para que influyan en mi día.*

1. **Dado** que organizo mi día, **cuando** llego al paso de revisar el plan, **entonces** veo 3 ideas tomadas de mis notas y fichas, con el libro y la página.
2. **Dado** las ideas, **cuando** la app las elige, **entonces** prefiere las que menos veces me ha mostrado, y cada vez que muestra una baja su probabilidad de volver.
3. **Dado** una de las 3, **cuando** la marco como “Idea para hoy”, **entonces** queda fijada en Hoy durante el día.

### HU-LEC-17 · ¿La aplicaste? en la noche (Debería)

*Como Isaac, quiero cerrar el día revisando si usé la idea, para que leer me cambie algo.*

1. **Dado** una Idea para hoy fijada, **cuando** aparece el resumen de noche, **entonces** la app pregunta “¿La aplicaste?” con Sí, Algo o No; es opcional.
2. **Dado** la respuesta, **cuando** se guarda, **entonces** suma al indicador de Aplicación, y las ideas marcadas “Sí” vuelven menos seguido.

### HU-LEC-18 · Ajustar qué libros salen en Ideas para hoy (Debería)

*Como Isaac, quiero ver más ideas de los libros que me importan y menos de los demás.*

1. **Dado** una idea, **cuando** toco “Más de este libro” o “Menos de este libro”, **entonces** cambia la frecuencia de ese libro.
2. **Dado** una nota que ya no me sirve, **cuando** toco “No mostrar más”, **entonces** sale de Ideas para hoy sin borrarse.

## Épica 5 · Progreso, revisión semanal e integración

El progreso muestra si lees con constancia y cuándo terminas cada libro; la lectura entra en la revisión del domingo y en Hoy, Historial y Avisos.

### HU-LEC-19 · Pantalla de progreso de lectura (Debe)

*Como Isaac, quiero ver en gráficos si me estoy volviendo un lector más disciplinado.*

1. **Dado** Lectura, **cuando** abro Progreso, **entonces** veo páginas por día de las últimas 4 semanas con la línea de mi objetivo, la constancia en % y los minutos de audio si los hay.
2. **Dado** cada libro en Leyendo, **cuando** lo veo, **entonces** muestra su ritmo y su fin estimado calculados por el código (“a 12 páginas al día terminas el 14 ene”).
3. **Dado** una meta de periodo, **cuando** la veo, **entonces** aparecen libros terminados frente a la meta y la proyección al cierre del periodo.
4. **Dado** los indicadores, **cuando** se muestran, **entonces** la app explica en una línea el diagnóstico: “Cumples las páginas, pero casi no tomas notas” o “Vas a 6 páginas al día: sube a 10 para terminar en enero”.

### HU-LEC-20 · Ligar un libro a una habilidad (Debe)

*Como Isaac, quiero que un libro de mi carrera cuente para lo que estoy aprendiendo.*

1. **Dado** un libro, **cuando** lo ligo a una habilidad (por ejemplo Machine Learning o Ventas), **entonces** queda como recurso de un tema de su ruta y aparece en ese tema.
2. **Dado** un libro ligado, **cuando** cierro una sesión, **entonces** sus horas suman a la meta semanal de horas de esa habilidad y a las páginas del día.
3. **Dado** un libro ligado, **cuando** creo tarjetas desde sus notas, **entonces** la app propone ese tema como destino (HU-LEC-14).

### HU-LEC-21 · Lectura en la revisión semanal (Debe)

*Como Isaac, quiero revisar mi semana de lectura el domingo, junto con proyectos y habilidades.*

1. **Dado** que es domingo, **cuando** abro la revisión semanal, **entonces** después de las habilidades aparece Lectura con: días en que cumplí el objetivo, páginas y minutos totales, sesiones con resumen, notas tomadas e ideas aplicadas.
2. **Dado** cada indicador, **cuando** se muestra, **entonces** sale en verde o naranja según cumpla, con su tendencia de 13 semanas.
3. **Dado** la revisión, **cuando** llego al final, **entonces** puedo ajustar mi objetivo diario para la semana siguiente.

### HU-LEC-22 · Lectura en Hoy, Historial y Avisos (Debe)

*Como Isaac, quiero que la lectura aparezca en mi día sin ir a buscarla.*

1. **Dado** Hoy, **cuando** lo abro, **entonces** veo el avance del objetivo de hoy (“6 de 10 páginas”) y la Idea para hoy fijada.
2. **Dado** el resumen de noche, **cuando** termina el último bloque, **entonces** aparecen las páginas y minutos del día, los resúmenes escritos y la pregunta “¿La aplicaste?”.
3. **Dado** el historial tipo Flo, **cuando** toco un día, **entonces** veo qué leí, cuánto y mis resúmenes de ese día.
4. **Dado** que a una hora que configuro no he llegado al objetivo, **cuando** pasa, **entonces** llega un recordatorio que puede sonar si lo activo; los libros terminados y las metas logradas solo van a la bandeja.

## Decisiones tomadas

Las 11 reglas quedaron confirmadas el 22 de diciembre de 2026; las historias ya las usan.

| # | Tema | Regla | Historias | Estado |
| --- | --- | --- | --- | --- |
| 1 | Objetivo diario | Uno general de páginas que defines tú, obligatorio y sin valor por defecto; suman todos los libros; se puede cambiar solo para hoy | HU-LEC-04 | Confirmada |
| 2 | Libros a la vez | Máximo 2 en Leyendo; Por leer sin límite | HU-LEC-03 | Confirmada |
| 3 | Formatos | Físico y e-book en páginas; audiolibro en minutos con su propio objetivo diario; el día se cumple con cualquiera de los dos | HU-LEC-01, 04, 09 | Confirmada |
| 4 | Notas rápidas | Texto + tipo (Cita, Idea mía, Pregunta) + página o minuto; foto opcional | HU-LEC-11 | Confirmada |
| 5 | Resumen de la sesión | Obligatorio al cerrar; una línea basta | HU-LEC-12 | Confirmada |
| 6 | Ficha final | Obligatoria para pasar a Terminados: 3 ideas + 1 acción + calificación en libros para estudiar; 1 idea + calificación en libros para disfrutar | HU-LEC-15 | Confirmada |
| 7 | Ideas para hoy | 3 notas cada mañana, prefiriendo las menos vistas; frecuencia ajustable por libro | HU-LEC-16, 18 | Confirmada |
| 8 | Notas a tarjetas | Sí, con un botón; van a los repasos de Aprendizaje ligadas a un tema | HU-LEC-14 | Confirmada |
| 9 | Dejar un libro | Permitido sin culpa; queda como Dejado y no baja ningún indicador | HU-LEC-06 | Confirmada |
| 10 | Meta de libros | Sin meta anual; meta opcional de libros por mes o trimestre, con las páginas diarias que necesitas calculadas por el código | HU-LEC-05 | Confirmada |
| 11 | Enlace con Aprendizaje | Un libro se liga a una habilidad: es recurso de un tema y sus horas suman a la meta semanal | HU-LEC-20 | Confirmada |

**Supuestos míos que puedes cambiar:** los tres tipos de nota, las 3 Ideas para hoy por mañana, que la lectura vaya después de las habilidades en la revisión del domingo y que “¿La aplicaste?” sea opcional.
