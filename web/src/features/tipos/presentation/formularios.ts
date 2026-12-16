// Formularios de datos por tipo (P-26): el contrato de dominio no conoce React; aquí se enganchan
// los componentes de captura de cada tipo para el check-in Estándar y Profundo (ADR 0013).
import type { ComponentType } from 'react';
import type { ClaveTipo } from '../domain/claves.ts';

export interface PropsFormularioDelTipo {
  readonly userId: string;
  readonly habitoId: string;
  /** Config del hábito (`configDelHabito`): cada formulario la valida con el esquema de su tipo. */
  readonly config: unknown;
  readonly fecha: string;
  /** `check_in.datos` actual, o null si aún no hay. */
  readonly datos: unknown;
  /** Avisa los datos nuevos y el primer error de validación (null si son válidos). */
  readonly alCambiar: (datos: unknown, error: string | null) => void;
}

export type FormularioDelTipo = ComponentType<PropsFormularioDelTipo>;
export type MapaDeFormularios = Readonly<Partial<Record<ClaveTipo, FormularioDelTipo>>>;
