# ADR 0024 — Distribución: EAS y Google Play por pistas

- **Estado:** aceptada (2026-12-26)
- **Fecha:** 2026-12-26
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Las cuentas personales de desarrollador de Google Play creadas después del 13 de noviembre de 2023 deben correr una **prueba cerrada con al menos 12 testers inscritos 14 días seguidos** antes de pedir acceso a producción. Las cuentas de organización no tienen ese requisito.

## Decisión

- **Perfiles de EAS Build** (`app/eas.json`): `development` (cliente de desarrollo), `preview` (APK interno) y `production` (AAB firmado por EAS).
- **Canales de EAS Update**: `preview` (cada PR fusionado a `dev/*` o etiquetado) y `production`.
- **Pistas de Play**: interna (Isaac y Pablo) → cerrada (12+ testers, 14 días) → producción. `eas submit` sube a la pista interna desde el workflow `release`.
- Se empieza a reunir a los 12 testers durante R2, para que los 14 días corran antes del Gate de 66 días.
- `runtimeVersion` con la política `fingerprint` para que EAS Update no mande JavaScript a un binario incompatible.

## Consecuencias

- Publicar en producción depende de la prueba cerrada (si la cuenta es personal).
- Hay que tener política de privacidad y borrado de cuenta publicados (HU-AJU-22) antes de la pista cerrada.

## Cuándo revisarla

Si el equipo registra Life OS como organización (con D-U-N-S), lo que quita la prueba cerrada obligatoria.
