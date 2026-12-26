# Plan 013 — Habilidad

- Migración `crear_habilidades`: `habilidad`, `habilidad_relacion` (única, sin bucle y con trigger `validar_relacion_sin_ciclo`) y `sesion_habilidad` (proyección de `check_in.datos` por `sincronizar_sesion_habilidad`, que copia `en_roadmap`).
- Dominio `tipos/habilidad/domain`: `tipo.ts` (esquema, KPI, alerta), `habilidad.ts` (`validarConexion`, `nivelesDelGrafo`, `tiempoEnRoadmap`) y `retencion.ts` (`calcularRetencion`, `colorDeRetencion`).
- Presentación: `FormularioHabilidad`, `PantallaHabilidades` (roadmap de la semana, lista por niveles, conexiones) y `GrafoHabilidades` con `@xyflow/react` en un chunk diferido. La retención entra por prop: la calcula la feature de repaso (spec 014).
