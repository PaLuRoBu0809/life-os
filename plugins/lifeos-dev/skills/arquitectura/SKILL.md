---
name: arquitectura
description: Reglas de arquitectura de Life OS (PWA React por features con dominio puro, Supabase con RLS, Edge Functions como única capa con secretos). Úsala al crear o mover archivos, crear una feature, decidir dónde va una lógica o revisar dependencias entre features.
---

# Arquitectura de Life OS

Fuente de verdad: `docs/arquitectura.md` y ADR 0001–0004. Si esta skill los contradice, ganan ellos.

> Desde el 2026-12-26 las features viven en `app/src/features/<feature>/` (ADR 0015) con las mismas cuatro capas; `presentation/` no importa SQLite ni Supabase y toda escritura pasa por `application/acciones.ts` (ADR 0017). Detalle actual en `docs/arquitectura.md`.

## Capas de una feature (`app/src/features/<feature>/`; antes `web/src/features/<feature>/`)

| Capa | Contiene | Puede importar |
|---|---|---|
| `domain/` | Tipos, cálculos puros, reglas (1RM, constancia, KPIs, nota necesaria) | Solo `zod` y otros `domain/` |
| `application/` | Hooks de TanStack Query, casos de uso, actualización optimista | `domain/`, `infrastructure/` de su feature, `shared/` |
| `infrastructure/` | Consultas a Supabase, mapeadores fila ↔ dominio | `domain/`, `shared/supabase` |
| `presentation/` | Componentes y formularios | `application/`, `domain/`, `shared/ui` |
| `index.ts` | API pública de la feature | — |

Reglas (el hook y la CI verifican las dos primeras):
1. `domain/` no importa React, Supabase ni TanStack, y no hace `fetch`.
2. Solo `supabase/functions/_shared/ia/` llama a OpenRouter.
3. Una feature solo importa el `index.ts` de otra.
4. Las rutas (`app/`) solo componen pantallas: sin lógica.
5. Sin `any`; `readonly` en tipos de dominio; early returns.

## Dónde va cada cosa

| Necesito… | Va en… |
|---|---|
| Calcular algo con números | `domain/` + prueba + vector en `contracts/` |
| Leer o guardar datos del usuario | `infrastructure/` con el cliente de Supabase (RLS protege) |
| Un secreto, una tarea programada o enviar push | Edge Function |
| Llamar a la IA | `supabase/functions/_shared/ia/` |
| Validar datos de un tipo | Esquema Zod del tipo (compartido con las funciones) |
| Estado de UI efímero (paso del asistente) | Zustand o estado local |

## Fechas

"Hoy" es local a `perfil.zona_horaria`. Usa los ayudantes de `shared/fechas`; nunca `new Date().toISOString().slice(0, 10)` (da el día UTC).

## Ejemplo de dominio puro

```ts
// web/src/features/tipos/fuerza/domain/calculos.ts
export interface SerieRegistrada { readonly pesoKg: number; readonly repeticiones: number; readonly rir: number }

export const unoRmEstimado = ({ pesoKg, repeticiones }: SerieRegistrada): number =>
  pesoKg * (1 + repeticiones / 30);

export const redondear1 = (n: number): number => Math.round(n * 10) / 10;

export function calcularSerieDeEjercicio(series: readonly SerieRegistrada[]) {
  if (series.length === 0) throw new Error('Un ejercicio necesita al menos una serie');
  const volumenKg = redondear1(series.reduce((t, s) => t + s.pesoKg * s.repeticiones, 0));
  const unoRmEstimadoKg = redondear1(Math.max(...series.map(unoRmEstimado)));
  const ultima = series[series.length - 1]!;
  const tipo = ultima.rir >= 3 ? 'SUBIR_CARGA' : ultima.rir === 2 ? 'SUMAR_REPETICION' : 'REPETIR';
  const pesoKg = tipo === 'SUBIR_CARGA' ? ultima.pesoKg + 2.5 : ultima.pesoKg;
  return { volumenKg, unoRmEstimadoKg, sugerencia: { tipo, pesoKg } } as const;
}
```
