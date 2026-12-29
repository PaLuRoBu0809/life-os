# Plan 017 — Cierre del día

| Archivo | Qué hace |
|---|---|
| `supabase/migrations/20261229140000_crear_resumen_dia.sql` | `resumen_dia`, con RLS |
| `app/src/features/hoy/domain/resumen.ts` | Números del día (`contracts/vectores-dia.json`) y texto de lo que se hizo |
| `app/src/features/hoy/application/cierre.ts` | Cerrar hoy, cerrar días pasados y guardar resúmenes |
| `app/src/features/hoy/application/en-marcha.ts` | Lo que corre con la app abierta: horas, cierre, resúmenes y recordatorios |
| `app/src/features/hoy/presentation/{resumen-noche,descansa}.tsx` | Las dos pantallas de la noche, dentro de Hoy |

**Sin tareas en segundo plano.** El cierre se revisa al abrir la app, cada minuto y al cerrar un bloque. Si la app estuvo cerrada, se pone al día al abrirla.

**Lo automático pierde contra la persona.** "Sin cerrar" y el cierre del día se guardan un milisegundo después de la versión que cambiaron, no con la hora de ahora. Si en otro teléfono ya se cerró ese bloque, gana lo que hizo la persona, y no se avisa un conflicto que nadie provocó.

**`resumen_dia` lleva la hora de su bloque más reciente.** Entre dos teléfonos gana el calculado con datos más nuevos. Se rehace cuando cambia un bloque de los últimos 28 días, también si el cambio llegó de la nube.

**La sección deja su detalle en el bloque.** `bloque.resultado` guarda `resumen`, `detalle` y `minutos`: Hoy no pregunta por series ni páginas.
