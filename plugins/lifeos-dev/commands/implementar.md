---
description: Implementa la siguiente tarea pendiente de una spec, con pruebas y documentación
argument-hint: "specs/NNN-nombre [Tn]"
---

Sigue la skill `implementar-historia` (pasos 4 a 6) para $ARGUMENTS.

1. Toma la tarea indicada o la primera sin marcar en `tasks.md`. Una sola tarea.
2. Si no estás en una rama `dev/<tema>`, crea una.
3. Orden: dominio puro con pruebas y vectores → migración con RLS y prueba con dos usuarios → infraestructura → hooks → UI.
4. Si descubres que la spec estaba mal, detente, corrige `spec.md` y avisa antes de seguir.
5. Corre lint, typecheck y pruebas. El hook Stop también lo hará.
6. Marca la tarea en `tasks.md` y en `docs/tareas.md`, actualiza `docs/` si cambió algo y agrega una fila a la bitácora.
7. Propón el commit con Conventional Commits y resume qué hiciste, qué probaste (salida real) y qué sigue.
