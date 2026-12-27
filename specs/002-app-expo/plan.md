# Plan 002 — App Expo base

## Archivos

| Archivo | Qué hace |
|---|---|
| `app/app.json` | Nombre, paquete Android, solo Android y tema claro |
| `app/app/_layout.tsx`, `app/app/index.tsx` | Rutas; la inicial es provisional hasta la E6 |
| `app/src/shared/`, `app/src/features/` | Estructura de `docs/arquitectura.md` |
| `app/eslint.config.js`, `app/.prettierrc`, `app/tsconfig.json`, `app/jest.config.js` | Calidad |
| `.github/workflows/ci.yml` | Sonar analiza solo las carpetas que existen |

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1 | `src/shared/pruebas/humo.test.tsx` | unitaria |
| 2, 3 | Job `app` de la CI y las mismas órdenes en local | CI |
| 4 | `app/app.json` | manual |
| 5 | Check `sonar` del PR | CI |

## Riesgos y decisiones provisionales

- La plantilla de Expo usa `src/app/`; aquí las rutas van en `app/app/`, como pide `docs/arquitectura.md`. **No crear `app/src/app/`**: Expo Router dejaría de leer `app/app/`.
- El ícono y la pantalla de arranque son los de la plantilla de Expo.
- `npm audit` muestra 20 vulnerabilidades moderadas en dependencias de Expo y Jest, ninguna alta en producción. `npm audit fix --force` instalaría el SDK 52: no usarlo.
- `npx expo install <paquete> -- --dev` dejó las herramientas en `dependencies`; se movieron a mano. Revisar `package.json` después de cada instalación.
