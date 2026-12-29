import { formatearPlazo } from '@/shared/fechas/fecha-corta';
import { escribirNumero } from '@/shared/numeros/numero';

import type { MetaMedida } from '../application/consultas-progreso';
import { SESIONES_PARA_ESTANCARSE, type Fuerza } from '../domain/fuerza';
import { fechaDeLlegada, ritmoNecesario, type NivelConFecha, type TipoMeta } from '../domain/metas';
import { cambioEnKilos, conSigno, plural } from './textos';

const CICLO_COMPLETO = 'ciclo completo';
const CICLOS_COMPLETOS = 'ciclos completos';

/** "60 kg" o "4 ciclos completos". */
export const escribirValor = (tipo: TipoMeta, valor: number): string =>
  tipo === 'constancia'
    ? plural(valor, CICLO_COMPLETO, CICLOS_COMPLETOS)
    : `${escribirNumero(valor)} kg`;

export type Nota = { readonly texto: string; readonly tono: 'bien' | 'atencion' | 'neutro' };

export const CLASE_DE_NOTA: Readonly<Record<Nota['tono'], string>> = {
  bien: 'text-a_tiempo-texto',
  atencion: 'text-en_riesgo-texto',
  neutro: 'text-tinta-media',
};

/** Cómo va, en una línea y sin reproche. */
export function notaDeMeta(meta: MetaMedida, hoy: string): Nota {
  const { tipo, medicion, fuerza, actual, valor, fecha } = meta;
  if (!medicion || actual === null) {
    const texto =
      tipo === 'fuerza' ? 'Registra una serie para empezar a medirla' : 'Registra tu peso';
    return { texto, tono: 'neutro' };
  }
  const { comoVa, esperado } = medicion;
  if (comoVa === 'cumplida') return { texto: 'Lo lograste', tono: 'bien' };
  if (comoVa === 'terminada') {
    return { texto: 'Pasó la fecha: puedes cambiarla o cerrar la meta', tono: 'neutro' };
  }
  if (fuerza && fuerza.sinSubir >= SESIONES_PARA_ESTANCARSE) {
    return { texto: `Estancado ${fuerza.sinSubir} sesiones`, tono: 'atencion' };
  }
  if (comoVa === 'recien') return { texto: 'Recién empieza', tono: 'neutro' };
  const llegada = fuerza?.ritmo ? fechaDeLlegada(actual, valor, fuerza.ritmo, hoy) : null;
  if (comoVa === 'a_tiempo') {
    return llegada && llegada <= fecha
      ? { texto: `A tu ritmo llegas el ${formatearPlazo(llegada, hoy)}`, tono: 'bien' }
      : { texto: 'Vas a tiempo', tono: 'bien' };
  }
  const como = comoVa === 'en_riesgo' ? 'En riesgo' : 'Atrasada';
  return { texto: `${como}: hoy esperabas ${escribirValor(tipo, esperado)}`, tono: 'atencion' };
}

type Plan = {
  readonly actual: number | null;
  readonly valor: number;
  readonly hoy: string;
  readonly fecha: string;
};

/** Si se puede al ritmo que se lleva (HU-GYM-19, criterios 3 y 4). */
export function notaDeFuerza({ actual, valor, hoy, fecha }: Plan, fuerza: Fuerza | null): Nota {
  if (actual === null || !fuerza) {
    return {
      texto: 'Aún no hay series de este ejercicio. La meta empieza a medirse con la primera.',
      tono: 'neutro',
    };
  }
  if (valor <= actual)
    return { texto: 'Ya llegas a ese peso: tu 1RM es igual o mayor.', tono: 'neutro' };
  const porMes = ritmoNecesario(actual, valor, hoy, fecha);
  const necesitas = `necesitas +${escribirNumero(porMes)} kg/mes`;
  if (fuerza.ritmo === null) {
    return {
      texto: `Para llegar ${necesitas}. Tu ritmo se sabrá con 3 sesiones en 2 semanas o más.`,
      tono: 'neutro',
    };
  }
  const vas = `vas a ${conSigno(fuerza.ritmo, '0')} kg/mes`;
  if (porMes <= fuerza.ritmo) return { texto: `Alcanzable: ${necesitas} y ${vas}.`, tono: 'bien' };
  const llegada = fechaDeLlegada(actual, valor, fuerza.ritmo, hoy);
  const cuando = llegada ? ` A tu ritmo llegarías el ${formatearPlazo(llegada, hoy)}.` : '';
  return {
    texto: `Ambiciosa: ${necesitas} y ${vas}.${cuando} Puedes guardarla igual.`,
    tono: 'atencion',
  };
}

export function notaDeConstancia(ciclos: number, maximo: number): Nota {
  if (ciclos >= maximo) return { texto: 'Es el máximo: equivale a no faltar nunca.', tono: 'bien' };
  const margen = maximo - ciclos;
  return {
    texto: `Te ${margen === 1 ? 'queda 1 ciclo' : `quedan ${margen} ciclos`} de margen.`,
    tono: 'bien',
  };
}

export const notaDeFisico = ({ actual, valor, hoy, fecha }: Plan & { actual: number }): Nota => ({
  texto: `Te toca ${cambioEnKilos(ritmoNecesario(actual, valor, hoy, fecha))} al mes. Si prefieres otro ritmo, cámbialo y la fecha se ajusta.`,
  tono: 'neutro',
});

export const NOMBRE_NIVEL: Readonly<Record<NivelConFecha['nivel'], string>> = {
  semestral: 'Semestral',
  trimestral: 'Trimestral',
  mensual: 'Mensual',
};

/** Lo de cada semana y cada día no es un número: es qué hacer. La IA lo redactará en la E31. */
export function nivelesDeCadaDia(
  tipo: TipoMeta,
  entrenosPorCiclo: number,
): readonly { readonly nivel: string; readonly texto: string }[] {
  switch (tipo) {
    case 'fuerza':
      return [
        { nivel: 'Semanal', texto: 'Cumplir tu objetivo de sesión' },
        { nivel: 'Diaria', texto: 'Tu objetivo de sesión, el día que toca' },
      ];
    case 'constancia':
      return [
        {
          nivel: 'Por ciclo',
          texto: `${entrenosPorCiclo} de ${plural(entrenosPorCiclo, 'entreno')}, hechos o recuperados`,
        },
        { nivel: 'Diaria', texto: 'El entreno del día' },
      ];
    case 'fisico':
      return [
        { nivel: 'Semanal', texto: 'Pesarte 3 mañanas' },
        { nivel: 'Cada 2 semanas', texto: 'Medir cintura y cuello' },
      ];
  }
}
