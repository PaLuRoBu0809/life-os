# ADR 0019 — El calendario es el centro: el Bloque como unidad de la app

- **Estado:** aceptada (2026-12-26)
- **Fecha:** 2026-12-26
- **Autores:** Isaac Cano, Pablo Rodríguez
- **Reemplaza:** ADR 0011 (tipos de seguimiento) y ADR 0013 (check-in en tres niveles); en parte ADR 0014

## Contexto

La primera versión (hábitos + check-ins con formularios por tipo) se sintió como "llenar formularios". En el rediseño de diciembre se acordó que **la línea de tiempo del día (estilo Structured) es el centro**: cada cosa que haces es un **bloque** en el calendario y al tocarlo se abre la herramienta de su sección (sesión de gimnasio, tarea, tema, libro). Las ocho secciones del MVP (Hoy/Historial/Avisos, Gimnasio, Proyectos, Aprendizaje, Lectura, Notas, Metas, Primer uso/Ajustes) se especificaron con esa idea.

## Decisión

1. **`dia`**: un registro por fecha local con energía, horas de sueño, foco elegido, estado (`planeado`, `en_curso`, `cerrado`) y resumen de noche.
2. **`bloque`**: inicio, fin, `area` (`gimnasio`, `proyectos`, `aprendizaje`, `lectura`, `libre`), referencia a su objeto (`sesion_gym`, `tarea`, `tema`, `libro`) y estado (`planeado`, `en_curso`, `hecho`, `parcial`, `sin_cerrar`, `movido`, `quitado`). Un bloque cerrado guarda su **resultado** (por ejemplo, "6 de 6 series", "14 páginas").
3. **Cada sección es un módulo de dominio** con sus propias tablas (rutinas y series, proyectos y OKR, habilidades y temas, libros y notas). La sección define cómo se planea un bloque suyo, qué herramienta abre y cómo se cierra.
4. **Organiza tu día** (HU-HOY-01 a 06) arma los bloques del día con las sugerencias de cada sección; la app **propone** y la persona **decide** (nunca mueve nada sola).
5. **Constancia (ADR 0010, se conserva):** % de bloques cumplidos sobre planeados en los últimos 28 días, por área y global; los días sin plan no cuentan; `parcial` = 0,5; sin rachas.
6. **Notas transversales:** una sola tabla `nota` con enlaces (`nota_enlace`) a cualquier objeto; las notas de lectura y las tarjetas FSRS son notas con campos extra (decisión 3 de Notas, por confirmar).
7. Del ADR 0014 sigue: tarjetas con FSRS (`ts-fsrs`), retención 90 % editable, tope de 30 repasos y 10 nuevas al día. Generar preguntas desde un PDF queda para después del MVP.

## Consecuencias

- `docs/datos.md` se reescribe alrededor de `dia` y `bloque`.
- Desaparecen `habito`, `check_in`, los "tipos de seguimiento" y los tres niveles de check-in; `docs/tipos-de-seguimiento.md` pasa a `docs/historico/`.
- Cada sección expone la misma interfaz a Hoy (`ProveedorDeBloques`: sugerir, abrir, cerrar, resultado), descrita en `docs/arquitectura.md`.

## Cuándo revisarla

Si en el Gate de 14 días se registra mucho fuera de bloques (registro rápido sin plan) y la línea de tiempo queda vacía.
