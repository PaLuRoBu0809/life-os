# Life OS · Historias de usuario · Primer uso y Ajustes

22 dic 2026 · Isaac Cano y Pablo Rodríguez

Life OS no trae datos fijos: la primera vez se configura lo mínimo para que Hoy funcione, y todo lo demás se ajusta después en Ajustes. Este documento tiene 22 historias en 4 épicas.

## Cómo leer este documento

- **Modelo.** El primer uso es un recorrido guiado de 6 pasos que se puede saltar y retomar. Cada paso deja algo listo para usar: áreas activas, configuración mínima por área, horario base, Google Calendar y avisos.
- **Qué se configura.** Solo lo que la app necesita para armar el primer día: qué áreas usas, el ciclo de gimnasio, un proyecto con meta de horas, una habilidad, el objetivo diario de páginas, la hora de despertar y la de cierre.
- **Qué no está aquí.** Las reglas de cada área (ciclos, OKR, repasos, lectura) y los avisos ya están en sus documentos. Ajustes solo enlaza a ellas sin repetirlas.
- **Reglas.** La app sugiere y tú decides. No hay rachas. Ningún valor por defecto es obligatorio, y cada uno se cambia después.
- **Prioridad.** (Debe) entra en el MVP; (Debería) se hace si da el tiempo.
- **Formato.** Cada historia es *Como Isaac, quiero…* con criterios **Dado / Cuando / Entonces**.

## Épica 1 · Primer uso guiado

El primer uso tiene 6 pasos: bienvenida, áreas, configuración por área, horario, Google Calendar y avisos. Se puede saltar cualquiera y terminar después.

### HU-AJU-01 · Bienvenida (Debe)

*Como Isaac, quiero ver al abrir la app por primera vez qué hace y cuánto tarda configurarla, para decidir si lo hago ahora.*

1. **Dado** que abro la app por primera vez, **cuando** carga, **entonces** veo una pantalla con una línea sobre Life OS, el tiempo estimado (unos 3 minutos) y los botones Empezar y Explorar primero.
2. **Dado** que toco Explorar primero, **cuando** entro, **entonces** veo Hoy vacío con una tarjeta “Termina de configurar” que me devuelve al recorrido.
3. **Dado** que estoy en el recorrido, **cuando** miro arriba, **entonces** veo en qué paso voy, por ejemplo “Paso 2 de 6”.

### HU-AJU-02 · Elegir áreas (Debe)

*Como Isaac, quiero elegir qué áreas activar, para que la app solo me muestre lo que uso.*

1. **Dado** el paso de áreas, **cuando** lo veo, **entonces** salen Gimnasio, Proyectos, Aprendizaje y Lectura, cada una con su ícono, su color y una línea de qué hace, y todas apagadas.
2. **Dado** que activo una o más, **cuando** toco Seguir, **entonces** el paso siguiente pide solo la configuración de esas áreas.
3. **Dado** que no activo ninguna, **cuando** toco Seguir, **entonces** la app me avisa que Hoy quedará solo con Google Calendar y notas, y me deja seguir.
4. **Dado** que ya terminé el recorrido, **cuando** quiero otra área, **entonces** la activo desde Ajustes y se abre solo su configuración mínima (HU-AJU-13).

### HU-AJU-03 · Horario base (Debe)

*Como Isaac, quiero poner a qué hora me levanto y a qué hora cierro el día, para que Hoy y los avisos usen mis horas.*

1. **Dado** el paso de horario, **cuando** lo veo, **entonces** pongo la hora de despertar y la hora de cierre, que viene en 9:00 pm como sugerencia.
2. **Dado** que mis días no son iguales, **cuando** toco “Distinto el fin de semana”, **entonces** puedo poner otras horas para sábado y domingo.
3. **Dado** que guardo el horario, **cuando** se arma Hoy, **entonces** la línea de tiempo empieza en mi hora de despertar y el cierre del día usa mi hora de cierre (HU-HOY-13).

### HU-AJU-04 · Conectar Google Calendar (Debería)

*Como Isaac, quiero conectar Google Calendar en el recorrido, para que mi primer día ya muestre mis clases y eventos.*

1. **Dado** el paso de Google Calendar, **cuando** lo veo, **entonces** salen Conectar y Ahora no, con una línea de qué lee y qué escribe la app.
2. **Dado** que toco Conectar, **cuando** acepto el permiso de Google, **entonces** sigo el flujo de HU-HOY-21 y elijo qué calendarios leer.
3. **Dado** que toco Ahora no, **cuando** sigo, **entonces** puedo conectarlo después desde Ajustes sin perder nada.

### HU-AJU-05 · Permiso de notificaciones (Debe)

*Como Isaac, quiero que la app me explique para qué usa las notificaciones antes de pedir el permiso, para darlo sabiendo qué va a sonar.*

1. **Dado** el paso de avisos, **cuando** lo veo, **entonces** salen los tres avisos que suenan (bloques, repasos y lectura), el límite de 5 al día y las horas de silencio.
2. **Dado** que toco Permitir, **cuando** el sistema pregunta, **entonces** se muestra el permiso de Android y la app guarda la respuesta.
3. **Dado** que niego el permiso, **cuando** sigo, **entonces** todos los avisos van a la bandeja y Ajustes muestra cómo activarlos después.

### HU-AJU-06 · Saltar y terminar después (Debe)

*Como Isaac, quiero saltar pasos y terminarlos otro día, para usar la app aunque no tenga todo listo.*

1. **Dado** cualquier paso, **cuando** toco Saltar, **entonces** paso al siguiente y ese paso queda marcado como pendiente.
2. **Dado** que tengo pasos pendientes, **cuando** abro Hoy, **entonces** veo una tarjeta “Te faltan 2 pasos” que puedo cerrar.
3. **Dado** que cierro esa tarjeta, **cuando** pasan los días, **entonces** no vuelve a salir y los pasos siguen en Ajustes como “Sin configurar”.
4. **Dado** que llego al último paso, **cuando** toco Listo, **entonces** se abre Organiza tu día (HU-HOY-01) con lo que haya configurado.

## Épica 2 · Configuración mínima por área

Cada área activa pide solo lo necesario para aparecer en Hoy; el resto se completa dentro de su sección.

### HU-AJU-07 · Gimnasio: primer ciclo (Debe)

*Como Isaac, quiero armar mi ciclo de rutinas en el primer uso, para que Hoy sepa qué toca cada día.*

1. **Dado** que activé Gimnasio, **cuando** llego a su paso, **entonces** creo las rutinas del ciclo con su nombre (por ejemplo Torso, Pierna) y los días de descanso, en el orden que quiera.
2. **Dado** que tengo el ciclo, **cuando** elijo en qué rutina empiezo hoy, **entonces** el ciclo arranca ahí.
3. **Dado** que no quiero poner ejercicios ahora, **cuando** guardo, **entonces** las rutinas quedan vacías y los ejercicios se agregan en Gimnasio.

### HU-AJU-08 · Proyectos: primer proyecto (Debe)

*Como Isaac, quiero crear un proyecto con su meta de horas, para que la app me sugiera tiempo para él.*

1. **Dado** que activé Proyectos, **cuando** llego a su paso, **entonces** pongo nombre del proyecto y meta de horas por semana, que es obligatoria.
2. **Dado** que guardo, **cuando** sigo, **entonces** el OKR, las tareas y el tablero se agregan después en Proyectos.

### HU-AJU-09 · Aprendizaje: primera habilidad (Debe)

*Como Isaac, quiero crear una habilidad con su nivel y su meta, para que la app empiece a sugerirme estudio.*

1. **Dado** que activé Aprendizaje, **cuando** llego a su paso, **entonces** pongo el nombre de la habilidad, mi nivel actual, el nivel meta y las horas por semana.
2. **Dado** que guardo, **cuando** sigo, **entonces** la ruta de temas y las tarjetas se arman después en Aprendizaje.

### HU-AJU-10 · Lectura: objetivo diario (Debe)

*Como Isaac, quiero poner cuántas páginas leer al día y el libro actual, para que Hoy me guarde un rato de lectura.*

1. **Dado** que activé Lectura, **cuando** llego a su paso, **entonces** pongo el objetivo diario de páginas (la app sugiere 10) y, si quiero, el libro que estoy leyendo con su número de páginas o su duración si es audiolibro.
2. **Dado** que no tengo libro ahora, **cuando** sigo, **entonces** el objetivo queda guardado y el libro se agrega en Lectura.

### HU-AJU-11 · Primer día armado (Debería)

*Como Isaac, quiero ver al final del recorrido cómo quedaría mi primer día, para comprobar que la configuración tiene sentido.*

1. **Dado** que termino los pasos, **cuando** llego al final, **entonces** veo una vista previa de Hoy con los bloques que la app sugiere según lo que configuré.
2. **Dado** la vista previa, **cuando** algo no me sirve, **entonces** vuelvo al paso de esa área desde ahí, sin perder lo demás.

## Épica 3 · Ajustes generales

Ajustes junta en una pantalla todo lo configurable; las reglas de cada área viven en su documento y aquí solo se enlazan.

### HU-AJU-12 · Perfil (Debe)

*Como Isaac, quiero editar mi nombre y mi zona horaria, para que la app me salude y calcule los días con mi hora.*

1. **Dado** Ajustes > Perfil, **cuando** entro, **entonces** edito nombre, foto opcional y zona horaria, que viene del teléfono.
2. **Dado** que viajo y cambia la zona del teléfono, **cuando** abro la app, **entonces** me pregunta si cambiar la zona; el día en curso no se parte.

### HU-AJU-13 · Áreas activas (Debe)

*Como Isaac, quiero activar, pausar u ocultar áreas en cualquier momento, para adaptar la app a cada época.*

1. **Dado** Ajustes > Áreas, **cuando** entro, **entonces** veo cada área con su estado: activa, en pausa o apagada.
2. **Dado** que pauso un área, **cuando** sigo usando la app, **entonces** sus bloques dejan de salir en Hoy, sus datos se guardan y su constancia no cuenta los días en pausa.
3. **Dado** que activo un área nueva, **cuando** la enciendo, **entonces** se abre su configuración mínima de la Épica 2.
4. **Dado** un área activa, **cuando** toco Configurar, **entonces** voy a sus ajustes propios (ciclo, meta de horas, retención de repasos, objetivo de páginas).

### HU-AJU-14 · Horario (Debe)

*Como Isaac, quiero cambiar mi horario base, para que Hoy se arme con mis horas actuales.*

1. **Dado** Ajustes > Horario, **cuando** cambio la hora de despertar o de cierre, **entonces** el cambio aplica desde mañana; hoy no se mueve nada.
2. **Dado** el horario, **cuando** marco bloques fijos opcionales (por ejemplo “sin bloques de 12 a 1 pm”), **entonces** la app no sugiere nada en esos huecos.

### HU-AJU-15 · Avisos y Google Calendar (Debe)

*Como Isaac, quiero encontrar en Ajustes los avisos y la conexión con Google, para cambiarlos sin buscar.*

1. **Dado** Ajustes > Avisos, **cuando** entro, **entonces** veo los ajustes de HU-HOY-20 (tipos, anticipación, límite y horas de silencio) y el estado del permiso del sistema.
2. **Dado** Ajustes > Google Calendar, **cuando** entro, **entonces** veo la cuenta conectada, los calendarios leídos, la última actualización y los botones de HU-HOY-21 a 24: conectar, elegir calendarios y desconectar.

### HU-AJU-16 · Colores de área (Debería)

*Como Isaac, quiero cambiar el color de cada área, para reconocerlas de un vistazo en Hoy.*

1. **Dado** Ajustes > Áreas, **cuando** toco el color de un área, **entonces** elijo entre 10 colores probados para leerse bien en claro y oscuro.
2. **Dado** que dos áreas quedan con el mismo color, **cuando** guardo, **entonces** la app me avisa y me deja guardarlo igual.

### HU-AJU-17 · Unidades, idioma y tema (Debería)

*Como Isaac, quiero elegir unidades, formato de hora y tema, para leer los datos como estoy acostumbrado.*

1. **Dado** Ajustes > Preferencias, **cuando** entro, **entonces** elijo kg o lb, formato de 12 o 24 horas, primer día de la semana (lunes por defecto) y tema claro, oscuro o del sistema.
2. **Dado** que cambio de kg a lb, **cuando** veo Gimnasio, **entonces** los pesos guardados se muestran convertidos; el dato original no cambia.

## Épica 4 · Cuenta, nube y datos

Los datos viven primero en el teléfono y se respaldan en la nube con Supabase; la app funciona igual sin internet.

### HU-AJU-18 · Cuenta y respaldo en la nube (Debe)

*Como Isaac, quiero iniciar sesión con Google o correo y que mis datos se respalden solos, para no perderlos si cambio de teléfono.*

1. **Dado** el primer uso, **cuando** termino la bienvenida, **entonces** puedo crear cuenta con Google o con correo, o seguir sin cuenta solo en este teléfono.
2. **Dado** que tengo cuenta, **cuando** hay internet, **entonces** los cambios se suben solos y Ajustes > Cuenta muestra la hora del último respaldo.
3. **Dado** que sigo sin cuenta, **cuando** creo una cuenta después, **entonces** todo lo que ya registré se sube a esa cuenta.

### HU-AJU-19 · Modo sin conexión (Debe)

*Como Isaac, quiero usar toda la app sin internet, para registrar en el gimnasio o en el bus aunque no haya señal.*

1. **Dado** que no hay internet, **cuando** registro una sesión, una lectura o una nota, **entonces** se guarda en el teléfono y sale una marca discreta de “pendiente de subir”.
2. **Dado** que vuelve la conexión, **cuando** la app sincroniza, **entonces** sube lo pendiente y la marca desaparece.
3. **Dado** que edité lo mismo en dos teléfonos sin conexión, **cuando** se sincronizan, **entonces** queda el cambio más reciente y la app me avisa en la bandeja cuál reemplazó.

### HU-AJU-20 · Varios dispositivos (Debería)

*Como Isaac, quiero entrar con mi cuenta en otro teléfono, para seguir con mis datos donde iba.*

1. **Dado** un teléfono nuevo, **cuando** inicio sesión, **entonces** se descargan mis áreas, ajustes e historial, y no se repite el primer uso.
2. **Dado** que los avisos dependen del teléfono, **cuando** entro en uno nuevo, **entonces** la app me pide el permiso de notificaciones otra vez.

### HU-AJU-21 · Exportar mis datos (Debe)

*Como Isaac, quiero descargar todos mis datos, para tener una copia propia o llevarlos a otra herramienta.*

1. **Dado** Ajustes > Datos, **cuando** toco Exportar, **entonces** elijo JSON completo o CSV por área (sesiones, tareas, temas, lecturas, notas, días).
2. **Dado** la exportación lista, **cuando** termina, **entonces** puedo guardarla en el teléfono o compartirla, con la fecha en el nombre del archivo.

### HU-AJU-22 · Borrar cuenta y datos (Debe)

*Como Isaac, quiero borrar mi cuenta y todos mis datos, para no dejar nada guardado si dejo de usar la app.*

1. **Dado** Ajustes > Datos, **cuando** toco Borrar cuenta, **entonces** la app me ofrece exportar primero y me pide escribir BORRAR para confirmar.
2. **Dado** que confirmo, **cuando** se procesa, **entonces** se borran mis datos de la nube y del teléfono, se desconecta Google Calendar y se borra el calendario “Life OS” si lo pido.
3. **Dado** que solo quiero empezar de cero, **cuando** toco Reiniciar datos, **entonces** se borran los registros pero se mantiene la cuenta, y vuelve el primer uso.

## Decisiones

Las 9 decisiones quedaron confirmadas el 26 de diciembre de 2026.

| # | Tema | Regla propuesta | Historias | Estado |
| --- | --- | --- | --- | --- |
| 1 | Duración del primer uso | 6 pasos, unos 3 minutos; cada paso se puede saltar | HU-AJU-01, 06 | Confirmada (26 dic) |
| 2 | Áreas al empezar | Todas apagadas; tú eliges cuáles activar | HU-AJU-02 | Confirmada (26 dic) |
| 3 | Configuración mínima | Solo lo que Hoy necesita: ciclo, proyecto con meta de horas, habilidad con nivel, objetivo de páginas | HU-AJU-07 a 10 | Confirmada (26 dic) |
| 4 | Horario base | Despertar y cierre (9:00 pm sugerido), con horario distinto opcional para el fin de semana | HU-AJU-03, 14 | Confirmada (26 dic) |
| 5 | Pasos saltados | Una tarjeta en Hoy que se puede cerrar; luego quedan como “Sin configurar” en Ajustes | HU-AJU-06 | Confirmada (26 dic) |
| 6 | Pausar un área | Sus datos se guardan y su constancia no cuenta los días en pausa | HU-AJU-13 | Confirmada (26 dic) |
| 7 | Cuenta | Google o correo, o usar sin cuenta en un solo teléfono y crearla después | HU-AJU-18 | Confirmada (26 dic) |
| 8 | Conflictos sin conexión | Gana el cambio más reciente y la app avisa en la bandeja | HU-AJU-19 | Confirmada (26 dic) |
| 9 | Exportar y borrar | Exportar en JSON o CSV; borrar pide escribir BORRAR y ofrece exportar antes | HU-AJU-21, 22 | Confirmada (26 dic) |

Supuestos que puedes cambiar: 10 colores de área, kg por defecto, semana que empieza el lunes y cambios de horario que aplican desde el día siguiente.
