# Spec 008 — Tipo Lectura

- **Historias:** HU-30, HU-31, HU-69 (`docs/requisitos/RF-LEC.md`)
- **ADR:** 0011 (tipos como módulos), 0018 (notas enlazables)
- **Release:** R1b (tarea R1.8) · **Depende de:** specs 002, 004 y 007 · **Estado:** en construcción (`dev/r1`)

## Objetivo

Leer con constancia y retener lo leído: cada sesión deja minutos, página final, la idea clave sin mirar y cómo se aplica; la biblioteca muestra el avance de cada libro y sus ideas por capítulo.

## Criterios de aceptación

1. CUANDO agrego un libro de 320 páginas y registro la página 80, EL SISTEMA DEBE mostrar 25 % leído (HU-30).
2. El check-in Estándar de un hábito Lectura pide libro, minutos y página final; capítulo, idea clave, "¿Cómo lo aplicas?" y citas son opcionales (HU-31, 69).
3. Al guardar, se actualizan el avance del libro y los días leídos de la semana (KPI en Hoy).
4. SI se guarda sin idea clave, ENTONCES se guarda, y el formulario muestra una vez "Resume en 2 frases sin mirar el libro".
5. SI la página final es menor que la de la sesión anterior, ENTONCES se ve el error y no se guarda; la base rechaza una página mayor que el total.
6. Llegar a la última página marca el libro como terminado; se puede volver a "Leyendo".
7. Al abrir un libro aparecen sus ideas clave por capítulo, en orden de lectura, con "cómo lo aplico" y citas (HU-69).
8. Alertas: 3 días seguidos sin leer (prioridad 2) y un libro sin avanzar 14 días (prioridad 1).
9. Cada usuario ve solo sus libros y sesiones (RLS con dos usuarios).
10. Los cálculos coinciden con `contracts/vectores-lectura.json`.

## Qué pasa cuando algo falla

- Sin conexión al cargar los libros: "No pudimos cargar tus libros. Revisa tu conexión."
- Un "No lo hice" borra la sesión de ese día; el libro vuelve a la página anterior.

## Fuera de alcance

- Enlace a habilidad o proyecto (va en una nota, spec de Notas, ADR 0018) y "Crear pregunta de repaso" (HU-75, R1.16).
- Fecha estimada de término (HU-32, R2.7).
