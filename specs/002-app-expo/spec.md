# Spec 002 — App Expo base

- **Historias:** ninguna (tarea técnica R0.2)
- **ADRs:** 0015, 0023
- **Release:** R0 · **Estado:** en construcción (falta ver el quality gate)

## Objetivo

Tener `app/` creada, con las herramientas de calidad funcionando, para construir encima sin rehacer la base.

## Criterios de aceptación

1. CUANDO se abre la app, EL SISTEMA DEBE mostrar la ruta inicial con el nombre "Life OS".
2. `npm run lint`, `npm run typecheck` y `npm test` DEBEN pasar en `app/`, también si Windows abre la carpeta como `c:\`.
3. `npx expo-doctor` DEBE terminar sin problemas y el bundle de Android DEBE generarse sin secretos.
4. La app DEBE llamarse "Life OS" y usar el paquete `co.lifeos.app` (P-04).
5. CUANDO existe `SONAR_TOKEN`, el PR DEBE mostrar el quality gate de SonarQube.

## Fuera de alcance

- Tokens, tipografía y componentes (E3 y E4); portada y sesión (E6); ícono propio de la app.
