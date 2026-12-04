# Diseño de la interfaz

Revisado el 2026-12-04. Decisión de librerías: ADR 0009. Referencia visual: [mockups del flujo principal](https://claude.ai/artifact/PMBztjtNKKc1xNpVuhWnJ6) (Hoy, Nuevo hábito, Check-in, Resumen de sesión, Área Estudio, Coach).

## Tokens

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--fondo` | `#F4F8F5` | `#0C1411` | Fondo de pantalla |
| `--superficie` | `#FFFFFF` | `#13201A` | Tarjetas |
| `--borde` | `#DFE7E2` | `#24342C` | Bordes y pistas de barras |
| `--tinta` | `#13201A` | `#E6EFE9` | Texto principal |
| `--tinta-suave` | `#4B5D54` | `#A8BBB0` | Texto secundario (contraste ≥ 4,5:1) |
| `--verde` | `#0F3B2E` | `#0F3B2E` | Encabezados de resultado, chips activos |
| `--menta` | `#D4F3E1` | `#173A2C` | Fondos de apoyo |
| `--bien` | `#11804F` | `#4FD18F` | Tendencia buena, cumplido |
| `--accion` | `#CC3D1F` | `#FF6B4A` | Botón principal, lo que pide atención |
| `--alerta-fondo` | `#FFF1EC` | `#3A1A12` | Fondo de alertas |

Tipografía: **Outfit** 600/700 para títulos y cifras; **Inter** 400/500/600 para texto. Tamaños: 28 (título de pantalla), 22 (cifra de KPI), 16 (cuerpo e inputs), 13 (secundario); nada por debajo de 12.

## Reglas

| ID | Regla |
|---|---|
| DR-01 | Una pantalla responde una pregunta; el título la dice. |
| DR-02 | Un KPI siempre es "valor / meta" con barra y tendencia; nunca un número suelto. |
| DR-03 | La tendencia se colorea según la dirección de la métrica (en "menos es mejor", subir es coral). |
| DR-04 | Una sola alerta visible en Hoy. |
| DR-05 | Objetivos táctiles ≥ 44 px; inputs a 16 px (evita el zoom en iPhone). |
| DR-06 | El botón principal es coral y está abajo, al alcance del pulgar. |
| DR-07 | Datos de ejemplo marcados como tales; nunca cifras inventadas en producción. |
| DR-08 | Íconos de lucide; sin emoji. Botones de solo ícono con `aria-label`. |
| DR-09 | Lo que dice la IA lleva la etiqueta "Revisado · cifras verificadas" o no se muestra. |
| DR-10 | Textos sin jerga ni culpa: "No lo hice" en lugar de "Fallaste". |

## Pantallas y trazabilidad

| Pantalla | Ruta | Historias | Mockup |
|---|---|---|---|
| Hoy (Día/Semana) | `/` | HU-06, 43, 44 | Hoy · Día y Semana |
| Nuevo hábito | `/habitos/nuevo` | HU-07, 17, 15 | Nuevo hábito · asistente |
| Check-in | `/check-in/:habitoId` | HU-08, 20, 46 | Check-in · Gimnasio |
| Resumen de sesión | `/check-in/:id/resumen` | HU-50, 42 | Resumen de sesión |
| Área | `/areas/:areaId` | HU-22, 25, 28, 34 | Área · Estudio |
| Coach | `/coach` | HU-52 | Coach IA |
| Revisión semanal | `/revision` | HU-40 | (por diseñar) |
| Cierre de estudio | `/estudio/cierre/:sesionId` | HU-54, 25, 26 | (por diseñar) |

Navegación inferior: Hoy · Áreas · Registrar (botón central) · Progreso · Coach.
