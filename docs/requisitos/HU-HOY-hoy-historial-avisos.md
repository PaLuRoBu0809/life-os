# Life OS · Historias de usuario · Hoy, Historial y Avisos

22 dic 2026 · Isaac Cano y Pablo Rodríguez

## Cómo leer este documento

Estas 24 historias conectan Gimnasio, Proyectos, Aprendizaje y Lectura en un solo día: lo organizas en la mañana, lo vives en la línea de tiempo, se cierra solo en la noche y queda en el Historial. Siguen el formato de los otros módulos (Dado / Cuando / Entonces) y están listas para pasar a `docs/requisitos/RF-HOY.md`.

**El día tiene tres momentos:**

1. **Mañana · Organiza tu día.** Sale una sola vez al primer uso del día: cómo llegas, revisar el plan, elegir el foco y Comenzar mi día.
2. **Durante el día · Hoy en vivo.** Línea de tiempo estilo Flo con los bloques de cada sección y los eventos de Google Calendar; cada bloque abre su herramienta.
3. **Noche · Descansa.** Al terminar el último bloque, o a la hora de cierre que elijas, Hoy pasa solo al resumen del día. De noche no se planifica.

**Reglas que cumplen todas las historias:**

1. **La app sugiere, tú decides.** Nunca crea, mueve ni borra un bloque por su cuenta.
2. **Solo suenan los recordatorios.** Logros, resúmenes y alertas de progreso van a la bandeja de Avisos.
3. **Todo se configura.** Horas, límites y avisos tienen valores iniciales que puedes cambiar; nada es rígido.
4. **Constancia sin rachas.** El cumplimiento se mide en % de los últimos 28 días (ADR 0010).
5. **Los números los calcula el código.** La IA solo propone y redacta.

Las historias con **(Debe)** van en la primera versión; las de **(Debería)** pueden esperar.

## Épica 1 · Organiza tu día en la mañana

El primer uso del día abre un recorrido corto que junta lo que toca hoy en todas las secciones; al tocar Comenzar mi día no vuelve a salir.

### HU-HOY-01 · Aparece una sola vez en la mañana (Debe)

*Como Isaac, quiero que la app me reciba con mi día listo para revisar, sin tener que buscarlo.*

1. **Dado** el primer uso del día antes de las 12:00 m, **cuando** abro la app, **entonces** aparece Organiza tu día completo, en 4 pasos.
2. **Dado** el primer uso del día después de las 12:00 m, **cuando** abro la app, **entonces** aparece la versión corta de un solo paso: revisar lo que queda y comenzar.
3. **Dado** que ya toqué Comenzar mi día, **cuando** vuelvo a abrir la app ese día, **entonces** voy directo a Hoy.
4. **Dado** Ajustes, **cuando** cambio la hora límite de la versión completa, **entonces** se usa la nueva hora desde el día siguiente.

### HU-HOY-02 · Paso 1: cómo llegas (Debe)

*Como Isaac, quiero decir cómo me siento antes de planear, para que el plan sea realista.*

1. **Dado** el paso 1, **cuando** lo veo, **entonces** elijo mi energía (baja, normal o alta) y, si quiero, cuánto dormí.
2. **Dado** energía baja, **cuando** paso al plan, **entonces** la app lo indica arriba y sugiere qué bloque mover o acortar, sin hacerlo sola.
3. **Dado** que tengo prisa, **cuando** toco Saltar, **entonces** paso al plan sin responder.

### HU-HOY-03 · Paso 2: revisar el plan (Debe)

*Como Isaac, quiero ver en un solo lugar todo lo que toca hoy en todas mis áreas.*

1. **Dado** el paso 2, **cuando** lo veo, **entonces** aparecen en orden de hora los bloques de hoy: Gimnasio según el ciclo, Proyectos, Aprendizaje y Lectura, más los eventos de Google Calendar.
2. **Dado** repasos pendientes, **cuando** veo el plan, **entonces** aparece “Repasos · 12 tarjetas · 8 min” con un botón para ponerlo en un hueco.
3. **Dado** mis notas de lectura, **cuando** veo el plan, **entonces** aparecen las 3 Ideas para hoy y puedo fijar una (HU-LEC-16).
4. **Dado** un bloque, **cuando** lo toco, **entonces** puedo moverlo, acortarlo o quitarlo de hoy.

### HU-HOY-04 · Sugerencias para los huecos libres (Debe)

*Como Isaac, quiero que la app me proponga qué hacer en mis huecos, según lo que va atrasado.*

1. **Dado** un hueco libre de 30 minutos o más, **cuando** veo el plan, **entonces** la app propone una cosa para ese hueco, con el motivo en una línea.
2. **Dado** las sugerencias, **cuando** la app las elige, **entonces** prioriza: la tarea con estrella del proyecto que va atrasado, el tema prioritario de una habilidad bajo su meta semanal y la lectura si no has llegado al objetivo.
3. **Dado** una sugerencia, **cuando** toco Aceptar, **entonces** se crea el bloque; **cuando** toco Otra, la app propone la siguiente.
4. **Dado** que no acepto ninguna, **cuando** sigo, **entonces** el hueco queda libre.

### HU-HOY-05 · Paso 3: elegir el foco (Debe)

*Como Isaac, quiero marcar lo más importante del día, para no perderlo entre todo lo demás.*

1. **Dado** el paso 3, **cuando** lo veo, **entonces** elijo un bloque como foco del día; la app propone el que más empuja una meta en riesgo.
2. **Dado** el foco elegido, **cuando** comienzo el día, **entonces** ese bloque se ve destacado en Hoy y es el primero que pregunta en el resumen de noche.

### HU-HOY-06 · Paso 4: comenzar mi día (Debe)

*Como Isaac, quiero confirmar el plan con un toque y empezar.*

1. **Dado** el paso 4, **cuando** lo veo, **entonces** aparece el resumen del plan: número de bloques, horas por área y el foco.
2. **Dado** el resumen, **cuando** toco Comenzar mi día, **entonces** voy a Hoy y se programan los recordatorios del día (HU-HOY-18).

## Épica 2 · Hoy en vivo, la línea de tiempo

Hoy es la pantalla principal: una línea de tiempo del día donde cada bloque tiene el color de su área y abre su herramienta.

### HU-HOY-07 · Ver el día como línea de tiempo (Debe)

*Como Isaac, quiero ver mi día de un vistazo, con lo que viene y lo que ya pasó.*

1. **Dado** Hoy, **cuando** lo abro, **entonces** veo los bloques en orden de hora, con el color de su área, su duración y una marca de “ahora” que avanza.
2. **Dado** un bloque terminado, **cuando** lo veo, **entonces** muestra su resultado corto (“14 páginas”, “6 de 6 series”, “Sí, te acercó”).
3. **Dado** un evento de Google Calendar, **cuando** lo veo, **entonces** aparece en gris con el icono de Google y no se puede abrir como herramienta.
4. **Dado** el foco del día, **cuando** veo la línea, **entonces** ese bloque aparece destacado.

### HU-HOY-08 · Abrir el bloque y su herramienta (Debe)

*Como Isaac, quiero tocar un bloque y llegar directo a lo que tengo que hacer.*

1. **Dado** un bloque de Gimnasio, **cuando** lo toco, **entonces** se abre la sesión de la rutina del día.
2. **Dado** un bloque de Proyectos, Aprendizaje o Lectura, **cuando** lo toco, **entonces** se abre su bloque con la tarea, el tema o el libro listos.
3. **Dado** un bloque cerrado, **cuando** lo toco, **entonces** veo lo que registré y puedo corregirlo.

### HU-HOY-09 · Huecos libres durante el día (Debe)

*Como Isaac, quiero aprovechar un hueco que se abre a mitad del día.*

1. **Dado** un hueco de 30 minutos o más, **cuando** lo veo en la línea, **entonces** aparece como “Libre · 45 min” con una sugerencia (HU-HOY-04).
2. **Dado** un hueco, **cuando** lo toco, **entonces** puedo crear un bloque de cualquier área o dejarlo libre.

### HU-HOY-10 · Mover y ajustar bloques (Debe)

*Como Isaac, quiero reacomodar mi día cuando algo cambia.*

1. **Dado** un bloque, **cuando** lo mantengo presionado, **entonces** lo arrastro a otra hora o cambio su duración.
2. **Dado** un bloque que no voy a hacer, **cuando** toco Pasar a otro día, **entonces** elijo el día o lo devuelvo a su sección sin fecha.
3. **Dado** un bloque de gimnasio que no haré, **cuando** lo quito, **entonces** se abren las opciones de día perdido del ciclo (HU-GYM correspondientes).

### HU-HOY-11 · Bloques que se cruzan (Debe)

*Como Isaac, quiero enterarme cuando dos cosas chocan, sin que la app decida por mí.*

1. **Dado** que creo o muevo un bloque sobre otro, o que entra un evento de Google Calendar a esa hora, **cuando** se cruzan, **entonces** ambos se marcan en naranja y la app propone moverlo al siguiente hueco libre.
2. **Dado** la propuesta, **cuando** la acepto, **entonces** se mueve; **cuando** la ignoro, **entonces** ambos quedan como están. La app nunca mueve nada sola.

### HU-HOY-12 · Registro rápido desde Hoy (Debería)

*Como Isaac, quiero registrar algo que hice fuera de un bloque sin salir de Hoy.*

1. **Dado** Hoy, **cuando** toco +, **entonces** elijo: tarea rápida, lectura, sesión de gimnasio o nota.
2. **Dado** lo que registro, **cuando** lo guardo, **entonces** aparece en la línea a la hora en que lo hice y suma a su sección.

## Épica 3 · Cierre del día y resumen de noche

El día se cierra solo y te muestra lo que lograste; la noche es para descansar, no para planear.

### HU-HOY-13 · El día se cierra solo (Debe)

*Como Isaac, quiero que la app me diga cuándo terminar, para no seguir trabajando sin fin.*

1. **Dado** el último bloque del día, **cuando** lo cierro, **entonces** Hoy pasa al resumen de noche.
2. **Dado** que no quedan bloques o los dejo abiertos, **cuando** llega mi hora de cierre (9:00 pm por defecto, configurable), **entonces** Hoy pasa al resumen de noche; gana lo que ocurra primero.
3. **Dado** el resumen de noche, **cuando** quiero registrar algo más, **entonces** puedo hacerlo, pero la app no ofrece planear el día siguiente.

### HU-HOY-14 · Resumen de noche: Descansa (Debe)

*Como Isaac, quiero ver en una pantalla qué hice hoy en cada área.*

1. **Dado** el resumen, **cuando** lo abro, **entonces** veo arriba el foco del día y si lo cumplí.
2. **Dado** cada área con actividad, **cuando** veo el resumen, **entonces** aparece una tarjeta corta: Gimnasio (rutina, series, mejor marca), Proyectos (horas profundas y tareas cerradas), Aprendizaje (horas, temas que subieron, tarjetas repasadas) y Lectura (páginas o minutos y resúmenes).
3. **Dado** una Idea para hoy fijada, **cuando** veo el resumen, **entonces** la app pregunta ¿La aplicaste? (HU-LEC-17).
4. **Dado** el resumen, **cuando** lo termino de ver, **entonces** la pantalla dice Descansa y no muestra pendientes de mañana.

### HU-HOY-15 · Bloques sin cerrar en el resumen (Debe)

*Como Isaac, quiero cerrar lo que quedó abierto sin que me castigue.*

1. **Dado** bloques sin cerrar, **cuando** veo el resumen, **entonces** aparecen arriba con un botón Cerrar que abre su cierre corto.
2. **Dado** un bloque sin cerrar al día siguiente, **cuando** pasa la medianoche, **entonces** se guarda como “sin cerrar”: cuenta su duración planeada donde la sección lo permita (Proyectos, Aprendizaje) y no cuenta páginas en Lectura.

## Épica 4 · Historial por mes y por día

El Historial muestra el mes con cada día coloreado según cuánto cumpliste, y al tocar un día ves todo lo que hiciste.

### HU-HOY-16 · Vista de mes (Debe)

*Como Isaac, quiero ver mi mes de un vistazo, para notar patrones sin leer números.*

1. **Dado** Historial, **cuando** lo abro, **entonces** veo el mes actual como calendario y cada día tiene un color según el % de bloques cumplidos: tres tonos de verde, gris si no hubo plan.
2. **Dado** el mes, **cuando** lo veo, **entonces** arriba aparece la constancia de los últimos 28 días, sin rachas.
3. **Dado** un filtro de área (Gimnasio, Proyectos, Aprendizaje o Lectura), **cuando** lo elijo, **entonces** los colores muestran solo esa área.
4. **Dado** el mes, **cuando** deslizo, **entonces** paso al mes anterior o siguiente.

### HU-HOY-17 · Detalle de un día (Debe)

*Como Isaac, quiero abrir un día pasado y ver qué hice en cada área.*

1. **Dado** un día del mes, **cuando** lo toco, **entonces** veo su línea de tiempo con los bloques que hice, los que no y sus resultados.
2. **Dado** el detalle, **cuando** lo veo, **entonces** aparecen cómo llegué, el foco, el resumen de noche y las notas o resúmenes que escribí ese día.
3. **Dado** un bloque de ese día, **cuando** lo toco, **entonces** veo su registro completo y puedo corregirlo.

## Épica 5 · Avisos y bandeja

Solo los recordatorios suenan, con límites que tú configuras; todo lo demás espera en la bandeja.

### HU-HOY-18 · Recordatorios que suenan (Debe)

*Como Isaac, quiero que la app me avise justo antes de lo que toca, sin llenarme de notificaciones.*

1. **Dado** un bloque del día, **cuando** faltan 5 minutos (configurable), **entonces** suena un recordatorio con el nombre del bloque y un botón Abrir.
2. **Dado** repasos pendientes o el objetivo de lectura sin cumplir, **cuando** llega la hora que configuré para cada uno, **entonces** suena su recordatorio.
3. **Dado** que ya sonaron 5 recordatorios hoy (límite configurable), **cuando** toca otro, **entonces** va a la bandeja en silencio.
4. **Dado** mis horas de silencio (10:00 pm a 6:00 am por defecto, configurables), **cuando** cae un recordatorio en ese rango, **entonces** no suena y va a la bandeja.

### HU-HOY-19 · Bandeja de avisos (Debe)

*Como Isaac, quiero ver en un solo lugar las alertas y logros, cuando yo quiera.*

1. **Dado** la bandeja, **cuando** la abro, **entonces** veo los avisos agrupados en Para actuar (resultado clave en riesgo, bloqueo de 5 días, habilidad sin bloques, repasos atrasados) y Logros y resúmenes (mejor marca, libro terminado, meta lograda).
2. **Dado** un aviso Para actuar, **cuando** lo toco, **entonces** voy directo a la pantalla donde se resuelve.
3. **Dado** un aviso, **cuando** lo deslizo, **entonces** lo marco como visto; los vistos se borran a los 30 días.
4. **Dado** avisos nuevos, **cuando** veo Hoy, **entonces** el icono de la bandeja muestra cuántos hay, sin sonar.

### HU-HOY-20 · Ajustes de avisos (Debe)

*Como Isaac, quiero decidir qué me avisa y cómo, porque nada debe ser rígido.*

1. **Dado** Ajustes de avisos, **cuando** lo abro, **entonces** puedo activar o apagar cada tipo de recordatorio y cambiar su anticipación, el límite diario y las horas de silencio.
2. **Dado** un tipo de aviso de la bandeja, **cuando** lo apago, **entonces** deja de generarse.
3. **Dado** un cambio, **cuando** lo guardo, **entonces** aplica desde ese momento.

## Épica 6 · Google Calendar

Tus eventos de Google entran a Hoy como tiempo ocupado, y tus bloques de Life OS se copian a un calendario propio en Google; editar en las dos direcciones queda para después del MVP.

### HU-HOY-21 · Conectar mi cuenta de Google (Debe)

*Como Isaac, quiero conectar Google Calendar una vez y olvidarme.*

1. **Dado** Ajustes, **cuando** toco Conectar Google Calendar, **entonces** inicio sesión con Google y acepto los permisos en la pantalla de Google.
2. **Dado** la conexión, **cuando** termina, **entonces** elijo qué calendarios de Google leer (por ejemplo Personal y Universidad).
3. **Dado** que quiero dejar de usarlo, **cuando** toco Desconectar, **entonces** los eventos de Google salen de Hoy y Life OS deja de escribir en Google.

### HU-HOY-22 · Eventos de Google en Hoy (Debe)

*Como Isaac, quiero ver mis clases y citas de Google en mi línea de tiempo, para planear alrededor de ellas.*

1. **Dado** los calendarios elegidos, **cuando** abro Hoy u Organiza tu día, **entonces** sus eventos aparecen en gris, con hora y título.
2. **Dado** un evento de Google, **cuando** la app calcula los huecos, **entonces** ese tiempo cuenta como ocupado.
3. **Dado** un evento que cambia en Google, **cuando** ocurre, **entonces** Hoy se actualiza solo: la app pide a Google solo los cambios desde la última vez y recibe aviso cuando algo cambia.
4. **Dado** un evento de Google, **cuando** lo toco, **entonces** veo sus datos y un botón para abrirlo en Google Calendar; no se edita desde Life OS.

### HU-HOY-23 · Bloques de Life OS en Google (Debe)

*Como Isaac, quiero ver mis bloques también en Google Calendar, para que otros sepan que estoy ocupado.*

1. **Dado** la conexión, **cuando** la activo, **entonces** Life OS crea en mi cuenta de Google un calendario llamado “Life OS”.
2. **Dado** un bloque que creo, muevo o borro en Life OS, **cuando** se guarda, **entonces** el cambio se copia a ese calendario de Google.
3. **Dado** un bloque copiado, **cuando** alguien lo ve en Google, **entonces** muestra su título y su área; las notas, cifras y resultados se quedan en Life OS.
4. **Dado** que edito un bloque de Life OS desde Google, **cuando** Life OS lo detecta, **entonces** no aplica el cambio y me avisa en la bandeja que se edita desde Life OS.

### HU-HOY-24 · Sin conexión o error con Google (Debe)

*Como Isaac, quiero que la app siga funcionando si Google falla.*

1. **Dado** que no hay internet o Google no responde, **cuando** abro Hoy, **entonces** veo los últimos eventos guardados con la marca “sin actualizar desde las 7:40 am”.
2. **Dado** que el permiso de Google venció o lo quité, **cuando** la app lo detecta, **entonces** llega un aviso a la bandeja para reconectar; mis bloques de Life OS no se pierden.

## Decisiones tomadas

Las 7 decisiones y las 24 historias quedaron confirmadas el 22 de diciembre de 2026.

| # | Tema | Regla | Historias | Estado |
| --- | --- | --- | --- | --- |
| 1 | Revisar plan | Bloques de todas las secciones en orden de hora, repasos pendientes, 3 Ideas para hoy y sugerencias para los huecos libres | HU-HOY-03, 04 | Confirmada |
| 2 | Cierre del día | Con el último bloque o a la hora de cierre que elijas (9:00 pm por defecto), lo que ocurra primero | HU-HOY-13 | Confirmada |
| 3 | Abrir la app tarde | Organiza tu día completo hasta las 12:00 m; después, versión corta de un paso | HU-HOY-01 | Confirmada |
| 4 | Bloques que se cruzan | La app avisa y propone moverlos; nunca mueve nada sola | HU-HOY-11 | Confirmada |
| 5 | Avisos que suenan | Recordatorio de bloque 5 min antes, repasos y lectura; máximo 5 al día y silencio de 10:00 pm a 6:00 am; todo configurable | HU-HOY-18, 20 | Confirmada |
| 6 | Historial | Vista de mes con cada día coloreado por cumplimiento; al tocar un día, todo lo que hiciste por área | HU-HOY-16, 17 | Confirmada |
| 7 | Google Calendar | Entra en el MVP | HU-HOY-21 a 24 | Confirmada |
| 7b | Sentido de la sincronización | Google → Life OS: eventos de solo lectura como tiempo ocupado. Life OS → Google: copia de los bloques en un calendario propio “Life OS”. Editar en las dos direcciones, después del MVP | HU-HOY-22, 23 | Confirmada |

**Supuestos míos que puedes cambiar:** que “cómo llegas” use energía baja, normal o alta; que un hueco cuente desde 30 minutos; que los avisos vistos se borren a los 30 días; y que los bloques copiados a Google muestren solo título y área.
