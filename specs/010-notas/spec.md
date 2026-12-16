# Spec 010 — Notas transversales y búsqueda global

- **Historias:** HU-73, HU-74 (`docs/requisitos/RF-NOT.md`)
- **ADR:** 0018 (notas enlazables a todo)
- **Release:** R1b (tarea R1.13) · **Depende de:** spec 002 (tabla `nota` y `buscar_notas`) · **Estado:** en construcción (`dev/r1`)

## Objetivo

No perder ideas: escribir una nota rápida enlazada a lo que estoy haciendo, o suelta, y encontrarla después con una búsqueda que no exige tildes.

## Criterios de aceptación

1. Desde un check-in guardado o un libro, el botón "Nota" crea una nota con título, idea, cuerpo, resumen opcional y etiquetas, enlazada a ese elemento. Hábito, meta, habilidad y proyecto usan el mismo componente cuando tengan pantalla.
2. Una nota creada desde la pestaña Notas queda suelta.
3. SI el título está vacío, ENTONCES se muestra la primera línea de la idea (o del cuerpo).
4. SI se borra el elemento enlazado, ENTONCES la nota sigue y dice "Sin enlace".
5. CUANDO busco "rls usuarios", aparece la nota "probar RLS con dos usuarios" con lo encontrado resaltado y el elemento al que está enlazada.
6. Ninguna búsqueda muestra notas de otro usuario (RLS de `nota`, spec 002).
7. Las etiquetas se guardan en minúsculas y sin repetir; editar una nota conserva su enlace.
8. El título y el resaltado coinciden con `contracts/vectores-notas.json`.

## Fuera de alcance

- Preguntas de repaso desde una nota (HU-75, R1.16). Enlazar a hábitos, metas, habilidades y proyectos desde sus pantallas llega con ellas.
