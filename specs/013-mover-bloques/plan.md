# Plan 013 — Mover bloques y registro rápido

| Archivo | Qué hace |
|---|---|
| `app/src/shared/ui/linea-tiempo-medidas.ts` | `desplazarTramo` y `estirarTramo`, puras y usables en el hilo de la interfaz |
| `app/src/shared/ui/bloque-movible.tsx` | Gestos: mantener y arrastrar, tirar del borde |
| `app/src/features/hoy/domain/huecos.ts` | `huecoParecido`: la misma hora otro día, o el primer rato libre |
| `app/src/features/hoy/application/acciones.ts` | `pasarAOtroDia`, `quitarBloque`, `devolverBloque`, `registrarHecho` |
| `app/src/features/hoy/presentation/` | Panel de mover, hoja de otro día, hoja de registro |

El bloque se mueve en el hilo de la interfaz. React solo se entera cuando cambia el paso de 5 minutos, para actualizar las horas del panel.
