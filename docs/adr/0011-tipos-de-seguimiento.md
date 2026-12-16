# ADR 0011 — Tipos de seguimiento como módulos

- **Estado:** propuesta
- **Fecha:** 2026-12-04
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Cada hábito se mide distinto: el gimnasio por series, cargas y RIR; el estudio por aciertos sin apuntes; un proyecto por compromisos. Un formulario genérico no sirve, pero tampoco se quiere una app separada por área.

## Opciones

1. **Formulario genérico**: simple; mide mal casi todo.
2. **Una app o pantalla a mano por área**: mide bien; cada área nueva es mucho código.
3. **Módulos por tipo sobre un motor común**.

## Decisión

Un módulo TypeScript por tipo en `web/src/features/tipos/<tipo>/` que implementa el contrato `TipoDeSeguimiento` (ver `docs/tipos-de-seguimiento.md`):

```ts
interface TipoDeSeguimiento<Datos> {
  readonly clave: ClaveTipo;                 // 'FUERZA' | 'ESTUDIO' | ...
  readonly nombre: string;
  readonly esquema: z.ZodType<Datos>;        // valida check_in.datos
  readonly Formulario: ComponentType<PropsFormulario<Datos>>;
  calcular(checkIns: readonly CheckIn<Datos>[]): MetricasDelTipo; // puro
  readonly kpiPrincipal: DefinicionKpi;
  readonly preguntasReflexion: readonly PreguntaReflexion[];
  readonly reglasAlerta: readonly ReglaAlerta[];
  readonly manualAgente: string;             // contexto para el analista (ADR 0012)
}
```

> **Cómo quedó en el código (P-26 y P-28, propuestas):** el contrato vive en `web/src/features/tipos/domain/contrato.ts` sin `Formulario` (el dominio no importa React): `clave`, `nombre`, `release`, `esquemaDatos`, `esquemaConfig`, `calcularKpiPrincipal(entrada)` con `{ checkIns, config, hoy, metaSemanal }`, `preguntasDeReflexion`, `reglasDeAlerta` y `manualDelAgente`. Los formularios se registran aparte en `features/tipos/presentation/mapa.ts`. Si el equipo acepta P-26, este bloque se reemplaza por ese.

Un registro central (`tipos/registro.ts`) lista los tipos disponibles por release. Los esquemas Zod se comparten con las Edge Functions para validar lo que propone la IA.

## Consecuencias

- Agregar un tipo es agregar un módulo y sus pruebas, sin migración (RNF-20), salvo que necesite tabla especializada (ADR 0004).
- La lógica de `calcular` es pura y lleva vectores en `contracts/`.
