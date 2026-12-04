# RF-LEC — Lectura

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
