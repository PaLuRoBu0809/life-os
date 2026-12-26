# RF-NOT — Notas

Decisión: ADR 0018. Un solo componente para todos los módulos. Fuente: `mi-vida.md` §8.

## HU-73 Nota enlazada (Must · R1b)
Como usuario quiero escribir una nota rápida y enlazarla a lo que estoy haciendo, para no perder ideas.
- Dado que estoy en un check-in, hábito, meta, habilidad, libro o proyecto
  Cuando toco "Nota"
  Entonces escribo título, idea, cuerpo, resumen opcional y etiquetas, y queda enlazada a ese elemento
- Dado que creo una nota desde el menú principal
  Cuando la guardo sin enlace
  Entonces queda como nota suelta
- Dado que el título está vacío
  Cuando guardo
  Entonces se usa la primera línea de la idea como título
- Dado que borro el elemento enlazado
  Cuando abro la nota
  Entonces la nota sigue y dice "Sin enlace"

## HU-74 Búsqueda global (Must · R1b)
- Dado que tengo una nota con "probar RLS con dos usuarios"
  Cuando busco "rls usuarios"
  Entonces aparece en los resultados con el texto encontrado resaltado y el elemento al que está enlazada
- Dado que Pablo busca la misma palabra
  Cuando ve los resultados
  Entonces no aparece ninguna nota de Isaac

## HU-75 Nota → preguntas de repaso (Should · R1c)
- Dado que tengo una nota de habilidad o de lectura
  Cuando toco "Crear preguntas"
  Entonces escribo de 1 a 3 preguntas con su respuesta, enlazadas a la nota y a su habilidad, y entran al repaso FSRS (HU-56)
- Dado que la IA propone preguntas desde la nota (R3)
  Cuando las veo
  Entonces ninguna se guarda hasta que la confirmo (P4)
- Dado que la nota tiene "Explícalo simple"
  Cuando la abro
  Entonces ese campo aparece destacado
