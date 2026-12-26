# Tareas 002 — Núcleo de datos y contrato de tipos

Una tarea = un PR pequeño o un commit atómico. Se marca al fusionar con CI en verde. T1–T4 hechas en `dev/nucleo-datos` (verdes en local: `db reset`, 76 pruebas de integración, lint, typecheck, unitarias y build); T5 al fusionar.

- [x] T1: Migración `crear_nucleo` con `area`, `habito`, `check_in`, `metrica_personalizada` + RLS + pruebas de RLS por tabla (cubre 1, 2, 3, 4, 10).
- [x] T2: `objetivo` con horizonte, periodo, padre y trigger; pruebas (cubre 5, 6, 7).
- [x] T3: `nota` con búsqueda en español y triggers de limpieza de enlaces; pruebas (cubre 8, 9).
- [x] T4: Tipos generados; contrato `TipoDeSeguimiento`, registro y esquema mínimo de Personalizado con pruebas (cubre 11, 12).
- [ ] T5: Verificación: `supabase db reset` limpio, job `datos` en verde, `docs/datos.md` coincide con la migración, `docs/tareas.md` (R1.1, R1.2) marcado.
