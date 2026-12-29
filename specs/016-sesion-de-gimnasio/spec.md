# Spec 016 — Sesión de gimnasio

- **Historias:** HU-GYM-10 a 18, HU-HOY-10.3 y la sesión de HU-HOY-12 (`docs/requisitos/`)
- **Decisiones:** Gimnasio (17 dic) · **ADRs:** 0010, 0017, 0019, 0020
- **Release:** R1 · **Estado:** en construcción (falta probarla en un Android)

## Objetivo

Registrar un entreno completo sin red, con cada serie en pocos toques, y decidir cómo seguir cuando se falta a uno.

## Criterios de aceptación

Los de las historias, más estos:

1. **Dado** un entreno sin ninguna serie, **cuando** toco Terminar, **entonces** puedo salir y el bloque vuelve a quedar planeado.
2. **Dado** un entreno terminado, **cuando** toco Corregir, **entonces** vuelvo a la sesión; al terminarla otra vez se recalcula todo y un récord que ya no lo es sale de la bandeja.
3. **Dado** un bloque de gimnasio que hice sin anotar, **cuando** toco "Marcar como hecho sin series", **entonces** el bloque y el día del ciclo quedan hechos.
4. **Dado** que quito de hoy el entreno del ciclo, **cuando** cierro la hoja sin confirmar, **entonces** no se quita nada.

## Decisiones provisionales

- **Diferencia con el objetivo:** en repeticiones. Con otro peso se pasan a las que equivaldrían con el del objetivo. El RIR no entra. El resultado del ejercicio es el de su mejor serie, para que cansarse en las últimas no cuente como fallar.
- **"vs última"** compara cada ejercicio con su última vez y deja fuera los que no tienen con qué compararse. A media sesión no parece que falte volumen.
- **Propuesta:** superar el objetivo en todas las series sube el peso y quita una repetición; superarlo solo en alguna suma una repetición; quedarse a 3 repeticiones o más baja el peso.
- **Peso corporal** se registra con peso 0. No da 1RM ni volumen.
- **La primera vez no es récord:** no hay marca que superar.
- **Olvidar cerrar la sesión:** termina media hora después de la última serie. Un descanso de más de una hora no se guarda.
- **Notificación del descanso:** muestra desde qué hora se descansa, no un cronómetro que avanza, porque `expo-notifications` no lo permite. No gasta el límite de 5 ni respeta el silencio: es algo que la persona está haciendo. El botón "+30 s" del mockup queda fuera.
- **Faltas:** con varias sin decidir se ofrece retomar o saltar, no recuperar. "3 días o más" se cuenta en entrenos no hechos. No existe dónde marcar una molestia, así que HU-GYM-17.4 solo mira la energía.
- **Recuperar en un descanso** usa el próximo de los 7 días siguientes; los entrenos de antes se corren un día.
- **El bloque conserva su hora planeada** aunque la sesión empiece antes o después.

## Fuera de alcance

- % de constancia del ciclo (HU-GYM-18.2, E19) y de 28 días (HU-GYM-18.1, E18). Los estados que necesitan ya se guardan.
- Texto del historial (HU-GYM-18.4, E35), meta en el récord (E19) y bandeja (E35).
- Vibrar en el reloj: depende de que el reloj copie los avisos del teléfono.
