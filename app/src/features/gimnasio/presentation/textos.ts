import { formatearFechaCorta } from '@/shared/fechas/fecha-corta';
import { diasEntre } from '@/shared/fechas/momento';
import { escribirNumero } from '@/shared/numeros/numero';
import { COLOR, COLOR_RUTINA } from '@/shared/ui';
import { formatearNumero } from '@/shared/ui/grafica-datos';

import type { Rutina } from '../application/consultas';
import { LIMITES, type Marca } from '../domain/calculos';
import type { Paso } from '../domain/ciclo';
import { formatearDescanso, type Ejercicio } from '../domain/ejercicio';

const PESO_CORPORAL = 'PC';

const escribirPeso = (peso: number): string => (peso === 0 ? PESO_CORPORAL : escribirNumero(peso));
export const escribirRir = (rir: number): string =>
  rir >= LIMITES.rir.maximo ? '5+' : String(rir);

/** "20 × 9 · RIR 2". */
export const escribirMarca = ({ peso, reps, rir }: Marca): string =>
  `${escribirPeso(peso)} × ${reps} · RIR ${escribirRir(rir)}`;

/** "45×8 R1", para listas. */
export const escribirSerie = ({ peso, reps, rir }: Marca): string =>
  `${escribirPeso(peso)}×${reps} R${escribirRir(rir)}`;

/** "+2", "−1" o el texto que se dé para el cero. */
export const conSigno = (valor: number, cero: string): string =>
  valor === 0 ? cero : `${valor > 0 ? '+' : '−'}${escribirNumero(Math.abs(valor))}`;

/** Verde si va igual o mejor; naranja si quedó por debajo. */
export const claseDeResultado = (valor: number): string =>
  valor < 0 ? 'text-gimnasio-texto' : 'text-a_tiempo-texto';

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

/** "hoy", "ayer" o "hace 9 días". */
export function haceCuanto(fecha: string, hoy: string): string {
  const dias = diasEntre(fecha, hoy);
  if (dias <= 0) return 'hoy';
  return dias === 1 ? 'ayer' : `hace ${dias} días`;
}

/** "11,4 t" o "850 kg". */
export const escribirVolumen = (kilos: number): string =>
  kilos >= 1000 ? `${formatearNumero(kilos / 1000)} t` : `${formatearNumero(kilos)} kg`;

/** "+1,1 kg", "−0,2 kg" o "igual". */
export const cambioEnKilos = (valor: number): string =>
  valor === 0 ? 'igual' : `${conSigno(valor, '')} kg`;

/** "+6 % vs el anterior". */
export const cambioDeVolumen = (cambio: number): string =>
  cambio === 0 ? 'igual que el anterior' : `${conSigno(cambio, '')} % vs el anterior`;
