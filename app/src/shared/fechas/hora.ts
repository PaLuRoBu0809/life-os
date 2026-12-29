const HORA = /^([01]\d|2[0-3]):([0-5]\d)/;
const MINUTOS_HORA = 60;

/** "21:00" o "21:00:00" (como la devuelve Postgres) en minutos desde la medianoche. */
export function leerHora(hora: string | null | undefined): number | null {
  const partes = HORA.exec(hora ?? '');
  return partes ? Number(partes[1]) * MINUTOS_HORA + Number(partes[2]) : null;
}

/** De minutos a "21:00", como se guarda. */
export function escribirHora(minuto: number): string {
  const hora = Math.floor(minuto / MINUTOS_HORA) % 24;
  return `${String(hora).padStart(2, '0')}:${String(minuto % MINUTOS_HORA).padStart(2, '0')}`;
}

/** "9:00 pm": siempre con minutos, para campos y textos. */
export function formatearMinuto(minuto: number): string {
  const hora = Math.floor(minuto / MINUTOS_HORA) % 24;
  return `${hora % 12 || 12}:${String(minuto % MINUTOS_HORA).padStart(2, '0')} ${hora < 12 ? 'am' : 'pm'}`;
}
