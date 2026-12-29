# Spec 007 — Prueba local-first

- **Historias:** ninguna completa (tarea técnica R0.6a); prepara HU-AJU-18, 19 y 20
- **ADRs:** 0017 · **RNF:** 06 y 08
- **Release:** R0 · **Estado:** terminada (elige PowerSync)

## Objetivo

Cerrar P-09 con evidencia: qué motor sincroniza el SQLite del teléfono con Supabase.

## Criterios de aceptación

1. **Dado** que no hay red, **cuando** registro 20 bloques, **entonces** los veo al instante y siguen ahí si cierro y abro la app.
2. **Dado** que vuelve la red, **cuando** se sincroniza, **entonces** hay exactamente 20 en Supabase, aunque se pierdan respuestas a mitad de la subida.
3. **Dado** otro teléfono de la misma cuenta, **cuando** se conecta, **entonces** recibe los 20. Otro usuario no recibe ninguno.
4. **Dado** que edité lo mismo en dos teléfonos sin red, **cuando** se sincronizan, **entonces** en los dos queda el cambio más reciente.
5. **Dado** que el servicio se cae, **cuando** vuelve, **entonces** la app se pone al día sola.

## Fuera de alcance

- Probar en un teléfono: el cliente de desarrollo llega en la E9. La prueba usa el mismo motor desde Node.
