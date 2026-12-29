# Spec 019 — Metas y progreso de gimnasio

- **Historias:** HU-GYM-19 a 27, y el paso 5 de HU-GYM-01 (`docs/requisitos/`)
- **Decisiones:** R1-1 · **ADRs:** 0010, 0016, 0017, 0018, 0020
- **Release:** R1 · **Estado:** en construcción (falta probarla en un Android)

## Objetivo

Saber si se está más fuerte, si se entrena lo suficiente y qué parte del peso cambia, con metas que pone la persona.

## Criterios de aceptación

Los de las historias. Quedan para otra etapa:

| Criterio | Qué hay hoy | Llega en |
|---|---|---|
| HU-GYM-22.1: la IA redacta el camino | Texto de plantilla; los números los calcula el código | E31 |
| HU-GYM-25.4: el entreno en el historial | El detalle queda guardado en el bloque | E35 |
| HU-GYM-26.1: aviso en el reloj | Solo si el reloj copia las notificaciones del teléfono | — |
| HU-GYM-26.3 y 26.4: abrir un aviso y elegir cuáles suenan | Cada aviso guarda su ruta y ninguno suena | E35 |

## Decisiones provisionales

**Cómo se mide**
- **1RM actual:** el mejor de las últimas 3 sesiones; un día flojo no lo baja.
- **Ritmo:** pide 3 sesiones en 2 semanas o más. Antes no se dice si la meta es alcanzable o ambiciosa.
- **Estancado:** 3 sesiones sin superar la mejor marca de los últimos 3 meses.
- **Ciclo completo:** todos sus entrenos hechos o recuperados, aunque se haya corrido. Uno empezado a la mitad no cuenta.
- **Volumen "bajo":** solo en ciclos terminados. A medio ciclo todos irían cortos.
- **Tendencia del cuerpo:** contra hace 3 meses o, si no hay tanto, contra la primera medida, con 2 meses como mínimo.

**Metas**
- **Una abierta por ejercicio**, una de constancia y una de físico. Crear otra igual cambia la que había.
- **Niveles:** a 1, 3 y 6 meses del inicio, en línea recta entre el inicio, lo que se escribió a mano y la meta.
- **Los primeros 14 días** dice "Recién empieza". Pasada la fecha, ofrece cambiarla o cerrar la meta, sin reproche.
- **Reanudar** cuenta desde hoy: el tiempo en pausa no la atrasa.
- **Una meta de físico al revés** (subir a un peso menor) avisa y no se puede guardar.
- **Sugeridas en el asistente:** 4 ciclos completos en el tiempo de 6, y +2 kg en volumen o −3 kg en definición a 6 meses. Se guardan al terminar, solo las que sigan marcadas.

**Diferencias con el mockup**
- **"Ciclos completos: 5 de 6" en vez de "ciclos seguidos".** Es una racha, y la constitución (P2) y el ADR 0010 no las permiten.
- **El recordatorio de medidas es una tarjeta en Hoy**, por la mañana, y no suena: HU-HOY-18 solo deja sonar tres tipos de aviso. Lo ve quien ya se ha medido una vez.

## Fuera de alcance

- Meta en el panel de todas las secciones y tabla `estado_meta` (E38).
