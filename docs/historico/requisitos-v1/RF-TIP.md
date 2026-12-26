# RF-TIP — Áreas y tipos de seguimiento

Decisión: ADR 0011. Catálogo completo: `docs/tipos-de-seguimiento.md`.

## HU-14 Crear un área (Must · R1)
Como usuario quiero crear un área con nombre, ícono y color, para organizar cualquier parte de mi vida.
- Dado que creo el área "Universidad"
  Cuando guardo
  Entonces aparece en Áreas y sus hábitos en Hoy, sin tocar código

## HU-17 Elegir un tipo de seguimiento (Must · R1)
Como usuario quiero elegir un tipo especializado, para medir con el instrumento adecuado.
- Dado que estoy en el paso 1 del asistente
  Cuando elijo un tipo
  Entonces veo qué registra, qué calcula, su KPI principal y qué me preguntará
- Dado que el release es R1
  Cuando abro el catálogo
  Entonces están disponibles Fuerza, Estudio, Lectura y Personalizado; los demás aparecen como "Pronto"

## HU-15 Tipo Personalizado (Should · R1)
Como usuario quiero definir métricas propias, para medir lo que no encaja en ningún tipo.
- Dado que creo una métrica
  Cuando elijo su forma
  Entonces puedo elegir número, duración, sí/no, escala 1–5, texto o lista, con unidad, meta, periodo y dirección (más es mejor, menos es mejor, rango)

## HU-49 Packs de inicio (Should · R2)
Como usuario quiero empezar desde packs basados en evidencia, para no diseñar todo desde cero.
- Dado que elijo "Estudio que se queda"
  Cuando confirmo
  Entonces se crean el hábito, sus métricas, metas y preguntas, y puedo editarlos

## HU-18 Archivar área u objetivo (Could · R2)
- Dado que archivo un área
  Cuando vuelvo a Hoy
  Entonces sus hábitos ya no aparecen y su historial sigue consultable

## HU-48 La IA sugiere el tipo (Could · R3)
Como usuario quiero describir lo que quiero mejorar y que la IA proponga tipo, métricas y plan, para crear hábitos sin saber configurarlos.
- Dado que escribo "quiero dejar de usar el celular en la cama"
  Cuando la IA responde
  Entonces el asistente se precarga con el tipo "Dejar un hábito" y un plan si-entonces, y nada se guarda hasta que confirmo
- Dado que la IA no responde
  Cuando pasan 15 s
  Entonces el asistente sigue en manual sin error
