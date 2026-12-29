import { leerAreasActivas } from '@/features/ajustes';
import { guardarFila, idDeAviso, usarBase } from '@/shared/datos';
import { formatearPlazo } from '@/shared/fechas/fecha-corta';
import { fechaLocal } from '@/shared/fechas/momento';
import { ahoraMismo } from '@/shared/fechas/usar-ahora';
import { escribirNumero } from '@/shared/numeros/numero';

import { UMBRAL_SUGERIDO } from '../domain/calculos';
import { NOMBRE_GRUPO, type Grupo } from '../domain/ejercicio';
import { SESIONES_PARA_ESTANCARSE, sesionesSinSubir } from '../domain/fuerza';
import type { TipoMeta } from '../domain/metas';
import { contarPorGrupo } from '../domain/volumen';
import {
  leerProgreso,
  SQL_GRUPOS,
  SQL_SERIES_DESDE,
  type FilaDeSerieDeCiclo,
  type MetaMedida,
  type Progreso,
} from './filas-progreso';
import { armarVolumen, desdeCuando } from './volumen-de-ciclos';

type Aviso = {
  /** Con la misma clave no se repite. */
  readonly clave: string;
  readonly grupo: 'para_actuar' | 'logros';
  readonly tipo: string;
  readonly texto: string;
  readonly ruta: string;
};

const UNIDAD: Readonly<Record<TipoMeta, string>> = {
  fuerza: 'kg',
  constancia: 'ciclos completos',
  fisico: 'kg de peso',
};
const nombrar = ({ tipo, nombre, valor }: MetaMedida): string =>
  `${nombre ? `${nombre}, ` : ''}${escribirNumero(valor)} ${UNIDAD[tipo]}`;

function avisosDeMetas({ metas, hoy }: Progreso): readonly Aviso[] {
  return metas.flatMap((meta): readonly Aviso[] => {
    const { id, estado, medicion, actual, fecha } = meta;
    if (estado !== 'activa' || !medicion || actual === null) return [];
    const ruta = '/gimnasio?pestana=metas';
    if (medicion.comoVa === 'cumplida') {
      const texto = `Lograste tu meta: ${nombrar(meta)}.`;
      return [{ clave: `meta-lograda:${id}`, grupo: 'logros', tipo: 'meta_lograda', texto, ruta }];
    }
    if (medicion.comoVa !== 'en_riesgo' && medicion.comoVa !== 'atrasada') return [];
    return [
      {
        // Una vez al mes: repetirlo en cada sesión sería ruido.
        clave: `meta-en-riesgo:${id}:${hoy.slice(0, 7)}`,
        grupo: 'para_actuar',
        tipo: 'meta_en_riesgo',
        texto: `Tu meta (${nombrar(meta)} al ${formatearPlazo(fecha, hoy)}) va en ${escribirNumero(actual)}; hoy esperabas ${escribirNumero(medicion.esperado)}. Puedes ajustar el plan o la fecha.`,
        ruta,
      },
    ];
  });
}

async function avisosDeEstancados({ marcas, hoy }: Progreso): Promise<readonly Aviso[]> {
  const estancados = [...marcas].filter(
    ([, sesiones]) => sesionesSinSubir(sesiones, hoy) >= SESIONES_PARA_ESTANCARSE,
  );
  if (estancados.length === 0) return [];
  const ejercicios = await usarBase().base.getAll<{ id: string; nombre: string }>(
    'select id, nombre from ejercicio where borrado_en is null',
  );
  return estancados.flatMap(([id, sesiones]) => {
    const nombre = ejercicios.find((ejercicio) => ejercicio.id === id)?.nombre;
    const cuantas = sesionesSinSubir(sesiones, hoy);
    const mejor = sesiones[sesiones.length - 1 - cuantas];
    if (!nombre || !mejor) return [];
    return [
      {
        clave: `estancado:${id}:${mejor.sesionId}`,
        grupo: 'para_actuar',
        tipo: 'ejercicio_estancado',
        texto: `${nombre} lleva ${cuantas} sesiones sin subir de ${escribirNumero(mejor.valor)} kg de 1RM. Prueba otro peso, más descanso o más repeticiones.`,
        ruta: `/gimnasio/ejercicio/${id}`,
      },
    ];
  });
}

const enLista = (nombres: readonly string[]): string =>
  nombres.length > 1
    ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`
    : (nombres[0] ?? '');

/** Solo del último ciclo que se terminó: a medio ciclo todos irían cortos. */
async function avisosDeVolumen({ ciclos, hoy }: Progreso): Promise<readonly Aviso[]> {
  const terminados = ciclos.filter(({ terminado, entrenos }) => terminado && entrenos.length > 0);
  const { base } = usarBase();
  const ultimo = armarVolumen(
    terminados,
    await base.getAll<FilaDeSerieDeCiclo>(SQL_SERIES_DESDE, [desdeCuando(terminados, hoy)]),
  ).at(-1);
  if (!ultimo || ultimo.series.length === 0) return [];
  const config = await base.getOptional<{ umbral_rir: number | null }>(
    'select umbral_rir from config_gym',
  );
  const trabajados = await base.getAll<{ grupo: Grupo }>(SQL_GRUPOS);
  const bajos = contarPorGrupo(
    ultimo.series,
    config?.umbral_rir ?? UMBRAL_SUGERIDO,
    trabajados.map(({ grupo }) => grupo),
  ).filter(({ bajo }) => bajo);
  if (bajos.length === 0) return [];
  const { vuelta, dias } = ultimo.ciclo;
  return [
    {
      clave: `volumen-bajo:${vuelta}:${dias[0]?.fecha}`,
      grupo: 'para_actuar',
      tipo: 'volumen_bajo',
      texto: `En tu ciclo ${vuelta}, ${enLista(bajos.map(({ grupo }) => NOMBRE_GRUPO[grupo].toLowerCase()))} ${bajos.length === 1 ? 'hizo' : 'hicieron'} menos de la mitad de series efectivas que los demás.`,
      ruta: '/gimnasio/volumen',
    },
  ];
}

/**
 * Deja en la bandeja, sin sonar, lo que conviene saber (HU-GYM-26, criterio 2). Repetirlo no duplica nada, y un
 * aviso ya visto no vuelve.
 */
export async function avisarProgreso(): Promise<void> {
  if (!(await leerAreasActivas()).includes('gimnasio')) return;
  const progreso = await leerProgreso(fechaLocal(ahoraMismo()));
  const avisos = [
    ...avisosDeMetas(progreso),
    ...(await avisosDeEstancados(progreso)),
    ...(await avisosDeVolumen(progreso)),
  ];
  const { base, dueno } = usarBase();
  for (const { clave, ...aviso } of avisos) {
    const id = idDeAviso(dueno, clave);
    if (await base.getOptional('select id from aviso where id = ?', [id])) continue;
    await guardarFila('aviso', id, aviso);
  }
}
