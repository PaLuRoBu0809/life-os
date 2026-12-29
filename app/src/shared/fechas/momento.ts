import { formatearFechaCorta } from './fecha-corta';

/** "10:41 am", con la hora del teléfono. */
export function formatearHora(momento: Date): string {
  const horas = momento.getHours();
  const minutos = String(momento.getMinutes()).padStart(2, '0');
  return `${horas % 12 || 12}:${minutos} ${horas < 12 ? 'am' : 'pm'}`;
}

export const minutoDelDia = (momento: Date): number =>
  momento.getHours() * 60 + momento.getMinutes();

/** El momento en que cae un minuto de ese día. Pasado 1440, sigue en el día siguiente. */
export const momentoDelDia = (dia: Date, minuto: number): Date =>
  new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 0, minuto);

/** Día del calendario del teléfono, `AAAA-MM-DD`. `toISOString` daría el día en UTC. */
export const fechaLocal = (momento: Date): string =>
  [
    momento.getFullYear(),
    String(momento.getMonth() + 1).padStart(2, '0'),
    String(momento.getDate()).padStart(2, '0'),
  ].join('-');

/** "hoy, 10:41 am" o "lun 14 dic, 10:41 am". */
export function formatearMomento(momento: Date, ahora: Date): string {
  const dia = fechaLocal(momento);
  const cuando = dia === fechaLocal(ahora) ? 'hoy' : formatearFechaCorta(dia);
  return `${cuando}, ${formatearHora(momento)}`;
}

/** El primer instante de un día `AAAA-MM-DD` en la zona del teléfono. */
export function inicioDeFecha(fecha: string): Date {
  const [ano = 0, mes = 1, dia = 1] = fecha.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

const MINUTOS_DIA = 1440;
const MS_DIA = 86_400_000;

/** Minutos desde la medianoche de `fecha`. Al día siguiente pasa de 1440, aunque cambie la hora oficial. */
export function minutoDesde(fecha: string, momento: Date): number {
  const [desde, hasta] = [inicioDeFecha(fecha), momento].map((dia) =>
    Date.UTC(dia.getFullYear(), dia.getMonth(), dia.getDate()),
  ) as [number, number];
  return Math.round((hasta - desde) / MS_DIA) * MINUTOS_DIA + minutoDelDia(momento);
}

/** Suma o resta días a una fecha `AAAA-MM-DD`. */
export function sumarDias(fecha: string, dias: number): string {
  const dia = inicioDeFecha(fecha);
  return fechaLocal(new Date(dia.getFullYear(), dia.getMonth(), dia.getDate() + dias));
}

/** Días de una fecha a otra. Negativo si `hasta` es anterior. */
export const diasEntre = (desde: string, hasta: string): number =>
  Math.round((Date.parse(hasta) - Date.parse(desde)) / MS_DIA);

/** El mismo día, `meses` después. El 31 de enero más un mes es el último día de febrero. */
export function sumarMeses(fecha: string, meses: number): string {
  const [ano = 0, mes = 1, dia = 1] = fecha.split('-').map(Number);
  const ultimo = new Date(ano, mes + meses, 0).getDate();
  return fechaLocal(new Date(ano, mes - 1 + meses, Math.min(dia, ultimo)));
}
