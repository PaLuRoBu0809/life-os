# Plan 003 — Tokens y componentes simples

## Archivos

| Archivo | Qué hace |
|---|---|
| `app/src/shared/ui/tokens.ts`, `app/tailwind.config.js` | Fuente única y clases |
| `app/babel.config.js`, `app/metro.config.js`, `app/global.css` | NativeWind |
| `app/src/shared/areas/areas.ts` | Áreas y sus nombres |
| `app/src/shared/ui/*.tsx` | Los 11 componentes, más `Texto`, `Boton`, `BotonIcono` y `ChipFiltro` |
| `app/src/shared/ui/muestra.tsx`, `app/app/muestra.tsx` | Catálogo de desarrollo |

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1 | Los estilos aparecen en `npx expo export --platform android` | manual |
| 2 | Búsqueda de hexadecimales en `app/app` y `app/src` | manual |
| 3 | `tokens.test.ts` | unitaria |
| 4, 5, 6 | `componentes.test.tsx`, `texto.test.ts`, `proporcion.test.ts` | unitaria |
| 7 | `humo.test.tsx`; comparar con los mockups en un Android | unitaria y manual |

## Riesgos y decisiones provisionales

- **NativeWind 4.2.7 declara soporte hasta el SDK 57.** Con el 58 compila y los estilos llegan al paquete, pero falta verlo en un teléfono. La versión 5 todavía es candidata.
- Los mockups usan títulos de 28, peso 800 y radios de 18 a 20. Se siguió `docs/diseno.md` (24, 700 y 14), que es el que manda.
- Se fija `css-select` 7 con `overrides`: la versión que trae `react-native-svg` tiene una vulnerabilidad alta. Quitarlo cuando la librería la actualice.
- El color se pasa por `style` cuando depende del área, porque el usuario podrá cambiarlo (HU-AJU-16).
