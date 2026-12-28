# ADR 0015 — App móvil nativa con Expo (React Native), Android primero

- **Estado:** aceptada (2026-12-26)
- **Fecha:** 2026-12-26
- **Autores:** Isaac Cano, Pablo Rodríguez
- **Reemplaza:** ADR 0001 (PWA), ADR 0002 (React + Vite) y ADR 0008 (Vercel)

## Contexto

El rediseño de diciembre de 2026 (mockups definitivos en el canvas y 177 historias en `docs/requisitos/`) puso **el calendario como centro** de la app. Varias historias necesitan cosas que una PWA hace mal o no hace:

- **Recordatorios locales confiables** con límite diario y horas de silencio (HU-HOY-18, 20), sin depender de un servidor ni del soporte de Web Push en cada navegador.
- **Uso sin conexión real** (HU-AJU-19): registrar una serie en un sótano sin señal y que se suba después.
- **Gestos nativos** en la línea de tiempo: mantener presionado, arrastrar y cambiar la duración de un bloque (HU-HOY-10).
- **Publicación en Google Play** para usarla como app de verdad.

El repositorio ya tenía la R0 en `web/` (React + Vite, PWA). El equipo conoce React y TypeScript.

## Opciones

1. **Seguir con la PWA** (`web/`). A favor: ya hay código y CI. En contra: notificaciones, modo sin conexión y gestos limitados; no hay tienda.
2. **Expo (React Native) con TypeScript.** A favor: el mismo React y TypeScript, Expo Router (rutas por archivos), EAS Build/Update/Submit para compilar y publicar sin Android Studio, módulos oficiales (`expo-notifications`, `expo-sqlite`, `expo-auth-session`). En contra: hay que rehacer la capa de UI y aprender el ciclo de builds nativos.
3. **Kotlin nativo o Flutter.** A favor: rendimiento y control total. En contra: otro lenguaje; se pierde todo lo hecho en TypeScript.

## Decisión

**Opción 2.** App en `app/` con Expo y TypeScript estricto, **Android primero** (iOS después, con el mismo código).

| Necesidad | Librería |
|---|---|
| Rutas y navegación | Expo Router (pestañas + pilas + hojas inferiores) |
| Datos locales | SQLite con PowerSync (`@powersync/react-native` y `@op-engineering/op-sqlite`, ADR 0017) |
| Datos del servidor | `@supabase/supabase-js` (Auth y llamadas a Edge Functions) |
| Estado de UI | Zustand (lo mínimo; el estado de datos vive en SQLite) |
| Formularios | React Hook Form + Zod (esquemas compartidos con las Edge Functions) |
| Gestos y animaciones | `react-native-gesture-handler` + `react-native-reanimated` |
| Listas largas | `@shopify/flash-list` |
| Notificaciones | `expo-notifications` (ADR 0018) |
| Repaso espaciado | `ts-fsrs` (se conserva) |
| Pruebas | Jest (`jest-expo`) + React Native Testing Library; Maestro para flujos de punta a punta |
| Lint y formato | ESLint (`eslint-config-expo`) + Prettier; TypeScript `strict` |
| Builds y publicación | EAS Build, EAS Update y EAS Submit (ADR 0024) |

**Versiones:** las que genere `npx create-expo-app@latest` el día de la tarea R0.2 de `docs/tareas.md`; se anotan en la tabla de abajo en ese PR. No se fijan de memoria.

| Paquete | Versión fijada en R0.2 |
|---|---|
| expo (SDK) | 58.1.5 |
| react-native | 0.88.2 |
| expo-router | 58.1.2 |
| typescript | 6.0.3 |
| @shopify/react-native-skia | 2.14.0 (E4) |
| victory-native | 42.0.1 (E4; la 43 pide otro paquete de Skia) |

`web/` **no se borra**: queda congelada como referencia de la R0 anterior (auth, RLS y pruebas de integración se reutilizan). No se le agregan funciones nuevas.

## Consecuencias

- Se gana: notificaciones locales, modo sin conexión, gestos nativos y tienda.
- Se pierde: la vista previa por PR en Vercel; se cambia por EAS Update en un canal de vista previa (ADR 0023).
- Riesgo: los builds nativos tardan; se mitiga con EAS Update para cambios que solo tocan JavaScript.
- Cambian: `CLAUDE.md`, `docs/arquitectura.md`, la CI (job `app`), las reglas de `scripts/calidad/` (dominio en `app/src/features/*/domain`) y la Definition of Done ("probado en un Android real").
- La lógica de dominio de `web/src/features/*/domain` (TypeScript puro) se puede mover a `app/` casi sin cambios.

## Cuándo revisarla

Si en el Gate de 14 días el problema principal es el rendimiento de la línea de tiempo en el teléfono de gama media del equipo, o si iOS pasa a ser prioridad y Expo lo bloquea.
