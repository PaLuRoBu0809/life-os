const MINUTOS_DIA = 1440;

/** Los tres que pueden sonar (HU-HOY-18) y el de prueba. */
export type TipoDeRecordatorio = 'bloque' | 'repasos' | 'lectura' | 'prueba';

/** `minuto`: cuándo toca, en minutos desde la medianoche del día que se programa. */
export type Recordatorio = { readonly id: string; readonly minuto: number };

export type ReglasDeAvisos = {
  readonly limite: number;
  /** En minutos desde la medianoche. Si `silencioDesde` es mayor, el silencio cruza la medianoche. */
  readonly silencioDesde: number;
  readonly silencioHasta: number;
};

/** Sugerencias de fábrica: rigen hasta que la persona las cambia (HU-HOY-20). */
export const REGLAS_POR_DEFECTO: ReglasDeAvisos = {
  limite: 5,
  silencioDesde: 22 * 60,
  silencioHasta: 6 * 60,
};

/** Minutos antes de un bloque en que suena su recordatorio, mientras la persona no lo cambie. */
export const ANTICIPACION_POR_DEFECTO = 5;

export type MotivoDeBandeja = 'silencio' | 'limite' | 'sin_permiso';

export type Reparto<R extends Recordatorio = Recordatorio> = {
  readonly suenan: readonly R[];
  readonly aBandeja: readonly { readonly recordatorio: R; readonly motivo: MotivoDeBandeja }[];
};

/** El inicio del silencio ya es silencio; el final, no. Inicio y final iguales: sin silencio. */
export function estaEnSilencio(
  minuto: number,
  { silencioDesde, silencioHasta }: ReglasDeAvisos,
): boolean {
  const hora = ((minuto % MINUTOS_DIA) + MINUTOS_DIA) % MINUTOS_DIA;
  if (silencioDesde <= silencioHasta) return hora >= silencioDesde && hora < silencioHasta;
  return hora >= silencioDesde || hora < silencioHasta;
}

type Situacion = {
  readonly reglas: ReglasDeAvisos;
  /** Minuto actual del mismo día. Lo que ya pasó no se programa ni va a la bandeja. */
  readonly ahora: number;
  /** Cuántos sonaron ya hoy: también cuentan para el límite. */
  readonly yaSonaron: number;
};

/** Decide qué suena y qué va a la bandeja (ADR 0018). Suenan los primeros del día; el silencio no gasta límite. */
export function repartirRecordatorios<R extends Recordatorio>(
  recordatorios: readonly R[],
  { reglas, ahora, yaSonaron }: Situacion,
): Reparto<R> {
  const porVenir = recordatorios
    .filter(({ minuto }) => minuto > ahora)
    .sort((a, b) => a.minuto - b.minuto);
  const suenan: R[] = [];
  const aBandeja: { recordatorio: R; motivo: MotivoDeBandeja }[] = [];
  for (const recordatorio of porVenir) {
    if (estaEnSilencio(recordatorio.minuto, reglas)) {
      aBandeja.push({ recordatorio, motivo: 'silencio' });
    } else if (yaSonaron + suenan.length >= reglas.limite) {
      aBandeja.push({ recordatorio, motivo: 'limite' });
    } else {
      suenan.push(recordatorio);
    }
  }
  return { suenan, aBandeja };
}
