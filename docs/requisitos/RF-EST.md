# RF-EST — Estudio

> **Aplazado (ADR 0015, 2026-12-14):** hoy no se cursan materias. Las historias se conservan para retomarlas; lo mínimo de preguntas propias y FSRS entra por Habilidades y Notas (HU-75, R1c).

Decisión: ADR 0014 (preguntas solo desde el material del usuario y repaso por pregunta con FSRS). Diseño: mockup "Área · Estudio".

El estudio se mide en tres capas: **esfuerzo** (minutos de foco), **aprendizaje** (% de aciertos sin apuntes, recuerdo libre, repasos al día) y **resultado** (notas).

## HU-53 Temario por materia (Must · R1)
Como estudiante quiero organizar cada materia en temas, para que cada sesión esté atada a un tema concreto.
- Dado que creo la materia "Machine Learning"
  Cuando agrego temas ("Regularización", "Clustering")
  Entonces cada tema tiene su material, su banco de preguntas y sus métricas
- Dado que inicio un bloque de foco
  Cuando no elijo materia y tema
  Entonces no puedo iniciarlo

## HU-24 Temporizador de foco (Must · R1)
- Dado que elijo materia, tema y un bloque de 25 o 50 min
  Cuando termina el bloque
  Entonces se registran los minutos completados y se abre el cierre de sesión
- Dado que abandono el bloque antes de terminar
  Cuando confirmo
  Entonces se registran solo los minutos hechos

## HU-54 Recuerdo libre al cerrar (Must · R1)
Como estudiante quiero escribir todo lo que recuerdo del tema sin mirar, para comprobar qué aprendí.
- Dado que termina un bloque
  Cuando se abre el cierre
  Entonces el primer paso es "Escribe todo lo que recuerdes de <tema>" sin mostrar el material
- Dado que el tema tiene material subido y la IA está disponible (R3)
  Cuando guardo el recuerdo libre
  Entonces veo los conceptos del material que no mencioné, cada uno con su fragmento de origen

## HU-25 Autoevaluación sin apuntes (Must · R1b)

Las preguntas del tema salen de lo mínimo de HU-55 (preguntas propias), que se adelanta a R1b (P-15).

Como estudiante quiero responder preguntas del tema sin apuntes y calificarme, para medir si aprendí.
- Dado que el tema tiene preguntas
  Cuando cierro el bloque
  Entonces respondo de 3 a 5 preguntas, veo la respuesta y me califico: lo sabía, a medias o no
- Dado que me califiqué
  Cuando veo el área
  Entonces el % de aciertos por materia y semana cuenta "a medias" como 0,5

## HU-26 "Qué aprendí hoy" (Must · R1)
- Dado que cierro la sesión
  Cuando escribo de 1 a 3 frases
  Entonces quedan en el historial del tema y aparecen en Hoy al día siguiente

## HU-28 Notas y nota necesaria (Must · R1)
- Dado que registro notas con su porcentaje y fijo una meta de 3,5
  Cuando faltan evaluaciones
  Entonces veo la nota acumulada y la nota necesaria en lo que falta para llegar a la meta
- Dado que la nota necesaria es mayor que la máxima de la escala
  Cuando la veo
  Entonces dice "La meta ya no es alcanzable" en vez de un número imposible

## HU-55 Banco de preguntas propias (Should · R2)
- Dado que cierro un bloque
  Cuando escribo "¿qué preguntaría el profe?"
  Entonces la pregunta y su respuesta entran al banco del tema como origen `PROPIA`

## HU-56 Repaso por pregunta con FSRS (Should · R2)
- Dado que respondo una pregunta
  Cuando me califico
  Entonces su próxima fecha la calcula FSRS (`ts-fsrs`) con su propio estado de memoria
- Dado que hay preguntas vencidas
  Cuando abro Hoy
  Entonces aparecen como repasos con su materia y tema

## HU-27 Repasos en Hoy (Should · R2)
- Dado que tengo repasos vencidos de más de 2 días
  Cuando abro el área Estudio
  Entonces aparecen como "Atrasado"

## HU-29 Predecir mi nota (Could · R2)
- Dado que registro una predicción antes de un examen
  Cuando registro la nota real
  Entonces veo la diferencia entre ambas

## HU-57 Preguntas desde mi material (Could · R3)
Como estudiante quiero que la IA proponga preguntas sacadas de mis diapositivas o apuntes, para practicar sin escribirlas todas.
- Dado que subo un PDF al tema "Regularización"
  Cuando la IA genera preguntas
  Entonces cada pregunta trae su respuesta y la frase exacta del material que la respalda
- Dado que la frase citada no existe en el texto extraído del material
  Cuando el validador revisa
  Entonces la pregunta se descarta sin mostrarse
- Dado que la IA propone preguntas
  Cuando las reviso
  Entonces solo entran al banco las que apruebo (estado `PENDIENTE` → `APROBADA`)
- Dado que el tema no tiene material
  Cuando pido preguntas a la IA
  Entonces la app no las genera y propone recuerdo libre o preguntas propias
