# Spec 009 — EAS y cliente de desarrollo

- **Historias:** ninguna (tarea técnica R0.7)
- **ADRs:** 0024
- **Release:** R0 · **Estado:** en construcción (falta la cuenta de Expo y el primer build)

## Objetivo

Instalar la app en el Android de Pablo y ver cada PR en el teléfono.

## Criterios de aceptación

1. DEBEN existir los perfiles `development` (cliente de desarrollo), `preview` (APK) y `production` (AAB), cada uno con su canal y sus variables.
2. Una actualización NO DEBE llegar a un binario con otro código nativo (`runtimeVersion` con `fingerprint`).
3. CUANDO un PR toca `app/`, EL SISTEMA DEBE publicar una vista previa y comentar el enlace.
4. MIENTRAS falte la cuenta o el proyecto sin conectar, la vista previa DEBE omitirse con un aviso, sin poner el PR en rojo.
5. La app DEBE abrir en el teléfono desde el cliente de desarrollo.

## Fuera de alcance

- Publicar en Google Play (E40).
