---
description: Carga una etapa del plan por sesiones (docs/sesiones.md) con el mínimo contexto y la construye de punta a punta
argument-hint: "N (número de etapa, por ejemplo 5 o 12)"
---

Vas a trabajar la **etapa E$ARGUMENTS** de `docs/sesiones.md`. Una etapa es una sesión: ahorra contexto.

**Cargar (solo esto):**

1. Ficha E$ARGUMENTS: `Grep` con `^## E$ARGUMENTS ` en `docs/sesiones.md` y lee desde ahí hasta el siguiente `^## `. **No leas el archivo entero.** Lee también la sección "Protocolo de una sesión" (unas 20 líneas al inicio) si no la conoces.
2. La **nota de traspaso** de la etapa anterior: su ficha, solo la línea "Traspaso".
3. Las historias de la ficha **por ID**: `Grep` con `^### HU-XXX-NN` en `docs/requisitos/` y lee con `offset`/`limit` solo esas historias, más la tabla "Decisiones" de ese archivo si la ficha la menciona. Nunca leas un archivo de requisitos completo.
4. Solo los documentos que la ficha lista en **Lee**. Si hay pantalla, sus mockups en `docs/diseno/mockups/<sección>/`: busca la pantalla en el `README.md` de la sección, mira el `.png` y abre el `.html` solo para textos y medidas. No los leas todos. La carpeta no está en git; si falta, pídele a Pablo `life-os-mockups.zip` y, como respaldo, usa el canvas (enlace en `docs/diseno.md`).
5. Si la ficha depende de algo que no existe todavía, dilo antes de programar.

**Construir:**

6. Rama `dev/<tema>` desde `main` actualizado.
7. Spec en `specs/NNN-nombre/`, donde NNN es el número de etapa en 3 dígitos (`/lifeos-dev:especificar`). Plan y tareas (`/lifeos-dev:planear`). Código, una tarea a la vez (`/lifeos-dev:implementar`), en el orden dominio → migración → infraestructura → acciones → UI.
8. Una prueba por criterio de aceptación. Fórmulas con vector en `contracts/` generado por código.

**Cerrar:**

9. Verifica el criterio de **Salida** de la ficha con salida real: lint, typecheck y test en `app/`; `supabase db reset` si hubo migraciones. Si hubo pantalla, pídele a Pablo la prueba en el Android.
10. En `docs/sesiones.md` llena la línea **Traspaso** de la ficha (máximo 10 líneas). En `docs/tareas.md` marca la etapa, mueve "Etapa actual" a la siguiente y agrega una fila a la bitácora.
11. Commit Conventional y PR (con el ID de las historias y el mockup). Pablo fusiona.
12. Termina diciendo: qué se hizo, qué se probó, qué quedó provisional y "Abre una ventana nueva y corre `/lifeos-dev:etapa <N+1>`".

Si la etapa no cabe en la sesión, pártela en `ENa` y `ENb` dentro de `docs/sesiones.md`, cierra lo hecho como `ENa` y deja el resto en el traspaso.
