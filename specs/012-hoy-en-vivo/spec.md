# Spec 012 — Hoy en vivo: línea de tiempo

- **Historias:** HU-HOY-07, 08, 09, 11 (`docs/requisitos/HU-HOY-hoy-historial-avisos.md`)
- **Decisiones:** Hoy 4, R1-2 · **ADRs:** 0017, 0019
- **Release:** R1 · **Estado:** en construcción (falta probarla en un Android)

## Objetivo

Ver el día como una línea de tiempo con los bloques reales, llenar un hueco y enterarse cuando dos bloques se cruzan.

## Criterios de aceptación

Los de las historias, con estas precisiones:

1. La línea DEBE empezar en la hora de despertar y llegar a la medianoche; se estira si hay un bloque antes o después.
2. Un hueco DEBE contar desde ahora hasta la hora de cierre, y tener 30 minutos o más.
3. Dos bloques que solo se tocan (uno acaba cuando empieza el otro) no se cruzan. Los que ya se cerraron no proponen moverse.
4. CUANDO dos bloques se cruzan, EL SISTEMA DEBE proponer mover el que empieza más tarde al siguiente hueco donde quepa. SI no cabe en lo que queda del día, ENTONCES solo avisa.
5. **Dado** un bloque de un área sin herramienta, **cuando** lo toco, **entonces** lo cierro con Hecho, En parte o No lo hice, y puedo corregirlo después.
6. Las cinco pestañas DEBEN abrir. Las que no tienen sección todavía lo dicen.

## Qué pasa cuando algo falla

- Sin conexión: todo sale del teléfono.
- Un bloque que ya no existe: se vuelve a Hoy.

## Fuera de alcance

- Sugerencia dentro del hueco (E14), eventos de Google (E36), botones de Historial y Avisos en el encabezado (E35).
- Mover arrastrando y el botón + (E13); foco (E14).
