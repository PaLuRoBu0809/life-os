# Spec 001 — CI y protección de `main`

- **Historias:** ninguna (tarea técnica R0.1)
- **ADRs:** 0023
- **Release:** R0 · **Estado:** en construcción (falta `SONAR_TOKEN`)

## Objetivo

Que nada llegue a `main` sin PR y sin los checks de calidad en verde, incluso antes de que exista `app/`.

## Criterios de aceptación

1. Dado que no existe `app/`, Cuando corre la CI en un PR, Entonces todos los jobs terminan en verde.
2. CUANDO un PR no tiene en verde `higiene`, `app`, `datos`, `funciones` y `sonar`, GitHub DEBE impedir que se fusione.
3. `main` DEBE exigir PR (0 aprobaciones) e historial lineal, y rechazar `push --force` y el borrado.
4. `SONAR_TOKEN` DEBE existir en los secretos del repositorio.

## Qué pasa cuando algo falla

- Sin `SONAR_TOKEN`: el job `sonar` pasa con una advertencia y **no analiza nada**.
- `enforce_admins` está apagado: Pablo, como administrador, puede saltarse los checks en una emergencia.

## Fuera de alcance

- Ver el quality gate: es de la E2.
