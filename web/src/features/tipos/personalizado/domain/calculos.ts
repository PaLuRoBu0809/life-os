// Cálculos del tipo Personalizado (HU-15) con contracts/vectores-personalizado.json.
import { estaEntre, sumarDias } from '@/shared/fechas.ts';
import { redondear } from '../../domain/comunes.ts';
import type { CheckInDelTipo, DireccionKpi } from '../../domain/contrato.ts';
import type { DatosPersonalizado, ValorDeMetrica } from './esquema.ts';
import { DIAS_DEL_PERIODO, type FormaDeMetrica, type Metrica } from './metrica.ts';

const PORCENTAJE_COMPLETO = 100;

const esPromedio = (forma: FormaDeMetrica, direccion: DireccionKpi): boolean =>
  forma === 'ESCALA' || ((forma === 'NUMERO' || forma === 'DURACION') && direccion === 'RANGO');

const tieneValor = (valor: ValorDeMetrica): boolean => (typeof valor === 'string' ? valor.trim() !== '' : true);

/**
 * Valor del periodo de una métrica:
 * - número y duración suman (promedian si la dirección es RANGO, p. ej. peso);
 * - escala promedia; sí/no cuenta los "sí"; texto y lista cuentan los registros.
 * Promedio sin valores = null; suma o conteo sin valores = 0.
 */
export function agregarValores(forma: FormaDeMetrica, direccion: DireccionKpi, valores: readonly ValorDeMetrica[]): number | null {
  if (forma === 'SI_NO') return valores.filter((valor) => valor === true).length;
  if (forma === 'TEXTO' || forma === 'LISTA') return valores.filter(tieneValor).length;
  const numeros = valores.filter((valor): valor is number => typeof valor === 'number');
  const suma = numeros.reduce((total, numero) => total + numero, 0);
  if (!esPromedio(forma, direccion)) return redondear(suma, 1);
  return numeros.length === 0 ? null : redondear(suma / numeros.length, 1);
}

/** % de cumplimiento entero según la dirección; null si no hay valor o meta con qué comparar. */
export function calcularCumplimiento(
  direccion: DireccionKpi,
  valor: number | null,
  meta: number | null,
  rango: readonly [number, number] | null,
): number | null {
  if (valor === null) return null;
  if (direccion === 'RANGO') return rango === null ? null : valor >= rango[0] && valor <= rango[1] ? PORCENTAJE_COMPLETO : 0;
  if (meta === null || meta <= 0) return null;
  if (direccion === 'MAS') return Math.min(PORCENTAJE_COMPLETO, redondear((valor / meta) * PORCENTAJE_COMPLETO));
  if (valor <= meta) return PORCENTAJE_COMPLETO;
  return redondear((meta / valor) * PORCENTAJE_COMPLETO);
}

/** Valores de una métrica en los check-ins del periodo que termina en `hoy`. */
export function valoresDelPeriodo(
  checkIns: readonly CheckInDelTipo<DatosPersonalizado>[],
  metrica: Metrica,
  hoy: string,
): readonly ValorDeMetrica[] {
  const desde = sumarDias(hoy, 1 - DIAS_DEL_PERIODO[metrica.periodo]);
  return checkIns.flatMap((checkIn) => {
    if (!estaEntre(checkIn.fecha, desde, hoy)) return [];
    const valor = checkIn.datos?.valores[metrica.id];
    return valor === undefined ? [] : [valor];
  });
}

export const valorDeMetrica = (
  checkIns: readonly CheckInDelTipo<DatosPersonalizado>[],
  metrica: Metrica,
  hoy: string,
): number | null => agregarValores(metrica.forma, metrica.direccion, valoresDelPeriodo(checkIns, metrica, hoy));
