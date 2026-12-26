# ADR 0016 — UI móvil: tokens propios, NativeWind y componentes base

- **Estado:** aceptada (2026-12-26)
- **Fecha:** 2026-12-26
- **Autores:** Isaac Cano, Pablo Rodríguez
- **Reemplaza:** ADR 0009 (Tailwind + shadcn/ui + Recharts)

## Contexto

Los mockups definitivos (canvas "Life OS: mockups pantallas", páginas por sección) usan un lenguaje visual estable: un color por área, tarjetas, chips, hojas inferiores, barra inferior y una línea de tiempo con bloques. shadcn/ui y Recharts son de web y no corren en React Native.

## Opciones

1. **StyleSheet de React Native con tokens en TypeScript.** Cero dependencias; más verboso.
2. **NativeWind (clases de Tailwind en React Native)** con los mismos tokens. El equipo ya conoce Tailwind; los mockups están escritos con utilidades parecidas.
3. **Una librería de componentes completa** (Tamagui, React Native Paper). Rápido al inicio, pero pelea con el estilo de los mockups.

## Decisión

**Opción 2** con una capa propia de componentes:

- **Tokens** en `app/src/shared/ui/tokens.ts` y en `tailwind.config.js` (una sola fuente; el segundo importa el primero): colores por área, neutros, estados (`a_tiempo`, `en_riesgo`, `atrasada`), espacios, radios y tipografía. Detalle en `docs/diseno.md`.
- **Componentes base** en `app/src/shared/ui/`: `Bloque`, `Tarjeta`, `Chip`, `HojaInferior`, `BarraProgreso`, `Boton`, `Campo`, `Encabezado`, `BarraInferior`, `Vacio`, `Aviso`. Ninguna pantalla define colores sueltos (regla de calidad, aviso).
- **Gráficas**: `victory-native` (sobre Skia) para líneas y barras con ejes, unidades y fechas completas, como se corrigió en Proyectos.
- **Íconos**: `lucide-react-native`; el ícono de Proyectos es el tablero kanban (no el de código).
- **Tema oscuro**: tokens preparados, pero el MVP sale en claro.

## Consecuencias

- Las pantallas se arman con piezas iguales a las del canvas; un cambio de token cambia toda la app.
- NativeWind es una dependencia más que hay que mantener al día con el SDK de Expo.
- La regla "sin colores sueltos" se agrega a `scripts/calidad/reglas.mjs` como aviso.

## Cuándo revisarla

Si NativeWind se queda atrás de una versión del SDK de Expo por más de un mes.
