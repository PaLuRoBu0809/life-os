# Spec 010 — Recordatorios locales y cierre de R0

- **Historias:** base de HU-HOY-18 (criterios 3 y 4) y criterio 3 de HU-AJU-05
- **ADRs:** 0018 · **RNF:** 07
- **Release:** R0 · **Estado:** en construcción (falta probarla en un Android)

## Objetivo

Que un recordatorio suene a su hora sin pasar del límite ni romper el silencio.

## Criterios de aceptación

1. **Dado** que ya sonaron los recordatorios del límite (5 de fábrica), **cuando** toca otro, **entonces** va a la bandeja sin sonar.
2. **Dado** que un recordatorio cae en horas de silencio (22:00 a 06:00 de fábrica), **cuando** se programa el día, **entonces** va a la bandeja y no gasta límite.
3. CUANDO se vuelve a programar el día, EL SISTEMA DEBE reemplazar lo programado sin duplicar notificaciones ni avisos.
4. El límite y el silencio DEBEN salir de `config_avisos` si la persona los cambió.
5. **Dado** que negué el permiso, **cuando** se programa algo, **entonces** todo va a la bandeja.
6. **Dado** que abro la app, **cuando** ya entré, **entonces** veo "Hola, <nombre>", la línea de hoy vacía y un botón que programa un recordatorio de prueba.

## Fuera de alcance

- Recordatorios de bloques reales y cuántos sonaron ya (E14), pantalla de la bandeja y ajustes de avisos (E35).
