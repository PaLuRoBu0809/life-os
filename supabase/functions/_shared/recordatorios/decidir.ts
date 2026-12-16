// Qué recordatorios enviar ahora (HU-09, 10; ADR 0005). Puro y sin dependencias: lo usan la Edge Function
// `recordatorios` (Deno) y las pruebas de Vitest con contracts/vectores-recordatorios.json.

/** Minutos de tolerancia: si el cron se atrasa, el recordatorio sale igual (RNF-07: ±2 min). */
export const VENTANA_EN_MINUTOS = 2;

export const RESULTADOS = { ENVIAR: 'ENVIAR', LIMITE: 'LIMITE', SILENCIO: 'SILENCIO' } as const;
export type Resultado = (typeof RESULTADOS)[keyof typeof RESULTADOS];

export interface UsuarioParaRecordar {
  readonly userId: string;
  /** IANA; sin zona no se recuerda (no sabemos su hora). */
  readonly zonaHoraria: string | null;
  readonly limiteDiario: number;
  /** "HH:MM" o "HH:MM:SS". */
  readonly silencioDesde: string;
  readonly silencioHasta: string;
}

export interface HabitoParaRecordar {
  readonly id: string;
  readonly userId: string;
  /** "HH:MM" o "HH:MM:SS"; null = sin hora, nunca recuerda. */
  readonly hora: string | null;
  /** Días de la semana (0 = domingo). */
  readonly dias: readonly number[];
  readonly titulo: string;
  readonly cuerpo: string;
}

export interface EntradaRecordatorios {
  /** Instante actual en ISO (UTC). */
  readonly ahora: string;
  readonly usuarios: readonly UsuarioParaRecordar[];
  readonly habitos: readonly HabitoParaRecordar[];
  /** `${habitoId}|${fechaLocal}` de los check-ins ya registrados. */
  readonly checkIns: ReadonlySet<string>;
  /** `${habitoId}|${fechaLocal}` de los envíos ya decididos (cualquier resultado): no se repiten. */
  readonly yaDecididos: ReadonlySet<string>;
  /** Envíos con resultado ENVIADO por `${userId}|${fechaLocal}`. */
  readonly enviadosHoy: ReadonlyMap<string, number>;
}

export interface Decision {
  readonly userId: string;
  readonly habitoId: string;
  readonly fechaLocal: string;
  /** Instante (ISO, UTC) en que tocaba el recordatorio. */
  readonly programadoPara: string;
  readonly resultado: Resultado;
  readonly carga: { readonly titulo: string; readonly cuerpo: string; readonly url: string };
}

export interface MomentoLocal {
  readonly fecha: string;
  readonly diaDeLaSemana: number;
  /** Minutos desde medianoche. */
  readonly minutos: number;
}

const DIAS_EN_INGLES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Fecha, día y minuto local de un instante en una zona horaria IANA. */
export function momentoLocal(instante: Date, zonaHoraria: string): MomentoLocal {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: zonaHoraria,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instante);
  const valor = (tipo: Intl.DateTimeFormatPartTypes): string => partes.find((parte) => parte.type === tipo)?.value ?? '';
  return {
    fecha: `${valor('year')}-${valor('month')}-${valor('day')}`,
    diaDeLaSemana: DIAS_EN_INGLES.indexOf(valor('weekday')),
    minutos: Number(valor('hour')) * 60 + Number(valor('minute')),
  };
}

/** "07:30" o "07:30:00" → 450. */
export const aMinutos = (hora: string): number => {
  const [horas = '0', minutos = '0'] = hora.split(':');
  return Number(horas) * 60 + Number(minutos);
};

/** La franja puede cruzar la medianoche (22:00–07:00). Desde = hasta: sin silencio. */
export function enSilencio(minutos: number, desde: string, hasta: string): boolean {
  const inicio = aMinutos(desde);
  const fin = aMinutos(hasta);
  if (inicio === fin) return false;
  return inicio < fin ? minutos >= inicio && minutos < fin : minutos >= inicio || minutos < fin;
}

/**
 * Decide los recordatorios del minuto: hábitos con hora dentro de la ventana, que tocan hoy (día local),
 * sin check-in ni decisión previa. Respeta silencio y límite diario (los no enviados quedan solo en Hoy).
 */
export function decidirRecordatorios(entrada: EntradaRecordatorios): readonly Decision[] {
  const ahora = new Date(entrada.ahora);
  const decisiones: Decision[] = [];

  for (const usuario of entrada.usuarios) {
    if (usuario.zonaHoraria === null) continue;
    const local = momentoLocal(ahora, usuario.zonaHoraria);
    let enviados = entrada.enviadosHoy.get(`${usuario.userId}|${local.fecha}`) ?? 0;

    const debidos = entrada.habitos
      .filter((habito) => habito.userId === usuario.userId && habito.hora !== null && habito.dias.includes(local.diaDeLaSemana))
      .map((habito) => ({ habito, retraso: local.minutos - aMinutos(habito.hora ?? '') }))
      .filter(({ retraso }) => retraso >= 0 && retraso < VENTANA_EN_MINUTOS)
      .filter(({ habito }) => !entrada.checkIns.has(`${habito.id}|${local.fecha}`) && !entrada.yaDecididos.has(`${habito.id}|${local.fecha}`))
      .sort((a, b) => b.retraso - a.retraso || a.habito.id.localeCompare(b.habito.id));

    for (const { habito, retraso } of debidos) {
      const programado = new Date(ahora.getTime() - retraso * 60_000);
      programado.setUTCSeconds(0, 0);
      let resultado: Resultado = RESULTADOS.ENVIAR;
      if (enSilencio(local.minutos, usuario.silencioDesde, usuario.silencioHasta)) resultado = RESULTADOS.SILENCIO;
      else if (enviados >= usuario.limiteDiario) resultado = RESULTADOS.LIMITE;
      else enviados += 1;
      decisiones.push({
        userId: usuario.userId,
        habitoId: habito.id,
        fechaLocal: local.fecha,
        programadoPara: programado.toISOString(),
        resultado,
        carga: { titulo: habito.titulo, cuerpo: habito.cuerpo, url: `/check-in/${encodeURIComponent(habito.id)}` },
      });
    }
  }
  return decisiones;
}
