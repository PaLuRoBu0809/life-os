# Tareas 005 — Gimnasio: Fuerza con plan escrito

Una tarea = un PR pequeño o un commit atómico. Se marca al fusionar con CI en verde.

- [x] T1: Dominio: `calculos.ts`, `plan.ts`, `resumen.ts`, `descanso.ts` con los dos archivos de vectores (cubre 7, 9, 10, 11, 12).
- [x] T2: Migración `crear_fuerza` + RLS + función `guardar_sesion_fuerza` + pruebas de integración (cubre datos de 6, 12, 13).
- [x] T3: Tipo `FUERZA` en el registro (contrato de la spec 002).
- [x] T4: Rutinas y ejercicios: `EditorDeRutina` (cubre 1, 2).
- [x] T5: Sesión: `TarjetaEjercicio`, `FilaSerie`, `TemporizadorDescanso`, sesión persistida sin conexión (cubre 3, 4, 5, 6, 8, 16).
- [x] T6: Resumen y plan de la próxima: `ResumenSesion` (cubre 11, 12, 13, 14, 15).
- [ ] T7: Verificación: sesión real en el teléfono, criterios cubiertos por pruebas, `docs/` y `docs/tareas.md` (R1.6) actualizados.

Notas de implementación (`dev/r1`): `FilaSerie` vive dentro de `TarjetaEjercicio`; la sesión en curso se persiste con la clave `lifeos:sesion-fuerza` y se borra al cerrar sesión; el KPI del tipo en Hoy es "sesiones de la semana contra la meta" (1RM y volumen se ven en el resumen de la sesión). La alerta de 1RM que baja > 3 % y la de grupo muscular sin estímulo llegan con R2.4 (récords y series por músculo).
