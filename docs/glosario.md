# Glosario y convenciones

| Término | Significado |
|---|---|
| Bloque | Unidad del calendario: un tramo de tiempo de un área que abre su herramienta (ADR 0019) |
| Día | Registro de una fecha: energía, sueño, foco, estado y resumen de noche |
| Foco del día | El bloque que más empuja una meta en riesgo; se pregunta primero en la noche |
| Organiza tu día | Recorrido de la mañana: cómo llegas, revisar plan, huecos, foco, Comenzar mi día |
| Hueco | Tramo libre de 30 minutos o más; recibe una sugerencia |
| Cierre del día | Con el último bloque o a la hora de cierre (21:00); termina en "Descansa" |
| Bandeja | Avisos que no suenan: Para actuar y Logros y resúmenes |
| Constancia | % de bloques cumplidos sobre planeados en los últimos 28 días; sin rachas (ADR 0010) |
| Área | Gimnasio, Proyectos, Aprendizaje o Lectura (y Notas, Metas transversales) |
| Ciclo | Orden de rutinas y descansos de Gimnasio que avanza un paso por día y vuelve a empezar |
| RIR | Repeticiones en reserva; obligatorio en cada serie (0 = al fallo) |
| 1RM estimado | Epley con RIR: peso × (1 + (reps + RIR) / 30) |
| Serie efectiva | Serie con RIR ≤ 3 (configurable) |
| Volumen | Σ peso × repeticiones |
| OKR / KR | Objetivo trimestral con 1 a 4 resultados clave; % = promedio simple |
| WIP | Límite de tareas En curso (3 por defecto) |
| Habilidad | Algo que se aprende con meta, ruta de temas y niveles |
| Nivel | Nuevo · Lo sigo con guía · Lo hago solo · Lo resuelvo bien · Lo enseño |
| Evidencia | Prueba necesaria para subir de nivel |
| FSRS | Algoritmo de repaso espaciado; retención deseada 90 % |
| Ficha final | 3 ideas + 1 acción + calificación al terminar un libro de estudio |
| Ideas para hoy | 3 notas de libros que vuelven cada mañana |
| Estado de meta | A tiempo (≥ 90 % del esperado), en riesgo (70–90 %), atrasada (< 70 %) |
| Resumen | Números ya calculados que la app guarda y Claude lee (ADR 0020) |
| MCP | Protocolo con el que Claude se conecta a Supabase (ADR 0021) |
| EAS | Servicios de Expo para compilar, actualizar y publicar la app |
| Gate | Punto de control del plan (14 y 66 días de uso) |

## Formatos

- Fechas en la UI: "viernes 4 de diciembre"; en la base: `date` local + `timestamptz`.
- "Hoy" se calcula en la zona horaria del usuario (`perfil.zona_horaria`), nunca con `toISOString()`.
- Números: coma decimal y punto de miles en la UI (`1.420`, `62,5 kg`); punto decimal en código y JSON.
- Porcentajes redondeados a entero en KPIs y a 1 decimal en comparativas.
- Pesos en kg (o lb si el usuario lo elige; el dato se guarda en kg); tiempos en minutos u "1 h 35".

## Nombres en código

- Español técnico sin abreviaturas: `calcularUnoRmEstimado`, `registrarSerie`, `PantallaSesion`.
- Enums en MAYÚSCULAS: `EstadoBloque.HECHO`, `Area.GIMNASIO`.
- Archivos de componentes en PascalCase; el resto en kebab-case.
- Ramas: `dev/<tema-corto>`. Commits: Conventional Commits con ámbito = feature (`feat(gimnasio): …`).
