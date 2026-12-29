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
