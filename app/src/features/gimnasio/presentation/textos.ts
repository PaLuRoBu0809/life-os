import { formatearFechaCorta } from '@/shared/fechas/fecha-corta';
import { COLOR, COLOR_RUTINA } from '@/shared/ui';

import type { Rutina } from '../application/consultas';
import type { Paso } from '../domain/ciclo';
import { formatearDescanso, type Ejercicio } from '../domain/ejercicio';
import { escribirNumero } from '@/shared/numeros/numero';

export const DESCANSO = 'Descanso';

export const plural = (cantidad: number, uno: string, varios = `${uno}s`): string =>
  `${cantidad} ${cantidad === 1 ? uno : varios}`;

export const colorDeRutina = (color: number): string =>
  COLOR_RUTINA[color % COLOR_RUTINA.length] ?? COLOR.inactivo;

/** Cómo se ve un paso del ciclo: su nombre y su color. */
export function verPaso(
  rutinas: readonly Rutina[],
  paso: Paso,
): { readonly nombre: string; readonly color: string } {
  const rutina = rutinas.find(({ id }) => id === paso);
  return rutina
    ? { nombre: rutina.nombre, color: colorDeRutina(rutina.color) }
    : { nombre: DESCANSO, color: COLOR.inactivo };
}

export const detalleDeEjercicio = ({ descanso, incremento, vibrar }: Ejercicio): string =>
  `Descanso ${formatearDescanso(descanso)}${vibrar ? '' : ' sin vibrar'} · salto ${escribirNumero(incremento)} kg`;

const mayuscula = (texto: string): string => texto.charAt(0).toUpperCase() + texto.slice(1);

/** "Vie", o "Vie–Sáb". */
export function diasDe(desde: string, hasta: string): string {
  const dia = (fecha: string) => mayuscula(formatearFechaCorta(fecha).split(' ')[0] ?? '');
  return desde === hasta ? dia(desde) : `${dia(desde)}–${dia(hasta)}`;
}

/** "Jue 17". */
export const diaYNumero = (fecha: string): string =>
  mayuscula(formatearFechaCorta(fecha).split(' ').slice(0, 2).join(' '));

const MS_DIA = 86_400_000;

/** "hoy", "ayer" o "hace 9 días". */
export function haceCuanto(fecha: string, hoy: string): string {
  const dias = Math.round((Date.parse(hoy) - Date.parse(fecha)) / MS_DIA);
  if (dias <= 0) return 'hoy';
  return dias === 1 ? 'ayer' : `hace ${dias} días`;
}
