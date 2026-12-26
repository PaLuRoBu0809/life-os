# Plan 009 — Bienestar

- Sin migración: los datos van en `check_in.datos` (`{ animo, palabra?, energia?, enfoque?, horasDeSueno?, queFunciono?, queNo?, leccion? }`).
- Dominio `tipos/bienestar/domain`: `calculos.ts` (promedio, correlación de Pearson con mínimo de 8 pares, sueño corto seguido) y `tipo.ts`.
- `progreso/domain/mindset.ts`: rendimiento del día (reusa `diasDelHabito`), resumen de 28 días y frase de la relación.
- Presentación: `FormularioBienestar` en el check-in (P-26) y `PantallaMindset` (`/progreso/mindset`, desde Más).
