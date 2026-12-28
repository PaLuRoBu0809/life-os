# Plan 006 — Autenticación

## Archivos

| Archivo | Qué hace |
|---|---|
| `app/src/shared/supabase/{cliente,cripto}.ts` | Cliente con PKCE; es `null` si faltan las variables |
| `app/src/features/cuenta/domain/` | Cuenta, estados, saludo y mensajes de falla |
| `app/src/features/cuenta/application/` | Puertos, estado (Zustand) y acciones |
| `app/src/features/cuenta/infrastructure/` | Supabase Auth, navegador y almacén seguro |
| `app/src/features/cuenta/presentation/` | Portada, correo e inicio provisional |
| `app/app/{index,_layout}.tsx`, `app/app/cuenta/` | Rutas |
| `app/src/shared/ui/{campo,logo-google}.tsx` | Componentes nuevos |
| `supabase/templates/codigo.html`, `supabase/config.jsonc` | Correo con el código y retorno a `lifeos://` |

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1, 4, 5, 6 | `humo.test.tsx`, `acciones.test.ts` | componente y unidad |
| 2 | `servicio-supabase.integracion.test.ts` lee el código en el buzón local | integración |
| 3 | `servicio-supabase.test.ts` con el navegador simulado | unidad |
| 3 con Google real, 7 en el teléfono | Pendiente del cliente OAuth y del cliente de desarrollo (E9) | manual |

## Riesgos y decisiones provisionales

- `PantallaInicio` es provisional: Hoy la reemplaza en la E12 y la cuenta pasa a Ajustes en la E40.
- Cerrar sesión solo cierra la de este teléfono.
