# Plan 019 — Metas y progreso de gimnasio

| Archivo | Qué hace |
|---|---|
| `supabase/migrations/20261229150000_crear_meta_gym.sql` | `meta_gym` con RLS y `config_gym.recordar_medidas` |
| `contracts/vectores-metas.json`, `vectores-volumen.json` | Camino, ritmo y estado de una meta; series efectivas por músculo |
| `app/src/shared/metas/estado.ts` | A tiempo, en riesgo o atrasada (90 / 70), para las metas de todas las secciones |
| `app/src/features/gimnasio/domain/{metas,fuerza,ciclos,volumen,cuerpo}.ts` | Los cálculos |
| `app/src/features/gimnasio/application/filas-progreso.ts` | `Progreso`: todo lo que usan las pantallas y los avisos, leído una vez |
| `app/src/features/gimnasio/application/{metas,avisos-progreso}.ts` | Guardar metas y dejar avisos en la bandeja |
| `app/src/features/gimnasio/presentation/` | Pestañas Metas y Progreso, y las pantallas de meta, ejercicio, volumen, constancia y físico |

**No se guarda ningún resultado.** 1RM actual, avance y estado cambian con el día aunque no se toque nada; se calculan al leer. Pantallas y avisos usan el mismo `armarProgreso`, así que no pueden contradecirse.

**De una meta se guarda el inicio, el valor inicial y solo los niveles escritos a mano.** Los demás salen de la línea recta.

**Los avisos se revisan al terminar un entreno, al guardar medidas y una vez al día con la app abierta.** Cada uno tiene un id calculado con lo que avisa: repetir la revisión o tener dos teléfonos no lo duplica. "En riesgo" se avisa como mucho una vez al mes.

**La pestaña va en la dirección** (`/gimnasio?pestana=metas`): así un aviso puede abrirla.

**Hoy no conoce el gimnasio.** Recibe de la ruta un texto por bloque (`detalleDe`) y las tarjetas.
