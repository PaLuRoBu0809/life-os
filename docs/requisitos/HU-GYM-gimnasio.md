# Life OS · Historias de usuario · Gimnasio

16 dic 2026 · Isaac Cano y Pablo Rodríguez

## Cómo leer este documento

Estas 27 historias describen el apartado de gimnasio tal como lo definimos en los mockups (fila 3, G0–G11). Cada una dice quién, qué y para qué, y sus criterios están en formato Dado / Cuando / Entonces, listos para pasar a `docs/requisitos/RF-FUE.md`.

**Reglas que cumplen todas las historias:**

1. **Sin datos fijos del usuario.** Rutinas, ejercicios, ciclo, medidas y metas se configuran en el primer uso y se editan cuando quieras; nada va escrito en el código.
2. **Los números los calcula el código** (1RM, volumen, % de grasa, proyecciones). La IA solo propone y explica; nunca inventa cifras.
3. **La app sugiere, tú decides.** Toda propuesta (objetivo, camino de una meta, cómo recuperar un día) se puede aceptar, editar o rechazar.
4. **Constancia sin rachas que se reinician.** Se mide como entrenos hechos frente a previstos; un fallo resta una vez y dos seguidos generan aviso.
5. **Registrar es rápido.** Una serie se guarda con pocos toques y con los valores precargados de la última vez.
6. **Cada ejercicio guarda su propio historial**, aunque esté en varias rutinas.
7. **Datos privados.** Todo queda bajo tu cuenta (RLS) y Claude solo lee por MCP de solo lectura (fase posterior).

**Formato de cada historia:** *Como Isaac, quiero…, para…*, seguido de sus criterios numerados. Las historias con **(Debe)** van en la primera versión; las de **(Debería)** pueden esperar.

## Épica 1 · Configuración inicial

La primera vez que entras a Gimnasio, la app te guía en 5 pasos (pantalla G0) y nada queda fijo.

### HU-GYM-01 · Configurar el gimnasio la primera vez (Debe)

*Como Isaac, quiero que la app me guíe la primera vez que entro a Gimnasio, para dejar listos mis datos, rutinas, ciclo y metas sin buscar dónde se hace cada cosa.*

1. **Dado** que nunca configuré el gimnasio, **cuando** abro la pestaña Gimnasio, **entonces** veo el asistente en el paso 1 de 5 con una barra de progreso.
2. **Dado** que estoy en el asistente, **cuando** avanzo, **entonces** los pasos son: 1 datos y fase, 2 rutinas, 3 ciclo, 4 paso inicial del ciclo, 5 metas sugeridas.
3. **Dado** cualquier paso, **cuando** toco Saltar, **entonces** paso al siguiente y ese paso queda marcado como pendiente en Gimnasio → Ajustes.
4. **Dado** que terminé o salté todos los pasos, **cuando** vuelvo a Gimnasio, **entonces** el asistente no aparece otra vez.

### HU-GYM-02 · Registrar mis datos de partida y mi fase (Debe)

*Como Isaac, quiero registrar estatura, peso, cintura, cuello y mi fase, para que la app calcule mi % de grasa y sepa si busco subir, bajar o mantener.*

1. **Dado** el paso 1, **cuando** escribo estatura, peso, cintura y cuello en cm y kg, **entonces** la app calcula el % de grasa estimado con el método de la Marina de EE. UU.
2. **Dado** el paso 1, **cuando** elijo Volumen, Definición o Mantenimiento, **entonces** queda guardada como mi fase actual.
3. **Dado** un dato fuera de rango (por ejemplo estatura menor a 100 cm o mayor a 230 cm), **cuando** intento seguir, **entonces** la app me avisa y no lo guarda.
4. **Dado** que ya configuré, **cuando** cambio la fase en Ajustes, **entonces** la nueva fase aplica desde ese día y el historial anterior se conserva.

## Épica 2 · Rutinas y ejercicios

Una rutina es una plantilla editable; los pesos no se escriben en ella porque salen de tu historial (pantallas G1–G3).

### HU-GYM-03 · Crear y editar rutinas (Debe)

*Como Isaac, quiero crear mis rutinas y cambiarlas cuando quiera, para que la app siga mi plan real y no uno fijo.*

1. **Dado** la pestaña Rutinas, **cuando** toco “+ Nueva rutina”, **entonces** puedo ponerle nombre y agregar ejercicios.
2. **Dado** una rutina, **cuando** la edito, **entonces** puedo cambiar el nombre, reordenar ejercicios arrastrando, quitar ejercicios y cambiar las series de cada uno con − / +.
3. **Dado** que guardo cambios en una rutina, **cuando** la uso después, **entonces** las sesiones nuevas usan la versión nueva y las sesiones pasadas no cambian.
4. **Dado** que borro una rutina, **cuando** confirmo, **entonces** desaparece del ciclo con aviso previo y el historial de sus ejercicios se conserva.
5. **Dado** la lista de rutinas, **cuando** la veo, **entonces** cada una muestra cuántos ejercicios tiene y hace cuánto la hice.

### HU-GYM-04 · Agregar un ejercicio solo con su nombre (Debe)

*Como Isaac, quiero agregar un ejercicio escribiendo su nombre, para no llenar formularios: todos se registran igual (series, peso, reps, descanso).*

1. **Dado** que edito una rutina, **cuando** escribo en el buscador, **entonces** veo los ejercicios que ya existen con su mejor marca y en qué rutina están.
2. **Dado** que el ejercicio no existe, **cuando** toco “Crear”, **entonces** se crea con el nombre escrito, series por defecto 3, descanso objetivo 2:00 y salto de peso 2,5 kg, todos editables.
3. **Dado** un ejercicio nuevo, **cuando** lo creo, **entonces** elijo su grupo muscular principal (pecho, espalda, hombro, bíceps, tríceps, cuádriceps, femoral, glúteo, pantorrilla, abdomen) y, si quiero, uno secundario.
4. **Dado** un ejercicio que ya está en otra rutina, **cuando** lo agrego, **entonces** comparte el mismo historial, el mismo 1RM y el mismo grupo muscular.
5. **Dado** dos nombres casi iguales (“press banca” y “Press de banca”), **cuando** escribo, **entonces** la app me sugiere el existente para no duplicarlo.

### HU-GYM-05 · Descanso objetivo por ejercicio (Debería)

*Como Isaac, quiero definir cuánto descanso entre series en cada ejercicio, para que el cronómetro me avise en el momento correcto.*

1. **Dado** un ejercicio en la rutina, **cuando** edito su descanso objetivo, **entonces** se guarda en minutos y segundos.
2. **Dado** un descanso objetivo apagado, **cuando** descanso, **entonces** el cronómetro cuenta igual pero no vibra.

## Épica 3 · Ciclo de rutinas y calendario

Tus rutinas rotan en un ciclo (hoy: Torso, Pierna, Descanso, Descanso, Pecho y espalda, Brazo, Pierna, Descanso, Descanso = 9 días) y la app lo proyecta sola en el calendario (pantallas G1 y G4).

### HU-GYM-06 · Definir mi ciclo (Debe)

*Como Isaac, quiero ordenar mis rutinas y días de descanso en un ciclo que se repite, para no programar cada semana a mano.*

1. **Dado** la pantalla Editar ciclo, **cuando** agrego pasos, **entonces** cada paso es una rutina o un Descanso, y la misma rutina puede aparecer más de una vez.
2. **Dado** el ciclo, **cuando** reordeno o quito un paso, **entonces** la duración del ciclo se actualiza (por ejemplo “9 días”).
3. **Dado** que guardo el ciclo, **cuando** elijo desde qué paso empiezo hoy, **entonces** la proyección parte de ese paso.
4. **Dado** un ciclo con al menos un paso, **cuando** llega al último, **entonces** vuelve al primero automáticamente.

### HU-GYM-07 · Ver qué me toca hoy y los próximos días (Debe)

*Como Isaac, quiero ver en qué paso del ciclo estoy y qué viene, para prepararme con anticipación.*

1. **Dado** la pestaña Rutinas, **cuando** la abro, **entonces** veo la tira del ciclo con el paso actual resaltado y “Hoy toca: \<rutina> · paso N de M”.
2. **Dado** el ciclo, **cuando** miro el historial o el selector de mes, **entonces** los días futuros aparecen como “previstos” en un tono más claro.
3. **Dado** un día previsto, **cuando** llega ese día y organizo mi mañana, **entonces** el bloque de gimnasio aparece propuesto con la hora de costumbre y lo puedo ajustar.
4. **Dado** un día de Descanso, **cuando** llega, **entonces** el bloque dice “Descanso · día X de Y” y cuenta como cumplido **en el ciclo**; no entra en la constancia de 28 días (decisión de Pablo, 29 dic 2026).

### HU-GYM-08 · Cambiar la rutina de un día (Debería)

*Como Isaac, quiero hacer otra rutina distinta a la que tocaba, para adaptarme a lo que pase ese día.*

1. **Dado** que hoy toca una rutina, **cuando** elijo otra, **entonces** la app pregunta “¿Seguir el ciclo desde esta rutina?” o “¿Solo por hoy?”.
2. **Dado** “Solo por hoy”, **cuando** termino, **entonces** mañana la app vuelve al paso que tocaba.
3. **Dado** “Seguir desde aquí”, **cuando** termino, **entonces** el ciclo continúa desde el paso siguiente a la rutina que hice.

### HU-GYM-09 · Enviar solo lo confirmado al calendario del teléfono (Debería)

*Como Isaac, quiero que a Google Calendar y al reloj llegue solo el entreno del día ya confirmado, para no llenarme de eventos que después se mueven.*

1. **Dado** un día previsto, **cuando** todavía no organicé ese día, **entonces** no se crea ningún evento externo.
2. **Dado** que organizo el día, **cuando** confirmo el bloque de gimnasio, **entonces** se crea el evento con aviso 5 minutos antes.

## Épica 4 · Sesión, series, descanso y objetivo

El corazón del gimnasio es tu método: predecir la próxima sesión, hacerla y comparar real contra objetivo (pantallas G5 y G6).

### HU-GYM-10 · Iniciar la sesión del día (Debe)

*Como Isaac, quiero empezar la sesión desde Hoy o desde Gimnasio, para ver de una vez los ejercicios que me tocan.*

1. **Dado** que hoy toca una rutina, **cuando** toco Empezar (en Gimnasio o en el bloque de Hoy), **entonces** se crea la sesión con los ejercicios de la rutina en su orden.
2. **Dado** la sesión, **cuando** la veo, **entonces** cada ejercicio aparece como hecho, el que sigue o pendiente, con su objetivo de hoy.
3. **Dado** la sesión en curso, **cuando** miro arriba, **entonces** veo el tiempo transcurrido, ejercicios hechos (2 de 6), volumen y el cambio frente a la última vez.
4. **Dado** que agrego o quito un ejercicio durante la sesión, **cuando** termino, **entonces** la app pregunta si guardo ese cambio en la rutina o fue solo por hoy.

### HU-GYM-11 · Registrar una serie en pocos toques (Debe)

*Como Isaac, quiero anotar peso y repeticiones con botones − / +, para registrar sin dejar de entrenar.*

1. **Dado** un ejercicio abierto, **cuando** empiezo una serie, **entonces** peso, reps y RIR vienen precargados con mi objetivo de hoy (o con la última vez si no dejé objetivo).
2. **Dado** la serie, **cuando** registro el peso, **entonces** puedo escribirlo directamente o usar − / + con el incremento que yo configure para ese ejercicio (por ejemplo 2,5 kg en barra, 2 kg en mancuernas, 1 kg en máquina).
3. **Dado** la serie, **cuando** la guardo, **entonces** el **RIR es obligatorio**: elijo cuántas repeticiones me quedaron en reserva (0 = al fallo, 1, 2, 3, 4 o 5+).
4. **Dado** que toco Guardar serie, **cuando** se guarda, **entonces** aparece en la tabla con peso, reps, RIR, descanso y su diferencia frente al objetivo (+2, =, −1) en verde o naranja.
5. **Dado** un error, **cuando** toco una serie guardada, **entonces** la puedo corregir o borrar.

### HU-GYM-12 · Ver lo anterior y mi objetivo antes de cada ejercicio (Debe)

*Como Isaac, quiero ver lo que hice la última vez y el objetivo que me dejé, para saber exactamente qué intentar hoy.*

1. **Dado** un ejercicio abierto, **cuando** lo veo, **entonces** hay dos tarjetas: “Anterior” (fecha y mejor serie) y “Tu objetivo de hoy”.
2. **Dado** un ejercicio que nunca hice, **cuando** lo abro, **entonces** “Anterior” dice “Primera vez” y no hay objetivo.

### HU-GYM-13 · Cronómetro de descanso que cuenta hacia arriba (Debe)

*Como Isaac, quiero saber cuánto descanso de verdad, para no cortar el descanso antes de tiempo ni pasarme sin darme cuenta.*

1. **Dado** que guardo una serie, **cuando** se guarda, **entonces** el cronómetro arranca solo desde 0:00 y cuenta hacia arriba.
2. **Dado** un descanso objetivo, **cuando** el cronómetro lo alcanza, **entonces** el teléfono y el reloj vibran una vez y el cronómetro sigue contando.
3. **Dado** que guardo la siguiente serie, **cuando** se guarda, **entonces** el descanso real queda registrado en la serie anterior.
4. **Dado** que salgo de la app, **cuando** vuelvo, **entonces** el cronómetro muestra el tiempo real transcurrido y una notificación persistente lo muestra mientras tanto.

### HU-GYM-14 · Dejar el objetivo de la próxima vez (Debe)

*Como Isaac, quiero anotar al terminar cada ejercicio lo que intentaré la próxima vez, para progresar poco a poco y no entrenar a ciegas.*

1. **Dado** que termino un ejercicio, **cuando** toco “Terminar ejercicio”, **entonces** la app me pide el objetivo de la próxima vez (peso × reps).
2. **Dado** mi resultado de hoy, **cuando** se abre ese campo, **entonces** la app propone un valor: subir si superé el objetivo, mantener si lo igualé, bajar o mantener si fallé.
3. **Dado** la propuesta, **cuando** la acepto o la cambio, **entonces** queda guardada como “Tu objetivo de hoy” para la próxima sesión de ese ejercicio.
4. **Dado** que lo dejo vacío, **cuando** guardo, **entonces** la próxima vez se precarga lo de la última sesión.

### HU-GYM-15 · 1RM estimado automático (Debe)

*Como Isaac, quiero que la app calcule mi 1RM con mis series normales, para medir mi fuerza sin hacer pruebas de máximo.*

1. **Dado** una serie guardada, **cuando** se calcula, **entonces** el código estima su 1RM teniendo en cuenta el esfuerzo: Epley con las repeticiones posibles, peso × (1 + (reps + RIR) / 30). Así, 50 × 8 con RIR 2 cuenta como 10 reps posibles, y 50 × 8 al fallo cuenta como 8.
2. **Dado** las series del día, **cuando** se calcula el 1RM del ejercicio, **entonces** se toma la serie con el mayor 1RM estimado (normalmente la primera serie de trabajo, hecha en fresco) y la app muestra cuál fue.
3. **Dado** una serie con reps + RIR mayor a 12, **cuando** se calcula, **entonces** se guarda pero no cuenta para el 1RM, porque la estimación pierde precisión.
4. **Dado** un 1RM mayor a mi mejor marca, **cuando** se calcula, **entonces** se registra como récord y aparece en avisos (sin sonar).
5. **Dado** el ejercicio abierto, **cuando** guardo una serie, **entonces** veo “1RM estimado hoy: X kg (±Y vs la última)”.

### HU-GYM-16 · Terminar la sesión con resumen (Debe)

*Como Isaac, quiero un resumen al terminar, para saber cómo me fue sin calcular nada.*

1. **Dado** la sesión, **cuando** toco Terminar, **entonces** veo por ejercicio el resultado frente al objetivo, los récords, el volumen frente a la última vez y los objetivos que dejé.
2. **Dado** ejercicios sin hacer, **cuando** termino, **entonces** la app pregunta si los marco como saltados.
3. **Dado** que termino, **cuando** vuelvo a Hoy, **entonces** el bloque de gimnasio queda hecho con su resumen (“5 de 6 · 1 récord”) y el ciclo avanza un paso.

## Épica 5 · Faltas y recuperación

Si faltas, el ciclo no se salta: al día siguiente la app te ofrece cómo seguir (pantalla G11).

### HU-GYM-17 · Decidir qué hacer si falté un entreno (Debe)

*Como Isaac, quiero que la app me pregunte cómo seguir cuando falto, para no perder entrenos ni reacomodar la semana a mano.*

1. **Dado** que ayer tocaba una rutina y no la hice, **cuando** abro la app y organizo el día, **entonces** veo “Ayer no hiciste \<rutina>” con tres opciones: correr todo un día, hacerla hoy en lugar de un descanso, o saltarla.
2. **Dado** que después venía un descanso, **cuando** veo las opciones, **entonces** la sugerida es “en lugar de un descanso” y la app explica por qué.
3. **Dado** que después venía otro entreno, **cuando** veo las opciones, **entonces** la sugerida es “correr todo un día”.
4. **Dado** que marqué energía baja o una molestia en “Cómo llegas”, **cuando** veo las opciones, **entonces** la sugerida es “saltarla”.
5. **Dado** que falté 3 días o más, **cuando** abro la app, **entonces** la sugerida es retomar el ciclo desde donde quedé, sin recuperar todo.
6. **Dado** cualquier opción elegida, **cuando** confirmo, **entonces** la proyección de los próximos días se recalcula sola.

### HU-GYM-18 · Que la falta cuente justo (Debe)

*Como Isaac, quiero que una falta reste solo una vez y que recuperar cuente, para que la constancia refleje lo que de verdad hice.*

1. **Dado** un entreno faltado, **cuando** se calcula la constancia, **entonces** cuenta una sola vez como no hecho, sin reiniciar ningún contador.
2. **Dado** un entreno recuperado en un descanso, **cuando** se calcula la constancia del ciclo, **entonces** cuenta como hecho.
3. **Dado** dos faltas seguidas, **cuando** abro Hoy, **entonces** veo el aviso “No falles dos veces seguidas”.
4. **Dado** el historial, **cuando** miro el día faltado, **entonces** dice “\<rutina> · no hecha” y, si la recuperé, “→ recuperada el \<día>”.

## Épica 6 · Metas de fuerza, constancia y físico

Tú pones el número y la fecha; el código valida con tus datos y la IA propone el camino por niveles (pantallas G7 y G8).

### HU-GYM-19 · Crear una meta de fuerza por ejercicio (Debe)

*Como Isaac, quiero elegir un ejercicio de mis rutinas y fijarle un 1RM meta con fecha, para saber si mi fuerza avanza al ritmo que quiero.*

1. **Dado** Nueva meta → Fuerza, **cuando** elijo una rutina, **entonces** veo sus ejercicios con su 1RM estimado actual y elijo uno.
2. **Dado** el ejercicio, **cuando** fijo la meta, **entonces** escribo el valor concreto que quiero levantar (por ejemplo 60 kg o 52,5 kg) y la fecha límite en un calendario; la app no limita ninguno de los dos.
3. **Dado** meta y fecha, **cuando** cambian, **entonces** el código calcula lo que necesito por mes y lo compara con mi ritmo de los últimos 3 meses.
4. **Dado** que lo necesario es menor o igual a mi ritmo, **cuando** lo veo, **entonces** aparece en verde “Alcanzable”; si es mayor, en naranja “Ambiciosa” con la fecha en que llegaría a mi ritmo, y puedo guardarla igual.
5. **Dado** varias metas de fuerza, **cuando** las veo en Metas, **entonces** cada ejercicio tiene la suya, con su avance y su aviso, por separado.
6. **Dado** mis metas de fuerza, **cuando** las veo, **entonces** arriba aparece el **total de fuerza**: la suma del 1RM estimado de los ejercicios que yo elija incluir (todos los que tienen meta, o solo algunos), con su cambio en 3 meses.

### HU-GYM-20 · Crear una meta de constancia (Debe)

*Como Isaac, quiero decidir cuántos ciclos completos quiero cumplir antes de una fecha, para medir si voy los días suficientes.*

1. **Dado** Nueva meta → Constancia, **cuando** elijo la fecha, **entonces** la app calcula cuántos ciclos caben hasta ese día (días ÷ duración del ciclo).
2. **Dado** ese máximo, **cuando** ajusto con − / + cuántos ciclos quiero, **entonces** no puedo pasarme del máximo.
3. **Dado** que elijo el máximo, **cuando** lo veo, **entonces** la nota dice que equivale a no faltar nunca hasta esa fecha.
4. **Dado** un ciclo, **cuando** se calcula si fue completo, **entonces** cuentan los entrenos hechos y los recuperados.

### HU-GYM-21 · Crear una meta de físico (Debe)

*Como Isaac, quiero elegir si subo o bajo de peso, el peso meta y la fecha, para que la app me diga si el ritmo es sano.*

1. **Dado** Nueva meta → Físico, **cuando** elijo Subir o Bajar, **entonces** escribo el peso meta concreto (por ejemplo 76 kg) y la fecha límite en un calendario.
2. **Dado** peso meta y fecha, **cuando** cambian, **entonces** el código calcula cuánto debo subir o bajar por mes y lo muestra; yo puedo ajustar ese objetivo mensual si quiero otro ritmo, y la fecha estimada se recalcula.
3. **Dado** Subir con un peso meta menor o igual al actual (o Bajar con uno mayor), **cuando** lo veo, **entonces** aparece un aviso de que la meta no corresponde a la dirección elegida.
4. **Dado** una meta de físico, **cuando** la veo, **entonces** la app no impone un “ritmo sano” por defecto: el ritmo lo decido yo y la app solo muestra cómo cambian mi masa magra y mi grasa mientras avanzo.

### HU-GYM-22 · Camino propuesto por niveles (Debe)

*Como Isaac, quiero que la IA me proponga metas intermedias, para que lo que hago cada día esté conectado con la meta grande.*

1. **Dado** una meta con valor concreto y fecha, **cuando** se calcula, **entonces** el código estima las metas intermedias en los niveles que caben en el plazo (semestral, trimestral, mensual, semanal, diaria) y la IA lo redacta.
2. **Dado** el camino estimado, **cuando** lo veo, **entonces** cada nivel es un valor concreto (“59 kg al 31 de marzo”), no un incremento.
3. **Dado** el camino, **cuando** quiero marcar mi propio ritmo, **entonces** edito cualquier nivel a mano y los niveles siguientes se recalculan a partir de lo que puse.
4. **Dado** que cambio la meta o la fecha, **cuando** ya había editado niveles, **entonces** la app me pregunta si conserva mis valores o recalcula todo.
5. **Dado** una meta de fuerza guardada, **cuando** llega la sesión de ese ejercicio, **entonces** la meta diaria es mi objetivo de sesión.
6. **Dado** una meta guardada, **cuando** quiero, **entonces** la puedo editar, pausar o cerrar, y su historial se conserva.

## Épica 7 · Progreso, físico y medidas

La pestaña Progreso responde tres preguntas con datos: ¿estoy más fuerte?, ¿voy lo suficiente?, ¿qué parte de mi peso cambia? (pantallas G9 y G10).

### HU-GYM-23 · Ver mi progreso de fuerza y volumen (Debe)

*Como Isaac, quiero ver la curva del 1RM de cada ejercicio y el volumen por ciclo, para saber si progreso o me estanqué.*

1. **Dado** la pestaña Progreso, **cuando** elijo un ejercicio, **entonces** veo su 1RM estimado actual (con RIR), el cambio en 3 meses y la curva.
2. **Dado** la pestaña Progreso, **cuando** la abro, **entonces** arriba veo el total de fuerza de los ejercicios que elegí incluir y su curva.
3. **Dado** un ejercicio sin subir en 3 sesiones seguidas, **cuando** lo veo, **entonces** aparece marcado como “estancado” y llega un aviso a la bandeja.
4. **Dado** los ciclos completados, **cuando** veo el volumen, **entonces** aparece una barra por ciclo (peso × reps de todas las series) con el cambio frente al anterior, y al tocarla se abre la pantalla de Volumen (HU-GYM-27).
5. **Dado** la tarjeta de Constancia, **cuando** la toco, **entonces** se abre su pantalla con el ciclo actual, los últimos ciclos y el mapa de días.
6. **Dado** el mes, **cuando** veo Progreso, **entonces** aparecen los récords del mes.

### HU-GYM-24 · Registrar medidas y ver mi composición (Debe)

*Como Isaac, quiero registrar peso, cintura y cuello y ver cuánto es masa magra y cuánto grasa, para saber si subo músculo o grasa.*

1. **Dado** la pantalla Físico, **cuando** registro mi peso, **entonces** la app muestra el promedio semanal, no el dato de un día.
2. **Dado** cintura, cuello y estatura, **cuando** los registro, **entonces** el código calcula el % de grasa (método de la Marina de EE. UU.), la masa magra y la masa grasa.
3. **Dado** al menos 2 meses de medidas, **cuando** veo la composición, **entonces** se muestra la tendencia (“magra +1,1 kg · grasa −0,2 kg”) y no cada medición suelta.
4. **Dado** la pantalla, **cuando** registro, **entonces** veo cómo medir siempre igual: en ayunas, al despertar, cintura a la altura del ombligo y cuello bajo la nuez.
5. **Dado** que es una estimación, **cuando** veo el %, **entonces** aparece la nota de que es aproximado y que importa la tendencia de 2–3 meses.
6. **Dado** que me toca medir (peso 3 mañanas por semana, cintura y cuello cada 2 semanas), **cuando** llega el día, **entonces** recibo un recordatorio que puedo apagar.

### HU-GYM-27 · Volumen y series efectivas por grupo muscular (Debe)

*Como Isaac, quiero ver cuántas series efectivas hago por músculo en cada ciclo, para saber si algún grupo se queda corto.*

1. **Dado** la pantalla Volumen, **cuando** la abro, **entonces** veo una barra por ciclo y puedo tocar un ciclo para ver su detalle.
2. **Dado** un ciclo, **cuando** lo veo, **entonces** aparece el volumen de cada rutina (Torso, Pierna, Pecho y espalda, Brazo) y su cambio frente al ciclo anterior.
3. **Dado** las series del ciclo, **cuando** se calcula, **entonces** el código cuenta como efectivas las series con RIR menor o igual al umbral configurado (por defecto RIR ≤ 3) y las agrupa por grupo muscular principal.
4. **Dado** un ejercicio con grupo secundario, **cuando** se cuentan las series, **entonces** suma 1 serie al principal y media serie al secundario.
5. **Dado** un grupo muscular con menos de la mitad de series efectivas que el promedio de los demás, **cuando** lo veo, **entonces** aparece marcado como “bajo” y llega un aviso a la bandeja, sin sonar.
6. **Dado** el ciclo, **cuando** veo la pantalla, **entonces** aparecen los 5 ejercicios que más volumen aportaron.

## Épica 8 · Integración con Hoy, historial y avisos

El gimnasio no vive aislado: alimenta la línea de tiempo del día, el historial tipo Flo y la bandeja de avisos.

### HU-GYM-25 · El entreno en mi día (Debe)

*Como Isaac, quiero ver y abrir el entreno desde Hoy, para no navegar hasta Gimnasio cada vez.*

1. **Dado** un día con entreno, **cuando** abro Hoy, **entonces** el bloque muestra la rutina, la meta a la que empuja (“→ Banca 60 kg”) y, en curso, “3 de 5 · 1 récord” con las etiquetas de los ejercicios.
2. **Dado** el bloque en curso, **cuando** toco “Registrar” en la tarjeta Ahora o una etiqueta de ejercicio, **entonces** voy directo al registro de ese ejercicio.
3. **Dado** que terminé la sesión, **cuando** llega el resumen de la noche, **entonces** aparecen los récords del día y cuánto avanzaron las metas de gimnasio.
4. **Dado** el historial tipo Flo, **cuando** toco un día pasado, **entonces** veo qué rutina hice, si cumplí y los récords.

### HU-GYM-26 · Avisos útiles sin ruido (Debería)

*Como Isaac, quiero que solo suenen los avisos urgentes, para no ignorar las notificaciones.*

1. **Dado** un entreno confirmado, **cuando** faltan 5 minutos, **entonces** llega una notificación al teléfono y al reloj.
2. **Dado** un récord, una meta en riesgo, un ejercicio estancado o un grupo muscular bajo, **cuando** ocurre, **entonces** queda en la bandeja de avisos sin sonar.
3. **Dado** un aviso en la bandeja, **cuando** lo toco, **entonces** me lleva a su pantalla (Progreso, Metas, Volumen o el ejercicio).
4. **Dado** Ajustes, **cuando** quiera, **entonces** elijo qué tipos de aviso suenan y cuáles no.
5. **Dado** Ajustes, **cuando** cambio el umbral de serie efectiva (RIR ≤ 1, 2, 3 o 4), **entonces** el conteo de series efectivas se recalcula con el nuevo umbral.

## Decisiones tomadas

Las preguntas abiertas quedaron resueltas el 17 de diciembre de 2026 y ya están aplicadas en los criterios.

| Tema | Decisión | Historias afectadas |
| --- | --- | --- |
| Total de fuerza | Sí: suma del 1RM estimado de los ejercicios que el usuario elija incluir | HU-GYM-19, HU-GYM-23 |
| Alimentación | Fuera del MVP; se retoma en una fase posterior | Ninguna |
| RIR | Obligatorio en cada serie (0 = al fallo … 5+) y usado para estimar el 1RM | HU-GYM-11, HU-GYM-15 |
| Ritmo de peso | Sin rango “sano” por defecto: el usuario fija peso meta, fecha y, si quiere, el ritmo mensual | HU-GYM-21 |
| Valores de meta e incrementos | La meta es un valor concreto escrito por el usuario; el incremento de − / + se configura por ejercicio | HU-GYM-11, HU-GYM-19, HU-GYM-22 |
| Volumen y series efectivas | Pantalla propia; serie efectiva = RIR ≤ 3, configurable; cada ejercicio tiene grupo muscular principal y secundario opcional | HU-GYM-04, HU-GYM-23, HU-GYM-26, HU-GYM-27 |
