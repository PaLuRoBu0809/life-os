# Spec 011 — Primer uso mínimo

- **Historias:** HU-AJU-01, 02, 03, 05, 06 (`docs/requisitos/HU-AJU-primer-uso-ajustes.md`)
- **Decisiones:** A1 a A5 · **ADRs:** 0017, 0018
- **Release:** R1 · **Estado:** en construcción (falta probarla en un Android)

## Objetivo

La primera vez, la persona elige sus áreas, su horario y si quiere avisos en unos 3 minutos, o lo salta y lo termina después.

## Criterios de aceptación

Los de las historias, con estas precisiones:

1. **Dado** que abro la app por primera vez, **entonces** veo la bienvenida con Empezar y Explorar primero. Empezar sigue por la cuenta (HU-AJU-18); Explorar primero entra sin cuenta con todos los pasos pendientes.
2. El total de "Paso N de M" DEBE contar solo los pasos que existen: hoy 4 (bienvenida, áreas, horario, avisos).
3. SI falta la hora de despertar, o el cierre no es posterior a ella, ENTONCES no se guarda y se dice por qué. La hora de despertar no trae sugerencia; el cierre sugiere 9:00 pm.
4. SI la app se cierra a mitad del recorrido, ENTONCES al volver sigue en el paso que tocaba.
5. **Dado** que entro con una cuenta que ya configuré en otro teléfono, **cuando** bajan mis datos, **entonces** no se repite el recorrido.
6. **Dado** que configuré algo sin cuenta y sin poner mi nombre, **cuando** creo la cuenta, **entonces** la configuración sube y se conserva el nombre de la cuenta.
7. Un área en pausa sigue en pausa si no la toco.

## Qué pasa cuando algo falla

- Sin conexión: todo se guarda en el teléfono. Si se espera la primera bajada de una cuenta, se puede seguir sin esperar.
- Android niega el permiso: el paso queda hecho y se explica que los avisos van a la bandeja.

## Fuera de alcance

- Paso de Gimnasio (E15), Lectura (E26), Proyectos (E20), Aprendizaje (E27) y Google Calendar (E36).
- "Listo" abre Organiza tu día (HU-AJU-06.4): hasta la E14 abre Hoy.
- Ver los pasos "Sin configurar" y cómo activar los avisos desde Ajustes (HU-AJU-05.3 y 06.3): pantalla de Ajustes, E40.
- Un cierre después de la medianoche.
