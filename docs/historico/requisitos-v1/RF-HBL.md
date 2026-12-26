# RF-HBL — Habilidades y roadmap

Tipo de seguimiento `HABILIDAD` con grafo de conocimientos (ADR 0020). Retención con FSRS (`ts-fsrs`). Vectores en `contracts/vectores-habilidades.json`. Fuente: `mi-vida.md` §5.

## HU-65 Registro de aprendizaje (Must · R1c)
Como usuario quiero registrar qué aprendí hoy en una habilidad, para ver cuánto practico y si me funciona.
- Dado que estudio agentes de IA 45 minutos
  Cuando hago el check-in
  Entonces registro qué aprendí, fuente (curso, doc, proyecto), si es nuevo o repaso, si me está funcionando, minutos deliberados y dificultad 1–5, y puedo agregar una nota (HU-73)
- Dado que escribo minutos negativos o dificultad fuera de 1–5
  Cuando guardo
  Entonces veo el error y no se guarda

## HU-66 Grafo y conexiones (Must · R1c)
Como usuario quiero crear mis habilidades y conectarlas entre sí, para tener mi propio mapa de conocimientos.
- Dado que tengo Python, NumPy y PyTorch
  Cuando conecto Python → NumPy → PyTorch
  Entonces el grafo los muestra en ese orden con flechas
- Dado que intento conectar una habilidad consigo misma o repetir una conexión
  Cuando guardo
  Entonces veo el error y no se crea
- Dado que estoy en el celular
  Cuando abro Habilidades
  Entonces veo una lista por niveles y el grafo como vista opcional

## HU-67 Retención por habilidad (Should · R1c)
- Dado que respondí 10 repasos de preguntas de Python en los últimos 28 días y acerté 8
  Cuando veo el grafo
  Entonces Python tiene 80 % de retención y se pinta verde
- Dado que la retención está entre 50 % y 79 %
  Cuando veo el grafo
  Entonces el nodo es ámbar; menos de 50 %, rojo; sin repasos, gris

## HU-68 % dentro del roadmap (Should · R1c)
- Dado que esta semana registré 300 minutos, 240 en habilidades marcadas "en roadmap"
  Cuando veo Habilidades
  Entonces veo "80 % de tu tiempo dentro del roadmap"
- Dado que registro en una habilidad fuera del roadmap
  Cuando guardo
  Entonces el registro se marca como desvío, sin bloquearlo
