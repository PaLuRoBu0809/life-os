# Plan 004 — Componentes compuestos

## Archivos

| Archivo | Qué hace |
|---|---|
| `app/src/shared/bloques/bloque.ts` | Estados de un bloque y lo que la línea necesita para dibujarlo |
| `app/src/shared/fechas/fecha-corta.ts` | "lun 14 dic" |
| `app/src/shared/ui/linea-tiempo-medidas.ts` | Posición, horas y reparto de bloques cruzados (funciones puras) |
| `app/src/shared/ui/grafica-datos.ts` | Números, fechas con rótulo, ancho de barra y resumen hablado (funciones puras) |
| `app/src/shared/ui/{linea-de-tiempo,bloque,hueco-libre,marca-ahora}.tsx` | El día |
| `app/src/shared/ui/{hoja-inferior,dialogo,tarjeta-deshacer,grafica}.tsx` | Hojas, confirmaciones y gráficas |
| `app/src/shared/ui/muestra-compuestos.tsx` | Día ficticio en `/muestra` |

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1, 3, 4 | `linea-tiempo-medidas.test.ts`, `compuestos.test.tsx` | unitaria |
| 2, 6, 7, 8 | `compuestos.test.tsx` | unitaria |
| 5 | `grafica-datos.test.ts`, `fecha-corta.test.ts`; el dibujo, en `/muestra` | unitaria y manual |

## Riesgos y decisiones provisionales

- **`victory-native` queda en 42.0.1.** Desde la 43 pide `react-native-skia`, un paquete distinto del `@shopify/react-native-skia` que recomienda el SDK 58, y quedarían dos copias nativas de Skia. Subirla cuando Expo cambie de paquete.
- Jest no puede dibujar con Skia: `preparar.js` lo simula y se prueban los datos y el resumen, no el dibujo.
- Una hora mide 48 dp (42 en el mockup) para que un bloque de una hora llegue al objetivo táctil de 44.
- El dibujo solo se ha visto en Chrome, con una copia temporal de la app.
