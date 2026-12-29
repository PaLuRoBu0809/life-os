# Spec 008 — Datos en el teléfono y acciones

- **Historias:** HU-AJU-18 (criterios 2 y 3), HU-AJU-19 y el nombre de HU-AJU-12
- **ADRs:** 0017 · **RNF:** 06 y 08
- **Release:** R0 · **Estado:** en construcción (falta probarla en un Android)

## Objetivo

Que toda la app lea y escriba en el teléfono, y que la nube se ponga al día sola.

## Criterios de aceptación

1. **Dado** que no hay internet, **cuando** registro algo, **entonces** se ve al instante y sale la marca "N por subir".
2. **Dado** que vuelve la conexión, **cuando** se sincroniza, **entonces** todo sube una sola vez, la marca desaparece y veo la hora del último respaldo.
3. **Dado** que edité lo mismo en dos teléfonos sin conexión, **cuando** se sincronizan, **entonces** queda el cambio más reciente y la bandeja recibe un solo aviso con cuál quedó y cuál se reemplazó.
4. **Dado** que registré cosas sin cuenta, **cuando** entro a una, **entonces** todo pasa a ella y le gana al perfil automático.
5. Los datos de dos cuentas NO DEBEN mezclarse en un mismo teléfono.
6. CUANDO cierro sesión, EL SISTEMA DEBE borrar del teléfono lo ya respaldado y conservar lo que falte por subir.
7. SI Postgres rechaza un dato, ENTONCES el sistema avisa y sigue subiendo lo demás.
8. El esquema local y el de Postgres DEBEN tener las mismas tablas y columnas.

## Qué pasa cuando algo falla

- No se puede abrir la base: mensaje con "Reintentar"; los datos no se borran.
- La app se cierra mientras pasa los datos a la cuenta: al abrir de nuevo termina, sin duplicar.
- Sesión vencida: no se sube nada hasta que vuelva a haber sesión.

## Fuera de alcance

- Pantalla de la bandeja y "Usar el anterior" (E35), foto y zona horaria del perfil (E40).
