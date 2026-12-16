// Registro de tipos (ADR 0011, spec 002 criterio 11; spec 003 criterio 4).
// `disponible`: el tipo se puede elegir en el asistente (su release está abierto); si no, "Pronto".
// `modulo`: los cálculos, KPI y alertas del tipo, cuando su módulo existe (Fuerza: spec 005; Personalizado: R1.5).
import { CATALOGO_DE_TIPOS, CLAVES_DE_TIPO, estaAbierto, type ClaveTipo, type EntradaDelCatalogo } from './claves.ts';
import type { TipoDeSeguimiento } from './contrato.ts';
import { tipoBienestar } from '../bienestar/domain/tipo.ts';
import { tipoFuerza } from '../fuerza/domain/tipo.ts';
import { tipoHabilidad } from '../habilidad/domain/tipo.ts';
import { tipoLectura } from '../lectura/domain/tipo.ts';
import { tipoProyecto } from '../proyecto/domain/tipo.ts';
import { tipoPersonalizado } from '../personalizado/domain/tipo.ts';

export type TipoRegistrado = TipoDeSeguimiento<unknown, unknown>;

export interface EstadoDelTipo extends EntradaDelCatalogo {
  readonly disponible: boolean;
  readonly modulo: TipoRegistrado | null;
}

export interface RegistroDeTipos {
  obtenerTipo(clave: ClaveTipo): EstadoDelTipo;
  listar(): readonly EstadoDelTipo[];
}

export function crearRegistro(
  implementados: readonly TipoRegistrado[],
  abierto: (entrada: EntradaDelCatalogo) => boolean = (entrada) => estaAbierto(entrada.release),
): RegistroDeTipos {
  const porClave = new Map(implementados.map((tipo) => [tipo.clave, tipo] as const));
  if (porClave.size !== implementados.length) throw new Error('Hay dos módulos con la misma clave de tipo');

  const obtenerTipo = (clave: ClaveTipo): EstadoDelTipo => {
    const entrada = CATALOGO_DE_TIPOS[clave];
    return { ...entrada, disponible: abierto(entrada), modulo: porClave.get(clave) ?? null };
  };

  return { obtenerTipo, listar: () => CLAVES_DE_TIPO.map(obtenerTipo) };
}

// Cada tipo suma aquí su módulo de cálculos cuando está completo.
const TIPOS_IMPLEMENTADOS: readonly TipoRegistrado[] = [
  tipoFuerza as TipoRegistrado,
  tipoPersonalizado as TipoRegistrado,
  tipoLectura as TipoRegistrado,
  tipoBienestar as TipoRegistrado,
  tipoProyecto as TipoRegistrado,
  tipoHabilidad as TipoRegistrado,
];

export const registroDeTipos = crearRegistro(TIPOS_IMPLEMENTADOS);
