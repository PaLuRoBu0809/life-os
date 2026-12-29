# Plan de construcción (tareas)

Tercera capa del SDD: **qué falta construir y en qué orden**. Rehecho el 2026-12-26 para la app móvil (ADR 0015) con el calendario como centro (ADR 0019) y partido en **etapas de una sesión**. El detalle de cada etapa (qué leer, qué construir, criterio de salida y nota de traspaso) está en [`sesiones.md`](sesiones.md). Ese archivo no se importa: se carga con `/lifeos-dev:etapa N`.

Alcance del MVP: **las 177 historias**, incluidas las "Debería" (decisión de Pablo del 2026-12-26). Una etapa se marca `[x]` cuando su PR se fusiona con CI y quality gate en verde.

**Etapa actual: cierre de R1** (probarla en un Android). R0 y de la E11 a la E19 están construidas en PR encadenados; se marcan al fusionarse y probarse en un Android.

## Antes de R0

- [x] Confirmar las 26 decisiones de producto y aceptar los ADR 0015–0025 (2026-12-26).
- [x] Integrar la documentación v2 en `life-os` y archivar la R1 de la PWA (ADR 0026).
- [ ] Corregir la navegación del canvas (botón Hoy de las otras secciones; botón de perfil en Hoy; quitar la pestaña Metas). Decidida el 2026-12-26; mientras tanto manda `diseno.md` § Navegación.

## R0 · Fundaciones móviles

- [ ] E1 CI en verde con `app/` vacía, SonarQube y `main` protegida [R0.1]
- [ ] E2 App Expo base [R0.2]
- [ ] E3 Tokens y componentes simples [R0.3a]
- [ ] E4 Componentes compuestos [R0.3b]
- [ ] E5 Supabase: esquema núcleo con RLS [R0.4]
- [ ] E6 Autenticación [R0.5]
- [ ] E7 Prueba de concepto local-first (P-09) [R0.6a]
- [ ] E8 Capa de datos y acciones [R0.6b]
- [ ] E9 EAS y cliente de desarrollo [R0.7]
- [ ] E10 Recordatorios locales · **Cierre R0** [R0.8]

## R1 · Hoy + Gimnasio

- [ ] E11 Primer uso mínimo · HU-AJU-01..03, 05, 06
- [ ] E12 Hoy en vivo: línea de tiempo · HU-HOY-07..09, 11
- [ ] E13 Mover bloques y registro rápido · HU-HOY-10, 12
- [ ] E14 Organiza tu día · HU-HOY-01..06
- [ ] E15 Gimnasio: configuración · HU-GYM-01..09, HU-AJU-07
- [ ] E16 Sesión de gimnasio · HU-GYM-10..18
- [ ] E17 Cierre del día · HU-HOY-13..15
- [ ] E18 Constancia de 28 días
- [ ] E19 Metas y progreso de gimnasio · HU-GYM-19..27 · **Cierre R1**

## R2 · Proyectos + Lectura

- [ ] E20 Proyectos y OKR · HU-PRO-01..07
- [ ] E21 Hitos, tareas y Kanban · HU-PRO-08..11
- [ ] E22 Bloques de proyecto y bloqueos · HU-PRO-12..16, 22
- [ ] E23 Revisión semanal y trimestre · HU-PRO-17..21
- [ ] E24 Libros y sesiones de lectura · HU-LEC-01..10
- [ ] E25 Notas de lectura (adelanta `nota`) · HU-LEC-11..13
- [ ] E26 Ficha, Ideas para hoy y configuración · HU-LEC-15..22, HU-AJU-08, 10
- [ ] **Gate de 14 días**: uso diario 12 de 14 días. Resultado: —

## R3 · Aprendizaje

- [ ] E27 Habilidades, ruta y niveles · HU-APR-01..08, HU-AJU-09
- [ ] E28 Bloques de estudio · HU-APR-09..13
- [ ] E29 Tarjetas FSRS · HU-APR-14..18, HU-LEC-14
- [ ] E30 Progreso de aprendizaje · HU-APR-19..24

## R4 · IA, Notas, Historial y Avisos

- [ ] E31 Edge Function `ia`
- [ ] E32 Captura de notas · HU-NOT-01..06, 08, 09
- [ ] E33 Buscar y enlazar notas · HU-NOT-07, 10..13
- [ ] E34 Convertir notas y borrado seguro · HU-NOT-14..20
- [ ] E35 Historial y bandeja · HU-HOY-16..20

## R5 · Google Calendar, Metas, Ajustes y Claude

- [ ] E36 Google Calendar: lectura · HU-HOY-21, 22, 24, HU-AJU-04
- [ ] E37 Google Calendar: escritura y webhook · HU-HOY-23, HU-GYM-09
- [ ] E38 Panel de metas · HU-MET-01..06
- [ ] E39 Reportes · HU-MET-07..16
- [ ] E40 Ajustes, datos, Claude y release · HU-AJU-11..22 · **Cierre MVP**
- [ ] **Gate de 66 días**: con datos reales, decidir si se comercializa o sigue personal (ADR).

## Después del MVP

- [ ] MCP propio con escritura (fase 2 del ADR 0021).
- [ ] Universidad, Finanzas, Alimentación, iOS.

## Bitácora

| Fecha | Quién | Qué se hizo | Qué sigue |
|---|---|---|---|
| 2026-12-04 | Isaac + Claude | Kit SDD inicial: CLAUDE.md, docs, ADR 0001–0014, hooks, plugin | Aprobar ADRs y empezar R0.1 |
| 2026-12-09 | Pablo + Claude | R0 de la PWA en `web/` (Supabase `perfil`, auth, RLS con dos usuarios) | — |
| 2026-12-14..16 | Pablo + Claude | R1 de la PWA en `web/` (specs 002–015, 10 migraciones); archivada el 26 dic, sus tablas se borran en la E5 (ADR 0026) | — |
| 2026-12-26 | Isaac + Claude | Documentación v2: 177 historias, ADR 0015–0025, arquitectura, datos, diseño, MCP, calidad; hooks y CI nuevos | Confirmar decisiones; R0 |
| 2026-12-26 | Pablo + Claude | Etapa 0: v2 integrada en `life-os` (ADR 0026), 26 decisiones y 11 ADR aceptados (N6 y M9 cambiadas), solo Pablo sin revisión obligatoria, MVP con las 177 historias, plan por sesiones (`sesiones.md`) y `/lifeos-dev:etapa` | E1 |
| 2026-12-26 | Pablo + Claude | P-12 cerrada (Android), mockups en copia local fuera de git, navegación decidida (cinco pestañas y menú de perfil), quality gate pasa a la salida de la E2 | E1 |
| 2026-12-27 | Pablo + Claude | E1, E2 y E3 construidas en ramas encadenadas (PR #14, #15 y el de la E3). Falta: `SONAR_TOKEN`, fusionar y ver la muestra en un Android | E4 |
| 2026-12-28 | Pablo + Claude | E4 construida (rama encadenada a la E3): línea de tiempo, hoja, diálogo, deshacer y gráfica | E5 |
| 2026-12-28 | Pablo + Claude | E5 construida: limpieza de la PWA, seis tablas del núcleo con RLS y pruebas con dos usuarios | E6 |
| 2026-12-28 | Pablo + Claude | E6 construida: entrar con Google (sin probar) o con código por correo, usar sin cuenta y cerrar sesión | E7 |
| 2026-12-28 | Pablo + Claude | E7 terminada: PowerSync pasa la prueba sin red y cierra P-09 | E8 |
| 2026-12-28 | Pablo + Claude | E8 construida: datos en el teléfono con PowerSync, acciones, conflictos con aviso y paso de sin cuenta a cuenta | E9 |
| 2026-12-28 | Pablo + Claude | E9 configurada: perfiles de EAS, `fingerprint` y vista previa por PR. Falta la cuenta de Expo y el primer build | E10 |
| 2026-12-28 | Pablo + Claude | E10 construida: recordatorios con límite y silencio, línea vacía de hoy y recordatorio de prueba. R0 queda construida; falta fusionar los PR, las cuentas y probar en un Android | Fusionar y probar R0; luego E11 |
| 2026-12-29 | Pablo + Claude | R1 empieza de corrido. E11 construida: bienvenida, áreas, horario, permiso de avisos y tarjeta de pasos pendientes | E12 |
| 2026-12-29 | Pablo + Claude | E12 construida: cinco pestañas, línea de tiempo con bloques reales, huecos, cruces y cierre simple | E13 |
| 2026-12-29 | Pablo + Claude | E13 construida: mover y estirar bloques, pasar a otro día, deshacer y registro rápido | E14 |
| 2026-12-29 | Pablo + Claude | E14 construida: Organiza tu día completo y versión corta, foco y recordatorios reales | E15 |
| 2026-12-29 | Pablo + Claude | E15 construida: asistente, rutinas, ejercicios, ciclo y entreno propuesto en Organiza tu día | E16 |
| 2026-12-29 | Pablo + Claude | E16 construida: sesión con series y RIR, descanso, objetivos, récords, resumen y faltas | E17 |
| 2026-12-29 | Pablo + Claude | E17 construida: cierre del día, resumen de noche, Descansa, sin cerrar a medianoche y `resumen_dia` | E18 |
| 2026-12-29 | Pablo + Claude | E18 construida: constancia de 28 días por bloques, visible en Hoy | E19 |
| 2026-12-29 | Pablo + Claude | E19 construida: metas con camino, progreso, volumen, constancia del ciclo, físico y avisos a la bandeja. R1 queda construida | Probar R1 en un Android y fusionar; luego E20 |
