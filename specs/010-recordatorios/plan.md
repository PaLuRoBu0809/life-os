# Plan 010 — Recordatorios locales y cierre de R0

## Archivos

| Archivo | Qué hace |
|---|---|
| `app/src/features/avisos/domain/programar.ts` | Decide qué suena y qué va a la bandeja |
| `contracts/vectores-avisos.json` | Casos generados con un cálculo aparte, minuto a minuto |
| `app/src/features/avisos/application/acciones.ts` | Lee los ajustes, programa y escribe en `aviso` |
| `app/src/features/avisos/infrastructure/preparar-avisos.ts` | `expo-notifications`: canal, permiso y botón Abrir |
| `app/src/features/hoy/presentation/linea-de-hoy.tsx` | Línea vacía de hoy |

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1, 2 | `programar.test.ts` con los vectores | unidad |
| 2 a 5 | `acciones.test.ts` | unidad, con SQLite real |
| 6 | `humo.test.tsx` | pantalla |
| 1, 2 y 6 en el teléfono | Pendiente del primer build (E9) | manual |

## Riesgos y decisiones provisionales

- El aviso entra a la bandeja al programar el día, no a la hora en que habría sonado. Se revisa en la E14.
- `USE_EXACT_ALARM` en vez de pedir la alarma exacta en Ajustes (ADR 0018).
