import { formatearHora } from '../fechas/momento';
import type { NombreDeTabla } from './esquema';

export type Reemplazo = { readonly quedo: string; readonly reemplazado: string };

type Datos = {
  /** Versión que la persona tenía delante al editar. `null` si la fila es nueva. */
  readonly vista: string | null;
  /** Versión que había en la nube. */
  readonly enLaNube: string;
  readonly mia: string;
  /** Otros cambios de este mismo teléfono en la fila: no cuentan como de otro. */
  readonly deEsteTelefono: readonly string[];
  /** Falso si la nube descartó el cambio por ser más viejo. */
  readonly aceptado: boolean;
};

/** Lo que la app guarda sola va un milisegundo después de lo que vio (ver `guardarFila`). */
const esAutomatico = (vista: string | null, mia: string): boolean =>
  vista !== null && Date.parse(mia) - Date.parse(vista) <= 1;

const mismaHora = (a: string, b: string): boolean => Date.parse(a) === Date.parse(b);

/** ¿Se editó lo mismo en dos teléfonos? Dice qué versión quedó y cuál se reemplazó (HU-AJU-19, criterio 3). */
export function buscarReemplazo(datos: Datos): Reemplazo | null {
  const { vista, enLaNube, mia, deEsteTelefono, aceptado } = datos;
  if ([mia, ...deEsteTelefono].some((propia) => mismaHora(propia, enLaNube))) return null;
  // Perder era lo esperado: la persona no cambió nada en este teléfono.
  if (esAutomatico(vista, mia)) return null;
  if (!aceptado) return { quedo: enLaNube, reemplazado: mia };
  if (vista === null || mismaHora(vista, enLaNube)) return null;
  return { quedo: mia, reemplazado: enLaNube };
}

const NOMBRE: Readonly<Record<NombreDeTabla, string>> = {
  perfil: 'tu perfil',
  area_config: 'un área',
  config_avisos: 'tus ajustes de avisos',
  dia: 'un día',
  bloque: 'un bloque',
  aviso: 'un aviso',
  config_gym: 'tus ajustes de gimnasio',
  ejercicio: 'un ejercicio',
  rutina: 'una rutina',
  rutina_ejercicio: 'los ejercicios de una rutina',
  ciclo: 'tu ciclo de gimnasio',
  ciclo_dia: 'un día de tu ciclo',
  fase_gym: 'tu fase de gimnasio',
  medida_cuerpo: 'tus medidas',
  meta_gym: 'una meta de gimnasio',
  sesion_gym: 'un entreno',
  sesion_ejercicio: 'un ejercicio de un entreno',
  serie: 'una serie',
  resumen_dia: 'el resumen de un día',
};

const decir = (fecha: string): string => formatearHora(new Date(fecha));

export const textoDeReemplazo = (tabla: NombreDeTabla, { quedo, reemplazado }: Reemplazo): string =>
  `Editaste ${NOMBRE[tabla]} en dos teléfonos sin conexión. Quedó el cambio más reciente, de las ${decir(quedo)}, y se reemplazó el de las ${decir(reemplazado)}.`;

export const textoDeRechazo = (tabla: NombreDeTabla): string =>
  `No se pudo respaldar un cambio en ${NOMBRE[tabla]}. Revísalo y guárdalo otra vez.`;
