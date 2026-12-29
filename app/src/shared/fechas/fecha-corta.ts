const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'] as const;
const MESES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

const DIAS_LARGOS = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
] as const;
const MESES_LARGOS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

/** Día del calendario, `AAAA-MM-DD`, sin hora ni zona. */
export type FechaIso = string;

/** "lun 14 dic" (DR-03). Se calcula en UTC para que la zona del teléfono no cambie el día. */
export function formatearFechaCorta(fecha: FechaIso): string {
  const valor = new Date(`${fecha}T00:00:00Z`);
  if (Number.isNaN(valor.getTime())) return '';
  return `${DIAS[valor.getUTCDay()]} ${valor.getUTCDate()} ${MESES[valor.getUTCMonth()]}`;
}

/** "Martes 22 de diciembre", para encabezados. */
export function formatearFechaLarga(fecha: FechaIso): string {
  const valor = new Date(`${fecha}T00:00:00Z`);
  if (Number.isNaN(valor.getTime())) return '';
  const dia = DIAS_LARGOS[valor.getUTCDay()] ?? '';
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)} ${valor.getUTCDate()} de ${MESES_LARGOS[valor.getUTCMonth()]}`;
}
