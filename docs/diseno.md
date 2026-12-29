# Diseño de la interfaz

Revisado el 2026-12-26. Decisión de librerías: ADR 0016. Los tokens y reglas de la PWA anterior están en el historial de git de este archivo.

## Fuente visual

**Canvas "Life OS: mockups pantallas"**: https://claude.ai/artifact/UitDvza4pWf9JYkdVTctjP

Cada página del canvas es una sección del MVP con sus pantallas definitivas, en filas por épica. Si el canvas y este documento no coinciden, **gana este documento** y se actualiza el canvas.

**Copia local:** `docs/diseno/mockups/<sección>/<Archivo>.png` (imagen) y `.html` (textos y medidas exactas), con un `README.md` por sección y un `indice.json`. Son 213 pantallas exportadas el 2026-12-26. La carpeta está en `.gitignore`: el repositorio es público y los mockups traen datos de ejemplo que no se publican (decisión de Pablo, 2026-12-26). En otro computador hay que extraer ahí `life-os-mockups.zip`. **Se lee primero la copia local**; el canvas es el respaldo.

| Página del canvas | Prefijo de archivos | Pantallas | Historias |
|---|---|---|---|
| Hoy · definitivo (abre por defecto) | `Hd*` | 29 | HU-HOY |
| Gimnasio · definitivo | `Gd*` | 28 | HU-GYM |
| Proyectos · definitivo | `Pd*` | 31 | HU-PRO |
| Aprendizaje · definitivo | `Ad*` | 28 | HU-APR |
| Lectura · definitivo | `Ld*` | 25 | HU-LEC |
| Notas · definitivo | `Nd*` | 25 | HU-NOT |
| Metas · definitivo | `Md*` | 20 | HU-MET |
| Primer uso y Ajustes · definitivo | `Jd*` | 27 | HU-AJU |
| Exploración | (varios) | — | Primera ronda, solo referencia |

Al construir una pantalla, el PR enlaza su mockup (`Página › Archivo`, por ejemplo `Hoy › HdHoy`).

## Tokens

Fuente única: `app/src/shared/ui/tokens.ts` (ADR 0016). `tailwind.config.js` lo importa.

### Colores por área

| Área | Color | Fondo suave | Texto | Ícono |
|---|---|---|---|---|
| Gimnasio | `#D9480F` | `#FBEDE4` | `#A23A0C` | mancuerna |
| Proyectos | `#3B5BDB` | `#E8EDFC` | `#2B45B0` | tablero kanban (no el de código) |
| Aprendizaje | `#7048C8` | `#EFE9FA` | `#5A35A8` | grafo |
| Lectura | `#2F8A4F` | `#E5F2E9` | `#1F6B3A` | libro |
| Notas | `#B7791F` | `#FBF3E4` | `#8A5A10` | nota |
| Metas y reportes | `#0F766E` | `#E3F3F1` | `#0B5A54` | diana |
| Google Calendar (eventos) | `#8A8984` | `#ECEAE4` | `#4A4945` | calendario, en gris |

El color de un área sirve para barras, íconos y franjas. Para **letra** sobre el fondo suave o sobre blanco se usa la columna Texto, que cumple 4,5:1 (`tokens.test.ts` lo comprueba).

El usuario puede cambiar el color de un área entre 10 colores probados (HU-AJU-16).

### Neutros y estados

| Token | Valor | Uso |
|---|---|---|
| `tinta` | `#17171A` | Texto principal |
| `tinta-media` | `#4A4945` | Texto secundario (contraste ≥ 4,5:1 sobre blanco) |
| `tinta-suave` | `#6B6A66` | Etiquetas y ayudas |
| `fondo` | `#F6F5F2` | Fondo de pantalla y celdas |
| `superficie` | `#FFFFFF` | Tarjetas y hojas |
| `borde` | `#E4E2DC` | Bordes |
| `separador` | `#F1EFEA` | Líneas internas de listas |
| `relleno` | `#ECEAE4` | Botones secundarios, botones de ícono y fondo de barras de progreso |
| `inactivo` | `#8A8984` | Íconos sin seleccionar; nunca para letra |
| `a_tiempo` | `#2F8A4F` | Meta a tiempo, cumplido |
| `en_riesgo` | `#D97706` | En riesgo, bloques que se cruzan (naranja) |
| `atrasada` | `#C92A2A` | Atrasada |
| fondo y texto de estado | `#E6F2EA` `#23693C` · `#FFF1E0` `#8F4700` · `#FBE7E1` `#A23A0C` | Chips y avisos: a tiempo · en riesgo · atrasada |
| `ahora` | `#E03131` | Marca de "ahora" en la línea de tiempo |
| `velo` | `rgba(23, 23, 26, 0.3)` | Fondo detrás de hojas y diálogos |

Historial: el mes en **tonos de verde** según cumplimiento; gris si no hubo plan.

### Tipografía y medidas

- **Inter** (400, 500, 600, 700). Tamaños: 24 título de pantalla, 20 cifra principal, 15 cuerpo, 13 secundario, 11 etiqueta; nada por debajo de 11 (los textos de 8 a 10 px de los mockups se construyen a 11).
- Radios: 14 tarjetas, 10 chips y campos, 28 hojas y diálogos, 999 pastillas. Espacios en múltiplos de 4.
- Objetivos táctiles ≥ 44 × 44 dp.

## Componentes base (`app/src/shared/ui/`)

| Componente | Dónde aparece |
|---|---|
| `LineaDeTiempo`, `Bloque`, `MarcaAhora`, `HuecoLibre` | Hoy, Historial › día, Organiza tu día |
| `Tarjeta`, `TarjetaArea` | Todas las secciones |
| `Chip` (estado, área, filtro) | Estados de meta, filtros, tipos de nota |
| `BarraProgreso`, `Anillo` | Metas, OKR, objetivo de páginas |
| `HojaInferior`, `Dialogo` | Mover bloque, registro rápido, confirmaciones |
| `Grafica` (línea y barras con ejes, unidades y fechas completas) | Progreso de gimnasio, horas de proyectos, tendencias |
| `Pasos` ("Paso 2 de 6") | Organiza tu día, primer uso |
| `Segmentos` (pestañas dentro de una pantalla, sin animación) | Gimnasio, tipo de meta |
| `ListaOrdenable` (arrastrar o acciones de TalkBack), `Contador` (− / +), `CampoNumero` (número con − / +) | Rutinas, ciclo, series |
| `Vacio`, `Aviso`, `TarjetaDeshacer` | Estados vacíos, bandeja, acciones reversibles |
| `Campo` (etiqueta y error), `LogoGoogle` | Formularios, cuenta |
| `PorSubir` (nube y cantidad) | Hoy, cuenta |
| `BarraInferior`, `Encabezado`, `BotonFlotante` (+) | Navegación |

## Navegación

Barra inferior: **Hoy · Gimnasio · Proyectos · Aprendizaje · Lectura**. El botón + (registro rápido) está en Hoy. En el encabezado de Hoy van tres botones: Historial, Avisos y **perfil**. El menú de perfil abre Notas, Metas y Ajustes (decisión de Pablo, 2026-12-26).

> Pendiente del canvas: el botón Hoy de las páginas de Gimnasio, Proyectos, Aprendizaje y Lectura todavía apunta a la pantalla vieja (`HoyDia`); el encabezado de Hoy no muestra el botón de perfil, y el panel de Metas dibuja una sexta pestaña que no se construye. Mientras se corrige, manda esta sección.

## Reglas

| ID | Regla |
|---|---|
| DR-01 | Una pantalla responde una pregunta; el título la dice. |
| DR-02 | Una cifra siempre va con su meta, unidad y comparación; nunca un número suelto. |
| DR-03 | Las gráficas tienen eje con unidades y fechas completas ("lun 14 dic"), no "día 1". |
| DR-04 | Cada bloque lleva el color de su área; los eventos de Google van en gris. |
| DR-05 | La app sugiere: toda sugerencia tiene Aceptar, Otra y Dejar libre. Nada se aplica solo. |
| DR-06 | Acciones reversibles con `TarjetaDeshacer`; las que cambian el plan o borran, con confirmación. |
| DR-07 | Sin culpa ni rachas: "Lo dejé" en lugar de "Abandonaste"; "Descansa" al cerrar la noche. |
| DR-08 | Logros y resúmenes no suenan: van a la bandeja. |
| DR-09 | Íconos de lucide, sin emoji; botones de solo ícono con `accessibilityLabel`. |
| DR-10 | Ningún color suelto en una pantalla: siempre un token (regla de calidad, aviso). |
