# Tipos de seguimiento

Revisado el 2026-12-15 (ADR 0015, 0020; P-18 a P-21). Decisión: ADR 0011. Cada tipo es un módulo en `web/src/features/tipos/<tipo>/` que implementa `TipoDeSeguimiento` y trae: qué se registra (esquema Zod), qué calcula (funciones puras), KPI principal, preguntas de reflexión, reglas de alerta y manual del agente.

## Catálogo

| Clave | Tipo | Release | Qué se registra | Qué calcula | KPI principal | Alertas |
|---|---|---|---|---|---|---|
| `FUERZA` | Fuerza / gimnasio | R1a | Rutina; peso, reps, descanso y RIR opcional por serie; **plan de la próxima sesión** por ejercicio; nota rápida; duración | Volumen, 1RM (Epley), **diferencia real vs. plan**, **% de series que cumplen el plan**, propuesta de doble progresión, series por grupo muscular, récords | 1RM estimado de 3 ejercicios clave y volumen semanal; avance: sesiones/semana y % de series que cumplen el plan | 1RM cae > 3 % en 3 sesiones; grupo sin estímulo 10 días; > 7 días sin entrenar |
| `ESTUDIO` | Estudio / aprendizaje | Aplazado | Materia y tema; minutos de foco; recuerdo libre; autoevaluación; "qué aprendí" | Minutos por materia; % aciertos; repasos al día; nota necesaria | % de aciertos sin apuntes (con minutos de foco al lado) | Aciertos < 60 % dos semanas; > 3 repasos atrasados; examen en 7 días con cobertura baja |
| `LECTURA` | Lectura | R1b | Libro; minutos; página final; idea clave sin mirar; "cómo lo aplico"; citas; enlace a habilidad o proyecto | Días leídos de 7; ritmo; fecha estimada | Días leídos en la semana | 3 días seguidos sin leer; libro estancado 14 días |
| `PERSONALIZADO` | Personalizado | R1a | Métricas libres (número, duración, sí/no, escala, texto, lista) | % de cumplimiento; tendencia por métrica | La métrica marcada como principal | Las que defina el usuario (umbral, días sin registro) |
| `CARDIO` | Cardio / deporte | R2 | Actividad; duración; distancia; esfuerzo o FC media | Ritmo medio; km o minutos por semana; cambio semanal de carga | Minutos o km semanales vs meta | Carga semanal sube > 10–15 % de golpe; 2 semanas sin sesión |
| `NUTRICION` | Nutrición, variante **`LIGERO`** (por defecto) | R2 | Peso varias veces por semana; porción por comida (menos/normal/más) con nota; fase (volumen, definición, mantenimiento); minutos de cardio | Promedio semanal de peso y su tendencia de 2–3 semanas | Promedio semanal de peso vs. dirección de la fase | Tendencia contraria a la fase 2 semanas → sugerencia de porción o cardio (la persona decide) |
| `NUTRICION` | Nutrición, variante `COMPLETO` | Aplazado | Comida (plantilla, texto; foto en R3); kcal y macros; hambre 1–5 | Kcal y proteína del día; días con meta | Proteína diaria vs meta y kcal en rango | Meta de proteína fallada 3 días; días sin registrar |
| `PROYECTO` | Proyecto (construcción y negocio) | R1c | Check-in de construcción (avance, aprendizaje, bloqueos, siguiente paso, horas profundas, ¿me acerca?); OKR trimestral; indicadores de avance; ficha Mom Test opcional (aplazada) | Indicadores de avance semanales (verde/rojo, 13 semanas); % del OKR; horas profundas | Horas profundas de la semana (P-31; los indicadores en verde, en el Scorecard) | Indicador en rojo 2 semanas; avance en verde 4 semanas sin mover el resultado ("revisa la estrategia"); > 5 días sin check-in |
| `HABILIDAD` | Habilidad y roadmap | R1c | Habilidad; qué aprendí; fuente; nuevo o repaso; ¿funciona?; minutos deliberados; dificultad 1–5; nivel percibido; conexiones del grafo | Minutos por semana; **retención por FSRS** (% de aciertos en 28 días); **% del tiempo dentro del roadmap** | Minutos deliberados de la semana (P-32; la retención, en Habilidades) | Habilidad del roadmap en rojo (< 50 %); > 5 repasos atrasados; < 50 % del tiempo en el roadmap 2 semanas |
| `BIENESTAR` | Bienestar / mindset | R1b | Ánimo 1–5 + una palabra; energía y enfoque 1–5; qué funcionó / qué no; lección; (sueño y meditación opcionales) | Promedios de 7 días; relación de la energía con lo que cumples (≥ 8 pares) | Ánimo promedio de 7 días (P-30) | Sueño < 6 h tres noches |
| `DEJAR` | Dejar un hábito | Aplazado | Ocurrencia o impulso resistido; disparador; cantidad | Días sin ocurrencia; disparadores más frecuentes | % de días sin ocurrencia en 28 | Mismo disparador 3 veces en la semana |
| `FINANZAS` | Finanzas | Aplazado | Monto; categoría; ingreso o gasto | Ahorro del mes; gasto por categoría | Ahorro acumulado vs meta del mes | Categoría supera su presupuesto |

Disponibilidad por fase (ADR 0015): **R1a** Fuerza y Personalizado · **R1b** Lectura y Bienestar · **R1c** Proyecto y Habilidad · **R2** Nutrición ligera y Cardio. Estudio, Dejar y Finanzas están **aplazados**. Los que aún no existen aparecen como "Pronto" en el catálogo.

Cada `ReglaAlerta` lleva `prioridad: number`; Hoy muestra solo la de mayor prioridad (P-12).

## Preguntas de reflexión por tipo

Vienen del tipo y de reglas condicionales; la IA no inventa preguntas (ADR 0013).

| Tipo | Siempre (Estándar) | Profundo | Condicionales |
|---|---|---|---|
| Fuerza | ¿Cómo te fue y qué aprendiste? | ¿Por qué crees que salió así? ¿Qué ajusto? | Energía ≤ 2 → ¿Cómo dormiste? · Contexto "Molestia" → ¿Dónde y desde cuándo? |
| Estudio | ¿Qué aprendí hoy? (1–3 frases) | ¿Qué no pude explicar sin mirar? ¿Qué cambio en el próximo bloque? | Aciertos < 60 % → ¿Qué parte del tema falló? |
| Lectura | Resume en 2 frases sin mirar | ¿Qué idea vas a aplicar? ¿Qué no entendiste? | 3 días sin leer → ¿Qué te lo impidió? |
| Nutrición | ¿Cómo te sentiste después? | ¿Comiste por hambre o por otra cosa? | — |
| Proyecto | ¿Qué hipótesis confirma o refuta? | ¿Qué decisión tomas? | Compromiso "Ninguno" 3 veces → ¿Cambia el segmento o el mensaje? |
| Dejar | ¿Qué lo disparó? | ¿Qué hiciste en vez de eso? | — |

## Manual del agente (fragmento por tipo)

Texto corto que el analista recibe junto al resumen (ADR 0012). Ejemplos:

- **Fuerza**: sobrecarga progresiva; si el RIR fue ≥ 3, sugerir subir carga; si fue ≤ 1, repetir. Relacionar caídas con sueño, energía y días de descanso solo si los datos lo muestran.
- **Estudio**: práctica de recuperación y espaciado; priorizar repasos atrasados antes de material nuevo.
- **Nutrición**: lenguaje neutro, rangos y no restricción; nunca dietas ni consejos médicos.
- **Bienestar**: buscar relaciones con el rendimiento en otras áreas; no diagnosticar.
- **Finanzas**: hábitos de gasto; nunca asesoría de inversión.

## Packs de inicio (HU-49, R2)

| Pack | Crea |
|---|---|
| Fuerza principiante | Hábito Fuerza 3 días/semana, cuerpo completo, KPI 1RM de 3 básicos |
| Estudio que se queda | Bloques de 50 min + recuerdo libre + repasos FSRS, KPI % aciertos |
| Lector constante | 20 min diarios tras un disparador fijo, resumen de 2 frases |
| Validación de cliente | 5 conversaciones/semana con ficha Mom Test |
| Proteína suficiente | Comidas plantilla + meta de proteína diaria |
| Dormir mejor | Hora fija de dormir, sin pantalla 30 min antes, KPI horas promedio |

## Cómo agregar un tipo

Skill `lifeos-dev:tipos-de-seguimiento`. Resumen: módulo + esquema Zod + `calcular` puro con vectores en `contracts/` + formulario + entrada en `registro.ts` + fila en este documento.
