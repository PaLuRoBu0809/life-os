---
name: feature-movil
description: Receta para crear pantallas y features de la app móvil de Life OS (Expo + Expo Router, capas domain/application/infrastructure/presentation, local-first con SQLite y capa de acciones, tokens y componentes base, ProveedorDeBloques para Hoy, notificaciones locales). Úsala al trabajar en app/.
---

# Agregar una funcionalidad a la app móvil

Fuentes de verdad: `docs/arquitectura.md`, `docs/datos.md`, `docs/diseno.md`, la historia en `docs/requisitos/` y su mockup en `docs/diseno/mockups/` (copia local; respaldo: el canvas). Si esta receta contradice a `docs/`, gana `docs/`.

## Antes de escribir código

1. La historia (`HU-<SECCIÓN>-NN`) no tiene decisiones **Por confirmar** en `docs/decisiones.md`. Si las tiene, dilo y espera.
2. Miraste el `.png` del mockup (`Página › Archivo`) y sacaste textos y medidas de su `.html`. No copies el HTML ni sus colores: usa los tokens.
3. Si hay fórmula, el vector existe en `contracts/` (o lo escribes primero).

## Orden de trabajo (una rebanada vertical)

1. **Esquema**: migración nueva en `supabase/migrations/` (RLS + políticas por `auth.uid()` + `COMMENT ON` en tabla y columnas) **y** el mismo cambio en el esquema local `app/src/shared/datos/esquema.ts`. Prueba de RLS con dos usuarios.
2. **Dominio** (`app/src/features/<f>/domain/`): tipos, enums y funciones puras. Sin `react`, `react-native`, `expo-*`, `@supabase/*` ni `fetch`. Prueba con el vector de `contracts/`.
3. **Acciones** (`application/acciones.ts`): cada escritura valida con Zod (`app/src/shared/esquemas/`), llama al dominio y escribe en SQLite con `id` UUID, `user_id`, `actualizado_en`. Devuelve un resultado para `TarjetaDeshacer` si la acción es reversible.
4. **Consultas** (`application/consultas.ts`): lecturas reactivas de SQLite. La pantalla nunca espera a la red.
5. **Pantalla** (`presentation/`): solo componentes de `app/src/shared/ui/` y tokens; ningún color suelto; `accessibilityLabel` en botones de solo ícono; textos sin culpa. La ruta en `app/app/` solo compone la pantalla.
6. **Hoy**: si la sección crea bloques, implementa `ProveedorDeBloques` (`sugerir`, `rutaDeHerramienta`, `resultado`, `alCerrar`) y regístralo en `app/src/shared/bloques/registro.ts`. `alCerrar` escribe los números en `resumen_dia` (ADR 0020).
7. **Avisos**: si programa recordatorios, pasa por `avisos/domain/programar.ts` (límite y silencio); nunca llames a `expo-notifications` desde una pantalla.
8. **Pruebas**: una por criterio Dado/Cuando/Entonces (Jest + Testing Library); las de dominio con vectores.
9. **Docs**: marca la tarea en `docs/tareas.md`; actualiza `docs/datos.md` si cambió el esquema.

## Reglas que no se negocian

- La app sugiere; la persona decide. Ninguna función mueve un bloque ni aplica una sugerencia sola.
- Sin datos fijos: metas de horas y objetivo de páginas son obligatorios y **sin** valor por defecto.
- Paquetes nuevos con `npx expo install`, no `npm install` (el hook lo bloquea).
- APIs de Expo: consulta el MCP de Expo o la documentación; no las escribas de memoria.

## Verificar

```bash
cd app && npm run lint && npm run typecheck && npm test
npx expo start   # en el Android con el cliente de desarrollo; compara con el mockup
```
