// Registro de tipos (ADR 0011, spec 002 criterio 11): para cada clave del catálogo dice si el módulo
// existe o si se muestra como "Pronto". Agregar un tipo = sumarlo a TIPOS_IMPLEMENTADOS, sin migración.
import { CATALOGO_DE_TIPOS, CLAVES_DE_TIPO, type ClaveTipo, type EntradaDelCatalogo } from './claves.ts';
import type { TipoDeSeguimiento } from './contrato.ts';

export type TipoRegistrado = TipoDeSeguimiento<unknown, unknown>;

export type EstadoDelTipo =
  | (EntradaDelCatalogo & { readonly disponible: true; readonly tipo: TipoRegistrado })
  | (EntradaDelCatalogo & { readonly disponible: false });

export interface RegistroDeTipos {
  obtenerTipo(clave: ClaveTipo): EstadoDelTipo;
  listar(): readonly EstadoDelTipo[];
}

export function crearRegistro(implementados: readonly TipoRegistrado[]): RegistroDeTipos {
  const porClave = new Map(implementados.map((tipo) => [tipo.clave, tipo] as const));
  if (porClave.size !== implementados.length) throw new Error('Hay dos módulos con la misma clave de tipo');

  const obtenerTipo = (clave: ClaveTipo): EstadoDelTipo => {
    const entrada = CATALOGO_DE_TIPOS[clave];
    const tipo = porClave.get(clave);
    return tipo ? { ...entrada, disponible: true, tipo } : { ...entrada, disponible: false };
  };

  return { obtenerTipo, listar: () => CLAVES_DE_TIPO.map(obtenerTipo) };
}

// Fuerza (spec 005) y Personalizado (R1.5, spec 003) se suman aquí cuando estén completos.
const TIPOS_IMPLEMENTADOS: readonly TipoRegistrado[] = [];

export const registroDeTipos = crearRegistro(TIPOS_IMPLEMENTADOS);
