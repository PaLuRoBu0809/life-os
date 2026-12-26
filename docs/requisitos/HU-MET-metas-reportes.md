# Life OS · Historias de usuario · Metas y reportes

22 dic 2026 · Isaac Cano y Pablo Rodríguez

Metas y reportes es la vista de arriba de Life OS: junta las metas que ya defines en cada área y arma un reporte semanal y otro mensual de tu vida completa. No crea metas nuevas por área ni repite lo que cada módulo ya muestra.

## Cómo leer este documento

- **Formato.** Cada historia dice *Como Isaac, quiero… para…* y trae criterios numerados en forma **Dado / Cuando / Entonces**. (Debe) va en el MVP; (Debería) puede esperar.
- **Modelo.** Cada meta vive en su módulo (Gimnasio, Proyectos, Aprendizaje, Lectura). Este módulo solo la lee, calcula su estado y enlaza a ella. La única pieza propia es la visión de vida, que es opcional.
- **Qué se mide.** Estado de cada meta (a tiempo, en riesgo, atrasada), constancia global como % de los últimos 28 días, horas por área contra lo planeado y tendencias semana a semana y mes a mes.
- **Reglas.** La app sugiere, tú decides. Sin datos fijos: todo se configura en el primer uso y se puede editar. Los números los calcula el código; la IA solo redacta el diagnóstico con esos números. Sin rachas. Los reportes llegan a la bandeja, no suenan.

## Épica 1 · Panel de metas

### HU-MET-01 · Ver todas mis metas en un solo lugar (Debe)

*Como Isaac, quiero ver en una pantalla las metas activas de todas las áreas, para saber de un vistazo cómo voy en mi vida completa.*

1. **Dado** que tengo metas en Gimnasio, Proyectos, Aprendizaje y Lectura, **cuando** abro Metas, **entonces** veo una tarjeta por meta agrupada por área, con su color, su avance y su estado.
2. **Dado** un área sin metas, **cuando** abro Metas, **entonces** esa área muestra “Sin metas” con un enlace para crearla en su módulo.
3. **Dado** que toco una tarjeta, **cuando** se abre, **entonces** voy a la meta dentro de su módulo; aquí no se edita.

### HU-MET-02 · Estado de cada meta (Debe)

*Como Isaac, quiero que cada meta diga si va a tiempo, en riesgo o atrasada, para saber dónde poner el esfuerzo.*

1. **Dado** una meta con fecha, **cuando** el código compara el avance real con el esperado a hoy, **entonces** queda a tiempo si va al 90 % o más del esperado, en riesgo entre 70 % y 90 %, y atrasada por debajo de 70 %.
2. **Dado** un OKR de Proyectos, **cuando** se calcula, **entonces** usa el promedio simple de sus resultados clave, igual que en Proyectos.
3. **Dado** una meta sin fecha (por ejemplo, un objetivo diario de lectura), **cuando** se calcula, **entonces** usa la constancia de los últimos 28 días.
4. **Dado** cualquier estado, **cuando** toco el chip, **entonces** veo el número exacto: “Llevas 62 %, esperado 75 % a hoy”.

### HU-MET-03 · Ordenar y filtrar (Debe)

*Como Isaac, quiero ver primero lo que está en riesgo, para no perder tiempo buscando.*

1. **Dado** el panel, **cuando** lo abro, **entonces** las metas atrasadas y en riesgo salen arriba.
2. **Dado** el panel, **cuando** elijo un área o un estado, **entonces** solo veo esas metas.
3. **Dado** una meta lograda, **cuando** pasa a terminada, **entonces** sale de la lista activa y queda en “Logradas”.

### HU-MET-04 · Sugerencia de acción para una meta en riesgo (Debería)

*Como Isaac, quiero que la app me proponga un siguiente paso cuando una meta está en riesgo, para reaccionar a tiempo.*

1. **Dado** una meta en riesgo o atrasada, **cuando** abro su tarjeta, **entonces** veo una sugerencia, por ejemplo “Agrega un bloque de 45 min de Ventas el jueves”.
2. **Dado** la sugerencia, **cuando** la acepto, **entonces** el bloque se crea en Hoy o en el día elegido; si la descarto, no vuelve esa semana.

## Épica 2 · Visión de vida (opcional)

### HU-MET-05 · Escribir mi visión (Debería)

*Como Isaac, quiero escribir en pocas líneas hacia dónde quiero llevar mi vida este año, para que mis metas tengan un porqué.*

1. **Dado** que entro a Visión, **cuando** escribo hasta 3 propósitos (por ejemplo “Salud y fuerza”, “Ser ingeniero de ML”), **entonces** se guardan con su nombre y una frase.
2. **Dado** que no escribo ninguna visión, **cuando** uso la app, **entonces** todo funciona igual; nada me la exige.
3. **Dado** una visión guardada, **cuando** quiero cambiarla, **entonces** la edito o la archivo cuando quiera.

### HU-MET-06 · Enlazar metas a un propósito (Debería)

*Como Isaac, quiero enlazar cada meta a uno de mis propósitos, para ver qué parte de mi vida estoy empujando.*

1. **Dado** una meta en el panel, **cuando** elijo “Enlazar a propósito”, **entonces** queda unida a uno solo, sin cambiar la meta en su módulo.
2. **Dado** un propósito, **cuando** lo abro, **entonces** veo sus metas enlazadas con su estado y las horas que le di esta semana.
3. **Dado** un propósito sin metas enlazadas por 4 semanas, **cuando** llega el reporte mensual, **entonces** este lo menciona en una línea, sin alarma.

## Épica 3 · Reporte semanal general

### HU-MET-07 · Recibir el reporte de la semana (Debe)

*Como Isaac, quiero un reporte de mi semana completa el domingo, para ver mi vida entera sin abrir cada módulo.*

1. **Dado** que es domingo a la hora que elegí (8:00 pm por defecto), **cuando** se generan las revisiones de cada módulo, **entonces** llega a la bandeja un reporte general que las junta; no suena.
2. **Dado** el reporte, **cuando** lo abro, **entonces** veo una fila por área con su dato clave: sesiones de gimnasio hechas contra planeadas, horas de proyectos contra su meta, temas y repasos de Aprendizaje, páginas o minutos de Lectura.
3. **Dado** una fila, **cuando** la toco, **entonces** abro la revisión del domingo de ese módulo, que ya existe.

### HU-MET-08 · Diagnóstico de una línea (Debe)

*Como Isaac, quiero una frase que me diga cómo fue mi semana, para entenderla en 5 segundos.*

1. **Dado** que el código ya calculó los números, **cuando** se arma el reporte, **entonces** la IA redacta una sola frase con esos números, por ejemplo “Semana fuerte en gimnasio (4/4); proyectos quedó en 4 h de 6”.
2. **Dado** la frase, **cuando** la leo, **entonces** cada número viene del código; la IA no calcula ni inventa datos.
3. **Dado** que la IA no está disponible, **cuando** se arma el reporte, **entonces** sale una frase de plantilla con los mismos números.

### HU-MET-09 · Cambios contra la semana anterior (Debe)

*Como Isaac, quiero ver qué subió y qué bajó contra la semana pasada, para notar tendencias temprano.*

1. **Dado** dos semanas con datos, **cuando** abro el reporte, **entonces** cada área muestra una flecha y la diferencia, por ejemplo “+2 h” o “−1 sesión”.
2. **Dado** la primera semana de uso, **cuando** abro el reporte, **entonces** no hay comparación y lo dice.

### HU-MET-10 · Elegir el foco de la próxima semana (Debería)

*Como Isaac, quiero cerrar el reporte eligiendo una meta foco para la semana que viene, para que Organiza tu día la priorice.*

1. **Dado** el reporte, **cuando** llego al final, **entonces** la app me propone la meta en riesgo que más pesa y yo la acepto o elijo otra.
2. **Dado** una meta foco elegida, **cuando** Organiza tu día sugiere bloques esa semana, **entonces** le da prioridad.
3. **Dado** que no elijo nada, **cuando** cierro, **entonces** la semana sigue sin foco y nada cambia.

## Épica 4 · Reporte mensual, constancia y balance

### HU-MET-11 · Reporte del mes (Debe)

*Como Isaac, quiero un reporte al cerrar cada mes, para ver hacia dónde va mi vida y no solo la última semana.*

1. **Dado** el primer día del mes, **cuando** se cierra el mes anterior, **entonces** llega a la bandeja un reporte mensual.
2. **Dado** el reporte, **cuando** lo abro, **entonces** veo por área una línea de las 4 o 5 semanas del mes con su dato clave, las metas logradas y las que pasaron a riesgo.
3. **Dado** el reporte, **cuando** lo leo, **entonces** arriba hay un diagnóstico de una línea con la misma regla de HU-MET-08.

### HU-MET-12 · Constancia global (Debe)

*Como Isaac, quiero un solo porcentaje de constancia de mi vida, para saber si estoy sosteniendo el ritmo sin depender de rachas.*

1. **Dado** los bloques planeados de los últimos 28 días en todas las áreas, **cuando** el código calcula, **entonces** la constancia es bloques cumplidos ÷ bloques planeados, en %.
2. **Dado** un día sin plan, **cuando** se calcula, **entonces** no cuenta ni a favor ni en contra.
3. **Dado** la pantalla, **cuando** la veo, **entonces** sale el % global y debajo el de cada área; no hay rachas ni contadores de días seguidos.

### HU-MET-13 · Balance de horas por área (Debe)

*Como Isaac, quiero ver cuántas horas le di a cada área contra lo que planeé, para notar si estoy descuidando algo.*

1. **Dado** una semana o un mes, **cuando** abro Balance, **entonces** veo una barra por área con horas reales y una marca con las planeadas.
2. **Dado** un área por debajo del 70 % de lo planeado, **cuando** veo el balance, **entonces** sale marcada en naranja con el número.
3. **Dado** los eventos de Google Calendar, **cuando** se calcula el balance, **entonces** no cuentan como área; solo los bloques de Life OS.

### HU-MET-14 · Tendencias de varios meses (Debería)

*Como Isaac, quiero ver mi constancia y mis horas en los últimos 6 meses, para saber si voy mejorando.*

1. **Dado** al menos 2 meses con datos, **cuando** abro Tendencias, **entonces** veo una línea de constancia global y una por área, mes a mes.
2. **Dado** un mes, **cuando** lo toco en la gráfica, **entonces** abro su reporte mensual.

## Épica 5 · Exportar y compartir

### HU-MET-15 · Exportar un reporte (Debería)

*Como Isaac, quiero exportar un reporte semanal o mensual, para guardarlo o revisarlo fuera de la app.*

1. **Dado** un reporte abierto, **cuando** toco Exportar, **entonces** elijo PDF o imagen y se guarda en el teléfono.
2. **Dado** el archivo, **cuando** lo abro, **entonces** tiene la fecha, el diagnóstico, las filas por área y la constancia.

### HU-MET-16 · Compartir un resumen (Debería)

*Como Isaac, quiero compartir un resumen de mi semana con alguien (por ejemplo, Pablo), para rendir cuentas.*

1. **Dado** un reporte, **cuando** toco Compartir, **entonces** elijo qué áreas incluir y se arma una imagen solo con esas.
2. **Dado** la imagen, **cuando** la comparto, **entonces** usa el menú de compartir del teléfono; Life OS no guarda contactos ni envía nada por su cuenta.
3. **Dado** notas personales o títulos de tareas, **cuando** se arma la imagen, **entonces** no se incluyen salvo que yo los marque.

## Decisiones

Las 9 decisiones quedaron confirmadas el 26 de diciembre de 2026 (la 9 cambió: exportar el reporte entra al MVP, ver decisiones.md).

| # | Tema | Regla | Historias | Estado |
| --- | --- | --- | --- | --- |
| 1 | Umbrales de estado | A tiempo ≥ 90 % del avance esperado a hoy; en riesgo 70–90 %; atrasada < 70 %. Umbrales editables en Ajustes | HU-MET-02 | Confirmada (26 dic) |
| 2 | Metas sin fecha | Su estado sale de la constancia de 28 días con los mismos umbrales | HU-MET-02 | Confirmada (26 dic) |
| 3 | Edición de metas | El panel solo lee; toda meta se crea y edita en su módulo | HU-MET-01 | Confirmada (26 dic) |
| 4 | Visión de vida | Opcional, hasta 3 propósitos; cada meta se enlaza a uno solo | HU-MET-05, 06 | Confirmada (26 dic) |
| 5 | Reporte semanal | Domingo a las 8:00 pm, después de las revisiones de cada módulo; va a la bandeja sin sonar | HU-MET-07 | Confirmada (26 dic) |
| 6 | Diagnóstico | Una frase redactada por IA solo con números del código; plantilla fija si no hay IA | HU-MET-08 | Confirmada (26 dic) |
| 7 | Constancia global | Bloques cumplidos ÷ planeados en 28 días, todas las áreas con el mismo peso por bloque; días sin plan no cuentan | HU-MET-12 | Confirmada (26 dic) |
| 8 | Balance de horas | Solo bloques de Life OS; aviso naranja si un área queda bajo el 70 % de lo planeado | HU-MET-13 | Confirmada (26 dic) |
| 9 | Exportar y compartir | PDF o imagen, después del MVP; compartir por el menú del teléfono eligiendo áreas, sin notas ni títulos por defecto | HU-MET-15, 16 | Cambiada (26 dic): PDF o imagen entran al MVP |
