# Producto: Life OS

Revisado el 2026-12-26. Reemplaza a [`historico/producto-v1.md`](historico/producto-v1.md).

## En una frase

Life OS es una app móvil personal para organizar el día en un calendario: cada bloque abre su herramienta (gimnasio, proyectos, aprendizaje, lectura) y la app mide el progreso sin rachas ni culpa.

## Para quién

Primero para dos usuarios: **Isaac Cano Orozco** y **Pablo Luis Rodríguez Burgos**, estudiantes de Ingeniería de Sistemas, cada uno con sus propios datos. Ninguno tiene datos fijos en la app: todo se configura en el primer uso y se edita después (HU-AJU-01 a 11). Después del Gate de 66 días se decide si se comercializa.

## Por qué

La versión anterior (hábitos con check-ins y formularios por tipo) se sintió como llenar formularios. La idea nueva es la de los planificadores de día como Structured: **lo que no está en el calendario no pasa**. El día se planea en la mañana, se vive en una línea de tiempo y se cierra en la noche.

## Cómo se usa un día

```mermaid
flowchart LR
  A["Mañana<br/>Organiza tu día<br/>energía · plan · huecos · foco"] --> B["Durante el día<br/>Hoy: línea de tiempo<br/>tocar un bloque abre su herramienta"]
  B --> C["Noche<br/>Cierre del día<br/>foco cumplido · resumen · Descansa"]
  C --> D["Historial<br/>mes en verdes<br/>constancia de 28 días"]
  B -. avisos .-> E["Bandeja<br/>Para actuar · Logros"]
```

## Secciones del MVP

| Sección | Qué hace | Historias | Mockups |
|---|---|---|---|
| **Hoy, Historial y Avisos** | Organiza tu día, línea de tiempo, cierre de noche, historial del mes, bandeja y recordatorios, Google Calendar | HU-HOY-01..24 | Página "Hoy · definitivo" (29) |
| **Gimnasio** | Ciclo de rutinas, sesión con series (peso, reps, RIR obligatorio), 1RM estimado, metas de fuerza, físico y constancia, volumen y series efectivas | HU-GYM-01..27 | "Gimnasio · definitivo" |
| **Proyectos** | Hasta 3 proyectos activos con OKR obligatorio, tablero Kanban con límite, hitos, bloqueos, meta de horas y revisión del domingo | HU-PRO-01..22 | "Proyectos · definitivo" (31) |
| **Aprendizaje y habilidades** | Hasta 3 habilidades con meta, ruta de temas como grafo, niveles con evidencia, técnica Feynman, tarjetas FSRS | HU-APR-01..24 | "Aprendizaje · definitivo" (28) |
| **Lectura y mindset** | Objetivo diario de páginas, hasta 2 libros a la vez, notas con tipo y página, ficha final, Ideas para hoy | HU-LEC-01..22 | "Lectura · definitivo" (25) |
| **Notas transversales** | Una nota que se pega a cualquier cosa, bandeja, búsqueda global, convertir en tarea o tarjeta | HU-NOT-01..20 | "Notas · definitivo" (25) |
| **Metas y reportes** | Panel con las metas de todas las áreas, visión de vida, reporte semanal y mensual, constancia global, balance de horas | HU-MET-01..16 | "Metas · definitivo" (20) |
| **Primer uso y Ajustes** | Recorrido de 6 pasos, configuración mínima por área, ajustes, cuenta, sin conexión, exportar y borrar | HU-AJU-01..22 | "Primer uso y Ajustes · definitivo" (27) |

Canvas de mockups: https://claude.ai/artifact/UitDvza4pWf9JYkdVTctjP (detalle en [`diseno.md`](diseno.md)).

## El asistente

El asistente de Life OS es **Claude**, conectado a la base de datos con MCP (ADR 0021). La app no tiene chat propio en el MVP. Desde la app de Claude (texto o voz) se puede preguntar por el progreso, pedir feedback y, en la fase 2, registrar ("acabo de hacer press de banca, 57 kg × 10, RIR 5"). Detalle en [`mcp.md`](mcp.md).

## Reglas del producto

1. **La app sugiere, tú decides.** Nada se mueve, se aplica ni se guarda como dato sin tu toque.
2. **Sin datos fijos.** Metas, horarios, rutinas y objetivos los defines tú; los valores por defecto son sugerencias.
3. **Los números los calcula el código**; la IA solo propone y redacta (ADR 0020).
4. **Constancia, no rachas**: % de los últimos 28 días (ADR 0010).
5. **Solo suenan los recordatorios** (máximo 5 al día, silencio de 22:00 a 06:00); logros y resúmenes van a la bandeja.
6. **Se puede dejar algo sin culpa**: un libro, una habilidad o un proyecto pausado no bajan ningún indicador.

## Fuera del MVP

Universidad, Finanzas, Alimentación, chat dentro de la app, editar Google Calendar en los dos sentidos, generar preguntas desde PDF, iOS, widgets y relojes.

## Métricas de éxito

- **Gate de 14 días** (después de R2): Isaac y Pablo planean y cierran el día al menos 12 de 14 días.
- **Gate de 66 días** (después del MVP completo): constancia global ≥ 70 % y decisión registrada en un ADR sobre comercializar o seguir personal.
