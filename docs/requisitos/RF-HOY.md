# RF-HOY — Pantalla Hoy

Diseño: mockup "Hoy · Día y Semana" (`diseno.md`). Cálculos: `web/src/features/hoy/domain/` con vectores en `contracts/vectores-kpis.json`.

## HU-06 Pantalla Hoy con 5 KPIs (Must · R1)

**Versión R1a (MVP, P-11 a P-13):** los KPIs son el principal de cada hábito activo (máximo 5, por número de check-ins en 28 días); la alerta visible es la de mayor `prioridad`; la agenda muestra solo hábitos. Los criterios de comidas, tareas y repasos se cumplen cuando lleguen sus historias.
Como usuario quiero ver en una sola pantalla el resumen de mi día, para saber cómo voy sin entrar a cada área.
- Dado que tengo hábitos y registros de hoy
  Cuando abro la app
  Entonces veo arriba como máximo 5 KPIs, cada uno con valor, meta, barra de progreso y tendencia frente a la semana anterior
- Dado que un KPI es de una métrica donde "menos es mejor" (por ejemplo, tiempo en redes)
  Cuando sube frente a la semana anterior
  Entonces la tendencia se muestra en coral, no en verde
- Dado que hay una alerta activa (regla del tipo de seguimiento)
  Cuando abro Hoy
  Entonces veo una sola alerta, la de mayor prioridad, debajo de los KPIs
- Dado que tengo hábitos, tareas, comidas y repasos para hoy
  Cuando miro la agenda
  Entonces están ordenados por hora, cada uno con su estado (hecho, siguiente, pendiente) y el detalle del último registro
- Dado que registré comidas hoy
  Cuando miro Hoy
  Entonces veo la última comida con sus calorías y macros, y las calorías acumuladas en su KPI
- Dado que abro la app con caché
  Cuando carga
  Entonces Hoy se muestra en menos de 1 s (RNF-05)

## HU-43 Vista Semana con mapa de calor (Must · R1)

**Versión R1a (P-14):** la intensidad del verde depende solo del estado (PARCIAL más claro que HECHO); KPIs semanales: % de la semana cumplida y sesiones vs meta.
Como usuario quiero cambiar Hoy a Semana, para ver dónde se cae mi semana.
- Dado que toco "Semana"
  Cuando cambia la vista
  Entonces veo un mapa de áreas × 7 días: verde si cumplí (más intenso con más volumen), coral si fallé, gris si no tocaba o aún no llega
- Dado que estoy en Semana
  Cuando miro los KPIs
  Entonces son los semanales (% de la semana cumplida, sesiones vs meta, horas de foco, días en meta)

## HU-44 Detalle de un KPI (Should · R2)
Como usuario quiero tocar un KPI y ver su detalle, para entender el número.
- Dado que toco un KPI
  Cuando se abre el detalle
  Entonces veo el desglose y una gráfica de 8 semanas en la misma pantalla

## HU-45 Elegir mis KPIs (Could · R2)
Como usuario quiero elegir qué 5 KPIs veo, para enfocarme en lo que me importa.
- Dado que no he elegido
  Cuando abro Hoy
  Entonces se muestran los KPI principales de las 5 áreas con más registros en 28 días
