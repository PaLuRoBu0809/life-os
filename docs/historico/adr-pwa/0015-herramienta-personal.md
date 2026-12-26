# ADR 0015 — Life OS como herramienta personal

- **Estado:** aceptada
- **Fecha:** 2026-12-14
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

El kit inicial pensó Life OS como un producto: dos usuarios primero, gate de 66 días para decidir si se comercializa y un alcance amplio (estudio universitario, finanzas, validación de clientes). Pablo sintió que el proceso pesaba más que el uso real, e Isaac escribió [`mi-vida.md`](../mi-vida.md): lo que necesitan es una herramienta **hecha a su medida**, que al abrirla muestre cómo van y que registre rápido. Lo que hizo fallar a Notion fue que era estático: no devolvía métricas ni tendencias.

## Opciones

1. **Seguir como producto** con gate de venta: obliga a generalizar (packs, tipos para cualquiera) antes de que la app sirva a sus dueños.
2. **Herramienta personal sobre lo ya construido** (PWA + Supabase + Vercel): mismo stack, prioridades según el uso real de Isaac y Pablo.
3. **Empezar de cero como app nativa**: más trabajo (compilar y firmar por plataforma) sin ganar nada que la PWA no dé.

## Decisión

Opción 2. Life OS es una herramienta personal:

- Se mantienen **dos usuarios con datos aislados por RLS** (Isaac y Pablo); no se busca más usuarios.
- **Sale la comercialización**: el gate de 66 días pasa a ser una **revisión de uso** (qué se usa y qué sobra), no una decisión de venta.
- **Prioridad de módulos:** Gimnasio, Proyectos, Habilidades, Lectura y mindset, con Notas transversal. **Universidad (Estudio) y Finanzas quedan aplazadas** hasta que alguno lo pida; la validación de clientes (Mom Test) queda como parte opcional de Proyecto.
- **Relaciones personales quedan fuera de alcance.**
- La constitución no cambia: constancia sin rachas, los números los calcula el código, la IA propone y la persona decide, RLS en todo y simple antes que completo.

## Consecuencias

- `docs/tareas.md` se reordena (R1a gimnasio, R1b lectura/mindset/notas, R1c proyectos/habilidades/metas) y gana una sección "Aplazado".
- Entran al alcance: Google Calendar (ADR 0016), metas por niveles (ADR 0017), notas (ADR 0018), Claude por MCP (ADR 0019) y grafo de habilidades (ADR 0020).
- `CLAUDE.md`, `producto.md` y `requisitos/README.md` se actualizan.
- Riesgo: sin la presión de "producto" puede crecer el alcance sin orden. Se controla con la misma regla: una rebanada vertical a la vez y el gate de 14 días tras R1a.

## Cuándo revisarla

Si en la revisión de uso de 66 días aparece interés real de terceros, o si Universidad o Finanzas vuelven a ser urgentes.
