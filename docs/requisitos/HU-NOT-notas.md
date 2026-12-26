# Life OS · Historias de usuario · Notas transversales

22 dic 2026 · Isaac Cano y Pablo Rodríguez

## Cómo leer este documento

Notas transversales tiene 20 historias en 5 épicas: una sola nota sirve para cualquier sección y se pega a lo que la originó.

- **Modelo.** Una nota tiene texto, fecha y hora, etiquetas opcionales y cero o más enlaces a objetos: sesión o ejercicio de Gimnasio, tarea o proyecto, tema o tarjeta de Aprendizaje, libro, o el día. Sin enlace, la nota queda en la bandeja.
- **Lo que ya existe se reutiliza.** Las notas de lectura con tipo y página (Lectura) y las tarjetas FSRS (Aprendizaje) son notas con campos extra; no se crea un segundo sistema.
- **Qué se mide.** Solo conteos que calcula el código: notas por día, notas sin clasificar en la bandeja, notas convertidas en tarea o tarjeta. Sin rachas ni puntos.
- **Reglas.** La app sugiere, tú decides: la IA solo propone etiquetas, enlaces o conversiones y nada se aplica sin tu toque. No hay etiquetas ni carpetas fijas; todo se crea en el primer uso y se edita.
- **Prioridad.** (Debe) entra en el MVP; (Debería) entra si alcanza el tiempo.

## Épica 1 · Capturar notas

### HU-NOT-01 · Nota rápida desde cualquier pantalla (Debe)

*Como Isaac, quiero escribir una nota en dos toques desde cualquier pantalla, para no perder una idea mientras hago otra cosa.*

1. **Dado** que estoy en cualquier pantalla, **cuando** toco el botón más y elijo Nota, **entonces** se abre un campo de texto con el teclado listo.
2. **Dado** que escribí algo, **cuando** toco Guardar, **entonces** la nota queda con fecha y hora y se enlaza sola a la pantalla donde estaba (el libro, la tarea, el tema o el día).
3. **Dado** que guardé la nota, **cuando** vuelvo, **entonces** sigo en la misma pantalla sin perder lo que hacía.

### HU-NOT-02 · Nota dentro de un bloque en curso (Debe)

*Como Isaac, quiero anotar algo mientras un bloque está en marcha, para que la nota quede pegada a esa sesión.*

1. **Dado** que tengo abierta una sesión de Gimnasio, **cuando** agrego una nota en un ejercicio, **entonces** queda enlazada a ese ejercicio y a esa sesión.
2. **Dado** que estoy en un bloque de Proyectos, Aprendizaje o Lectura, **cuando** agrego una nota, **entonces** queda enlazada a la tarea, el tema o el libro del bloque.
3. **Dado** que es una nota de Lectura, **cuando** la guardo, **entonces** usa el formato ya definido con tipo y página, sin campos nuevos.

### HU-NOT-03 · Nota del día desde Hoy (Debe)

*Como Isaac, quiero dejar una nota en Hoy que no sea de ningún bloque, para registrar cómo va mi día.*

1. **Dado** que estoy en Hoy, **cuando** creo una nota sin tocar un bloque, **entonces** queda enlazada al día y aparece en la línea de tiempo a la hora en que la escribí.
2. **Dado** que la nota está en la línea, **cuando** la toco, **entonces** puedo editarla o borrarla.

### HU-NOT-04 · Nota por voz (Debería)

*Como Isaac, quiero dictar una nota, para capturar ideas cuando tengo las manos ocupadas, por ejemplo entre series.*

1. **Dado** que abro una nota, **cuando** mantengo presionado el micrófono y hablo, **entonces** el texto dictado aparece en el campo para revisarlo.
2. **Dado** que el dictado falló o no hay internet, **cuando** suelto el botón, **entonces** la app me lo dice y deja el campo para escribir.

### HU-NOT-05 · Foto como nota (Debería)

*Como Isaac, quiero adjuntar una foto a una nota, para guardar un tablero, una página o una máquina del gimnasio.*

1. **Dado** que estoy creando una nota, **cuando** toco Cámara o Galería, **entonces** la foto queda dentro de la nota con un texto opcional.
2. **Dado** que la nota tiene foto, **cuando** la abro, **entonces** veo la foto en grande y puedo quitarla.

## Épica 2 · Bandeja y organización

### HU-NOT-06 · Bandeja de notas sin clasificar (Debe)

*Como Isaac, quiero ver en un solo lugar las notas que no están enlazadas a nada, para ordenarlas cuando tenga tiempo.*

1. **Dado** que guardé notas sin enlace, **cuando** abro Notas, **entonces** arriba sale la Bandeja con el número de notas sin clasificar, de la más nueva a la más vieja.
2. **Dado** que estoy en la Bandeja, **cuando** deslizo una nota, **entonces** puedo enlazarla, etiquetarla, convertirla o archivarla.
3. **Dado** que la Bandeja está vacía, **cuando** la abro, **entonces** dice Todo ordenado, sin felicitaciones ni puntos.

### HU-NOT-07 · Sugerencia de enlace y etiqueta (Debe)

*Como Isaac, quiero que la app me proponga a qué objeto y con qué etiqueta va una nota, para ordenar rápido sin escribir.*

1. **Dado** que una nota está en la Bandeja, **cuando** la abro, **entonces** veo hasta 3 enlaces propuestos (por ejemplo, el libro que leía a esa hora o la tarea con palabras parecidas) y hasta 3 etiquetas propuestas.
2. **Dado** que veo las propuestas, **cuando** toco una, **entonces** se aplica; si no toco ninguna, la nota queda igual.
3. **Dado** que la IA no está disponible, **cuando** abro la nota, **entonces** solo veo la propuesta por hora (el bloque que estaba en curso).

### HU-NOT-08 · Etiquetas propias (Debe)

*Como Isaac, quiero crear mis propias etiquetas, para agrupar notas a mi manera, por ejemplo #idea-negocio o #duda.*

1. **Dado** que escribo # en una nota, **cuando** sigo escribiendo, **entonces** veo mis etiquetas que coinciden y la opción Crear etiqueta.
2. **Dado** que voy a Ajustes de notas, **cuando** abro Etiquetas, **entonces** puedo renombrar, unir o borrar cada etiqueta, y el cambio se aplica a todas sus notas.
3. **Dado** que es el primer uso, **cuando** abro Etiquetas, **entonces** la lista está vacía: no hay etiquetas de fábrica.

### HU-NOT-09 · Fijar y archivar (Debería)

*Como Isaac, quiero fijar las notas importantes y archivar las que ya no uso, para que la lista no crezca sin control.*

1. **Dado** que tengo una nota, **cuando** la fijo, **entonces** sale arriba en Notas y en el objeto al que está enlazada.
2. **Dado** que archivo una nota, **cuando** vuelvo a la lista, **entonces** ya no sale, pero sigue en la búsqueda con el filtro Archivadas.

## Épica 3 · Encontrar y conectar

### HU-NOT-10 · Búsqueda global (Debe)

*Como Isaac, quiero buscar una palabra en todas mis notas de todas las secciones, para encontrar algo sin recordar dónde lo anoté.*

1. **Dado** que abro Buscar, **cuando** escribo al menos 2 letras, **entonces** veo notas, tareas, temas, tarjetas y libros que coinciden, agrupados por sección.
2. **Dado** que veo los resultados, **cuando** filtro por sección, etiqueta o rango de fechas, **entonces** la lista se reduce en el momento.
3. **Dado** que no hay internet, **cuando** busco, **entonces** la búsqueda funciona igual sobre los datos guardados en el teléfono.

### HU-NOT-11 · Notas de un objeto (Debe)

*Como Isaac, quiero ver todas las notas de un libro, una tarea, un tema o un ejercicio en su propia pantalla, para tener el contexto junto.*

1. **Dado** que abro un objeto, **cuando** voy a su pestaña Notas, **entonces** veo sus notas de la más nueva a la más vieja, con las fijadas arriba.
2. **Dado** que es un ejercicio de Gimnasio, **cuando** abro sus notas, **entonces** veo las de todas las sesiones con la fecha de cada una, por ejemplo “subir el asiento un punto”.

### HU-NOT-12 · Enlazar una nota a varios objetos (Debe)

*Como Isaac, quiero que una nota se enlace a más de un objeto, para conectar por ejemplo una idea de un libro con un proyecto.*

1. **Dado** que edito una nota, **cuando** escribo @ y parte de un nombre, **entonces** veo objetos de todas las secciones y al elegir uno queda enlazado.
2. **Dado** que una nota tiene varios enlaces, **cuando** abro cualquiera de esos objetos, **entonces** la nota aparece en sus notas.
3. **Dado** que borro un objeto, **cuando** sus notas tienen otros enlaces, **entonces** las notas se quedan; si no tienen otro, vuelven a la Bandeja.

### HU-NOT-13 · Enlaces entre notas (Debería)

*Como Isaac, quiero enlazar una nota con otra, para seguir una idea que se fue armando en varios días.*

1. **Dado** que edito una nota, **cuando** escribo \[\[ y parte del texto de otra nota, **entonces** puedo enlazarlas.
2. **Dado** que una nota está enlazada desde otras, **cuando** la abro, **entonces** abajo veo la lista “Mencionada en”.

## Épica 4 · Convertir notas en acción

### HU-NOT-14 · Convertir nota en tarea (Debe)

*Como Isaac, quiero convertir una nota en tarea de un proyecto, para que una idea no se quede solo escrita.*

1. **Dado** que abro una nota, **cuando** toco Convertir en tarea, **entonces** elijo el proyecto y la columna, y el texto de la nota llena el título de la tarea.
2. **Dado** que se creó la tarea, **cuando** vuelvo a la nota, **entonces** la nota sigue y muestra el enlace a la tarea.
3. **Dado** que el proyecto ya está en su límite de tareas en curso, **cuando** convierto, **entonces** la tarea entra en Pendientes y no en curso.

### HU-NOT-15 · Convertir nota en tarjeta de repaso (Debe)

*Como Isaac, quiero convertir una nota en tarjeta de Aprendizaje, para repasarla con el mismo sistema FSRS.*

1. **Dado** que abro una nota, **cuando** toco Convertir en tarjeta, **entonces** elijo el tema y la app separa pregunta y respuesta; puedo editar ambas antes de guardar.
2. **Dado** que la IA propone la pregunta, **cuando** no la acepto, **entonces** escribo la mía; nada se guarda sin mi toque.
3. **Dado** que se creó la tarjeta, **cuando** llega su repaso, **entonces** sigue las mismas reglas de Aprendizaje, sin un sistema aparte.

### HU-NOT-16 · Convertir nota en bloque del calendario (Debería)

*Como Isaac, quiero pasar una nota a un bloque en Hoy o en otro día, para darle tiempo a algo que anoté.*

1. **Dado** que abro una nota, **cuando** toco Agendar, **entonces** veo los huecos libres de los próximos 7 días y elijo uno.
2. **Dado** que agendé la nota, **cuando** llega el bloque, **entonces** al tocarlo se abre la nota.

### HU-NOT-17 · Ideas de una semana (Debería)

*Como Isaac, quiero que la app me muestre las notas con etiquetas tipo idea que no he convertido, para decidir qué hago con ellas.*

1. **Dado** que es la revisión del domingo, **cuando** abro Notas, **entonces** veo las notas de la semana sin convertir ni archivar, con los botones Tarea, Tarjeta, Archivar y Dejar.
2. **Dado** que toco Dejar, **cuando** pasa la semana, **entonces** no me la vuelve a mostrar hasta que la edite.

## Épica 5 · Notas en el día y el historial

### HU-NOT-18 · Notas en el resumen de noche (Debe)

*Como Isaac, quiero ver en el resumen de noche las notas que escribí hoy, para cerrar el día con lo que se me ocurrió.*

1. **Dado** que se abre el resumen de noche, **cuando** hay notas de hoy, **entonces** sale una tarjeta Notas de hoy con su número y las 3 más recientes.
2. **Dado** que hay notas de hoy en la Bandeja, **cuando** veo la tarjeta, **entonces** dice cuántas faltan por ordenar y puedo abrir la Bandeja, sin obligación.
3. **Dado** que quiero escribir algo del día, **cuando** toco Agregar nota del día, **entonces** se guarda enlazada al día.

### HU-NOT-19 · Notas en el Historial (Debe)

*Como Isaac, quiero ver las notas de un día pasado en el Historial, para recordar qué pensaba ese día.*

1. **Dado** que abro un día en el Historial, **cuando** reviso su línea de tiempo, **entonces** cada nota sale a su hora, con el color del área de su primer enlace o en gris si es del día.
2. **Dado** que estoy en la vista de mes, **cuando** filtro por Notas, **entonces** los días con notas muestran un punto.

### HU-NOT-20 · Editar y borrar con seguridad (Debe)

*Como Isaac, quiero corregir o borrar una nota sin perderla por error, para mantener mis notas limpias.*

1. **Dado** que edito una nota, **cuando** salgo, **entonces** se guarda sola y conserva su fecha original con una marca Editada.
2. **Dado** que borro una nota, **cuando** confirmo, **entonces** pasa a Borradas por 30 días y desde ahí puedo restaurarla.
3. **Dado** que la nota es de Lectura o una tarjeta, **cuando** la borro, **entonces** la app me avisa qué se pierde (la tarjeta y su historial de repasos) antes de confirmar.

## Decisiones

Las 8 decisiones quedaron confirmadas el 26 de diciembre de 2026 (la 6 cambió: nota a bloque entra al MVP, ver decisiones.md).

| # | Tema | Regla | Historias | Estado |
| --- | --- | --- | --- | --- |
| 1 | Enlace automático | Una nota creada dentro de una pantalla o bloque se enlaza sola a ese objeto; desde el botón más general va a la Bandeja | HU-NOT-01, 02, 06 | Confirmada (26 dic) |
| 2 | Varios enlaces | Una nota puede enlazarse a varios objetos de cualquier sección | HU-NOT-12 | Confirmada (26 dic) |
| 3 | Reutilizar Lectura y tarjetas | Las notas de lectura (tipo y página) y las tarjetas FSRS son notas con campos extra, sin sistema aparte | HU-NOT-02, 15 | Confirmada (26 dic) |
| 4 | Etiquetas | Solo etiquetas que creas tú, sin carpetas ni etiquetas de fábrica | HU-NOT-08 | Confirmada (26 dic) |
| 5 | Sugerencias de IA | Hasta 3 enlaces y 3 etiquetas propuestos; nada se aplica sin tu toque | HU-NOT-07, 15 | Confirmada (26 dic) |
| 6 | Conversiones en MVP | Nota a tarea y nota a tarjeta en el MVP; nota a bloque del calendario después | HU-NOT-14, 15, 16 | Cambiada (26 dic): nota a bloque también entra al MVP |
| 7 | Resumen de noche | Tarjeta Notas de hoy con las 3 más recientes y las pendientes de ordenar, sin obligación | HU-NOT-18 | Confirmada (26 dic) |
| 8 | Borrado | Las notas borradas quedan 30 días en Borradas antes de eliminarse | HU-NOT-20 | Confirmada (26 dic) |

Voz y foto (HU-NOT-04, 05) y enlaces entre notas (HU-NOT-13) quedan como (Debería): entran si alcanza el tiempo del MVP.
