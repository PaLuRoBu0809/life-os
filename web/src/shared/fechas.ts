// Fechas locales `AAAA-MM-DD` (check_in.fecha es la fecha del usuario, no la UTC).
// TypeScript puro: lo usan los dominios. La aritmética se hace en UTC sobre la fecha
// ya local para no depender del horario de verano del dispositivo.

const MS_POR_DIA = 86_400_000;

/** Fecha local AAAA-MM-DD de un instante. */
export function fechaLocal(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

const aUtc = (fecha: string): number => Date.parse(`${fecha}T00:00:00Z`);
const desdeUtc = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/** Suma (o resta) días a una fecha AAAA-MM-DD. */
export const sumarDias = (fecha: string, dias: number): string => desdeUtc(aUtc(fecha) + dias * MS_POR_DIA);

/** Días entre dos fechas (b − a). */
export const diasEntre = (a: string, b: string): number => Math.round((aUtc(b) - aUtc(a)) / MS_POR_DIA);

/** Día de la semana como Date.getDay(): 0 = domingo. */
export const diaDeLaSemana = (fecha: string): number => new Date(aUtc(fecha)).getUTCDay();

/** Lunes de la semana de la fecha (semana colombiana: lunes a domingo). */
export const lunesDeLaSemana = (fecha: string): string => sumarDias(fecha, -((diaDeLaSemana(fecha) + 6) % 7));

/** Las fechas desde `desde` hasta `hasta`, ambas incluidas. */
export function rangoDeFechas(desde: string, hasta: string): readonly string[] {
  const total = diasEntre(desde, hasta);
  if (total < 0) return [];
  return Array.from({ length: total + 1 }, (_, indice) => sumarDias(desde, indice));
}

/** ¿`fecha` está en [desde, hasta]? Las cadenas AAAA-MM-DD se comparan en orden. */
export const estaEntre = (fecha: string, desde: string, hasta: string): boolean => fecha >= desde && fecha <= hasta;
