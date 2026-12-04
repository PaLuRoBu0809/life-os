# Plan 001 — Fundaciones

## Archivos

| Archivo | Qué hace |
|---|---|
| `web/` | `npm create vite@latest web -- --template react-ts`; TS estricto (`strict`, `noUncheckedIndexedAccess`) |
| `web/vite.config.ts` | `vite-plugin-pwa` con `strategies: 'injectManifest'`, `srcDir: 'src'`, `filename: 'sw.ts'` |
| `web/src/sw.ts` | Precaché de Workbox; manejadores `push` y `notificationclick` vacíos (se llenan en R1) |
| `web/public/` | Íconos 192, 512 y maskable; `apple-touch-icon` |
| `web/src/shared/supabase/cliente.ts` | `createClient` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` |
| `web/src/features/cuenta/` | Portada, `useSesion`, cerrar sesión, `GuiaInstalacionIos` |
| `web/src/app/` | Router, `QueryClientProvider`, layout con navegación inferior (vacía salvo Hoy) |
| `supabase/migrations/<ts>_perfil.sql` | Tabla `perfil` + RLS + trigger que la crea al registrarse |
| `web/src/test/rls.ts` | Ayudante para pruebas de RLS con dos usuarios contra `supabase start` |
| `.github/workflows/ci.yml` | Jobs `higiene` y `web` |
| `vercel.json` (en `web/`) | Reescritura SPA a `index.html` |

## Datos

`perfil(user_id pk, nombre_visible, zona_horaria, limite_notificaciones, silencio_desde, silencio_hasta, kpis_elegidos)`; RLS `propietario`; publicación Realtime de `perfil`.

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1, 4 | `cuenta/presentation/Portada.test.tsx` | unitaria |
| 2 | `perfil.integracion.test.ts › crea el perfil al registrarse` | integración (Supabase local) |
| 3 | `perfil.rls.test.ts › B no ve ni modifica a A` | integración |
| 5, 6 | Instalación en Android y Chrome de escritorio; guía en Safari | manual (anotar en el PR) |
| 7 | Dos pestañas con Realtime | manual + prueba de suscripción |
| 8 | CI en el PR | automática |

## Riesgos

- Google OAuth requiere configurar el consentimiento en Google Cloud y las URL de retorno de Vercel (producción y vistas previas).
- Safari iOS no muestra el aviso de instalación: por eso la guía.
