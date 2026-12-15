# RF-LEC — Lectura y mindset

## HU-30 Agregar libros (Must · R1)
- Dado que agrego un libro con 320 páginas
  Cuando registro que voy en la página 80
  Entonces veo 25 % leído

## HU-31 Sesión de lectura con resumen (Must · R1)
Como lector quiero registrar minutos, página final y un resumen con mis palabras, para leer con constancia y retener lo leído.
- Dado que termino una sesión
  Cuando guardo minutos y página final
  Entonces se actualizan el avance del libro y los días leídos de la semana
- Dado que guardo sin resumen
  Cuando confirmo
  Entonces se guarda, pero la app me lo pide una vez ("Resume en 2 frases sin mirar el libro")
- Dado que la página final es menor que la anterior
  Cuando guardo
  Entonces veo el error y no se guarda

## HU-32 Fecha estimada de término (Could · R2)
- Dado que leí 140 páginas en los últimos 14 días y me faltan 180
  Cuando veo el libro
  Entonces la fecha estimada es hoy + 18 días (ritmo de 10 páginas/día)
- Dado que no leí en los últimos 14 días
  Cuando veo el libro
  Entonces dice "Sin ritmo reciente" en vez de una fecha

## HU-69 Idea clave y aplicación (Must · R1b)
Como lector quiero guardar la idea clave del capítulo sin mirar y cómo la aplico a mi vida, para que leer me cambie algo (`mi-vida.md` §6.1).
- Dado que termino una sesión de *Hábitos atómicos*, cap. 3
  Cuando guardo
  Entonces puedo escribir idea clave (1–2 frases), "¿cómo lo aplico?", citas opcionales y un enlace opcional a una habilidad o proyecto
- Dado que guardé una idea clave
  Cuando toco "Crear pregunta de repaso"
  Entonces se crea una pregunta enlazada a la nota del libro (HU-75)
- Dado que abro el libro
  Cuando veo sus notas
  Entonces aparecen las ideas clave por capítulo en orden

## HU-70 Mindset en menos de 1 minuto (Must · R1b)
Como usuario quiero registrar cómo me siento en menos de un minuto, para ver mi estado junto al resto de mi vida. Tipo Bienestar. Datos de salud: lenguaje neutro, sin diagnósticos.
- Dado que abro el registro de mindset
  Cuando lo completo
  Entonces registro ánimo (1–5) con una palabra, energía (1–5), enfoque (1–5), qué funcionó, qué no y una lección, y solo el ánimo es obligatorio
- Dado que tengo 14 días con ánimo y sesiones de gimnasio
  Cuando abro la vista de mindset
  Entonces veo la relación energía vs. rendimiento solo si el código la calcula con al menos 8 pares de datos; si no, "Aún no hay datos suficientes"
