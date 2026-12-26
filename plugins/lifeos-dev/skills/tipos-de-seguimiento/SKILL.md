---
name: tipos-de-seguimiento
description: OBSOLETA desde el 2026-12-26, reemplazada por secciones con ProveedorDeBloques (ADR 0019). Solo para leer código de web/. Receta para crear o modificar un tipo de seguimiento de Life OS (Fuerza, Estudio, Lectura, Personalizado, Cardio, Nutrición, Proyecto, etc.) como módulo con esquema Zod, formulario, cálculos, KPI, preguntas de reflexión, alertas y manual del agente. Úsala al tocar web/src/features/tipos/ o el check-in.
---

> **Obsoleta.** Reemplazada por secciones con ProveedorDeBloques (ADR 0019). No la uses para código nuevo.

# Crear un tipo de seguimiento

Fuente de verdad: ADR 0011 y `docs/tipos-de-seguimiento.md` (catálogo, preguntas, alertas, manual del agente).

## Contrato

```ts
// web/src/features/tipos/contrato.ts
export interface TipoDeSeguimiento<Datos> {
  readonly clave: ClaveTipo;
  readonly nombre: string;
  readonly release: 'R1' | 'R2' | 'R3';
  readonly esquema: z.ZodType<Datos>;
  readonly Formulario: ComponentType<PropsFormulario<Datos>>;
  calcular(checkIns: readonly CheckIn<Datos>[]): MetricasDelTipo;
  readonly kpiPrincipal: DefinicionKpi;          // { nombre, unidad, direccion: 'MAS' | 'MENOS' | 'RANGO', meta? }
  readonly preguntasReflexion: readonly PreguntaReflexion[];  // por nivel + condicionales
  readonly reglasAlerta: readonly ReglaAlerta[];               // funciones puras (checkIns) => Alerta | null
  readonly manualAgente: string;
}
```

## Pasos (ejemplo: Lectura)

1. **Fila en `docs/tipos-de-seguimiento.md`** si el tipo es nuevo o cambia (qué registra, calcula, KPI, alertas).
2. **Esquema** `tipos/lectura/domain/esquema.ts`:
   ```ts
   export const esquemaLectura = z.object({
     libroId: z.string().uuid(),
     minutos: z.number().int().positive().max(600),
     paginaFinal: z.number().int().positive(),
     resumen: z.string().max(500).optional(),
     ideaAplicable: z.string().max(300).optional(),
   });
   ```
   Reglas que dependen de otros datos (página final ≥ la anterior) van en `calcular` o en el caso de uso, no en el esquema.
3. **Cálculos puros** `domain/calculos.ts` con pruebas y, si hay fórmula, vector en `contracts/`.
4. **Formulario** `presentation/FormularioLectura.tsx` con React Hook Form + `zodResolver(esquemaLectura)`; mensajes en español; inputs a 16 px y botones ≥ 44 px.
5. **Preguntas y alertas** desde la tabla del documento; condicionales como funciones puras.
6. **Registro** en `tipos/registro.ts` con su `release`; los de releases futuros aparecen como "Pronto".
7. **Tabla especializada** solo si hay consultas pesadas (ADR 0004): migración + RLS + `docs/datos.md`.
8. **Esquema compartido** con `supabase/functions/_shared/esquemas/` si la IA va a proponer datos de este tipo.

## Errores comunes

- Formulario genérico para un tipo que tiene instrumento propio (viola P2 de la constitución).
- Guardar valores derivados (volumen, 1RM, %): se calculan.
- Preguntas de reflexión generadas por IA: vienen del tipo (ADR 0013).
