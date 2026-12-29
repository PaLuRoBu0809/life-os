import { z } from 'zod';

import { usarBase, type Fila } from '@/shared/datos';
import { fechaLocal, sumarDias } from '@/shared/fechas/momento';

import type { DiaDeCiclo, Paso } from '../domain/ciclo';
import { agruparCiclos, ciclosCompletosDesde, type CicloHecho } from '../domain/ciclos';
import { pesoEn, type MedidaDelDia } from '../domain/cuerpo';
import { medirFuerza, type Fuerza } from '../domain/fuerza';
import {
  medirMeta,
  type Camino,
  type EstadoMeta,
  type Medicion,
  type Meta,
  type Punto,
  type TipoMeta,
} from '../domain/metas';
import { armarCiclo, DIAS_PREVISTOS, leerPasos, SQL_CICLO, SQL_CICLO_DIA } from './filas';

export const SQL_METAS = `select meta_gym.*, ejercicio.nombre as ejercicio from meta_gym
  left join ejercicio on ejercicio.id = meta_gym.ejercicio_id
  where meta_gym.borrado_en is null order by meta_gym.creado_en`;

/** El mejor 1RM de cada ejercicio en cada sesión. */
export const SQL_MARCAS_DE_SESIONES = `select serie.ejercicio_id, serie.sesion_id, sesion_gym.inicio,
    max(serie.uno_rm_estimado) as valor
  from serie join sesion_gym on sesion_gym.id = serie.sesion_id
  where serie.borrado_en is null and serie.uno_rm_estimado is not null
  group by serie.ejercicio_id, serie.sesion_id order by sesion_gym.inicio`;

export const SQL_MEDIDAS = `select fecha, peso_kg as peso, cintura_cm as cintura, cuello_cm as cuello
  from medida_cuerpo where borrado_en is null order by fecha`;

export const SQL_CONFIG = 'select * from config_gym';

export type FilaDeMeta = Fila<'meta_gym'> & { readonly ejercicio: string | null };
export type FilaDeMarcaDeSesion = {
  readonly ejercicio_id: string;
  readonly sesion_id: string;
  readonly inicio: string;
  readonly valor: number;
};

export type MarcaDeSesion = Punto & { readonly sesionId: string };

const Niveles = z.array(z.object({ fecha: z.string(), valor: z.number() }));

const metaDeFila = (fila: FilaDeMeta): Meta => {
  const niveles = Niveles.safeParse(fila.niveles ? JSON.parse(fila.niveles) : []);
  return {
    id: fila.id,
    // Tipo y estado los limita Postgres con un `check`.
    tipo: fila.tipo as TipoMeta,
    estado: (fila.estado ?? 'activa') as EstadoMeta,
    ejercicioId: fila.ejercicio_id,
    inicio: fila.inicio ?? '',
    valorInicial: fila.valor_inicial,
    valor: fila.valor ?? 0,
    fecha: fila.fecha ?? '',
    enTotal: fila.incluir_en_total !== 0,
    fijos: niveles.success ? niveles.data : [],
  };
};

/** Una meta con los números de hoy. */
export type MetaMedida = Meta & {
  /** El ejercicio, en las de fuerza. */
  readonly nombre: string | null;
  /** En la unidad de la meta. `null`: aún no hay con qué medirla. */
  readonly actual: number | null;
  readonly fuerza: Fuerza | null;
  readonly camino: Camino | null;
  readonly medicion: Medicion | null;
};

export type Progreso = {
  readonly hoy: string;
  readonly metas: readonly MetaMedida[];
  /** Por ejercicio, de la más vieja a la más nueva. */
  readonly marcas: ReadonlyMap<string, readonly MarcaDeSesion[]>;
  readonly medidas: readonly MedidaDelDia[];
  readonly estatura: number | null;
  readonly recordarMedidas: boolean;
  readonly pasos: readonly Paso[];
  readonly dias: readonly DiaDeCiclo[];
  /** Los que ya empezaron, del más viejo al actual. */
  readonly ciclos: readonly CicloHecho[];
};

export type FilasDeProgreso = {
  readonly metas: readonly FilaDeMeta[];
  readonly marcas: readonly FilaDeMarcaDeSesion[];
  readonly medidas: readonly MedidaDelDia[];
  readonly config: readonly Fila<'config_gym'>[];
  readonly ciclo: readonly { readonly pasos: string | null }[];
  readonly dias: readonly Fila<'ciclo_dia'>[];
};

type ParaMedir = Pick<Progreso, 'hoy' | 'marcas' | 'medidas' | 'ciclos'>;

function medir(meta: Meta, nombre: string | null, datos: ParaMedir): MetaMedida {
  const { hoy, marcas, medidas, ciclos } = datos;
  const sesiones = marcas.get(meta.ejercicioId ?? '') ?? [];
  const fuerza = medirFuerza(sesiones, hoy);
  const actualDe: Readonly<Record<TipoMeta, () => number | null>> = {
    fuerza: () => fuerza?.actual ?? null,
    // Lo que ya llevaba al reanudarla cuenta.
    constancia: () => (meta.valorInicial ?? 0) + ciclosCompletosDesde(ciclos, meta.inicio),
    fisico: () => pesoEn(medidas, hoy),
  };
  const actual = actualDe[meta.tipo]();
  // Si se creó sin historial, empieza en la primera marca que hubo después.
  const inicial =
    meta.valorInicial ?? sesiones.find(({ fecha }) => fecha >= meta.inicio)?.valor ?? actual;
  const camino =
    inicial === null
      ? null
      : {
          inicio: { fecha: meta.inicio, valor: inicial },
          fijos: meta.fijos,
          fin: { fecha: meta.fecha, valor: meta.valor },
        };
  return {
    ...meta,
    nombre,
    actual,
    fuerza,
    camino,
    medicion: camino && actual !== null ? medirMeta(meta.tipo, camino, actual, hoy) : null,
  };
}

export function armarProgreso(filas: FilasDeProgreso, hoy: string): Progreso {
  const marcas = new Map<string, MarcaDeSesion[]>();
  for (const { ejercicio_id, sesion_id, inicio, valor } of filas.marcas) {
    const punto = { fecha: fechaLocal(new Date(inicio)), valor, sesionId: sesion_id };
    marcas.set(ejercicio_id, [...(marcas.get(ejercicio_id) ?? []), punto]);
  }
  const texto = filas.ciclo[0]?.pasos;
  // Hasta donde termine el ciclo de hoy: uno está completo si sus entrenos se hicieron, aunque falten descansos.
  const porDelante = Math.max(DIAS_PREVISTOS, leerPasos(texto).length);
  const { pasos, dias } = armarCiclo(texto, filas.dias, sumarDias(hoy, porDelante));
  const ciclos = agruparCiclos(dias, hoy).filter((ciclo) => (ciclo.dias[0]?.fecha ?? hoy) <= hoy);
  const [config] = filas.config;
  const datos = { hoy, marcas, medidas: filas.medidas, ciclos };
  return {
    ...datos,
    pasos,
    dias,
    estatura: config?.estatura_cm ?? null,
    recordarMedidas: config?.recordar_medidas !== 0,
    metas: filas.metas.map((fila) => medir(metaDeFila(fila), fila.ejercicio, datos)),
  };
}

/** Para una acción. En pantalla, `useProgreso`. */
export async function leerProgreso(hoy: string): Promise<Progreso> {
  const { base } = usarBase();
  return armarProgreso(
    {
      metas: await base.getAll<FilaDeMeta>(SQL_METAS),
      marcas: await base.getAll<FilaDeMarcaDeSesion>(SQL_MARCAS_DE_SESIONES),
      medidas: await base.getAll<MedidaDelDia>(SQL_MEDIDAS),
      config: await base.getAll<Fila<'config_gym'>>(SQL_CONFIG),
      ciclo: await base.getAll<{ pasos: string | null }>(SQL_CICLO),
      dias: await base.getAll<Fila<'ciclo_dia'>>(SQL_CICLO_DIA),
    },
    hoy,
  );
}

// —— Volumen por ciclo ——

export const SQL_SERIES_DESDE = `select serie.sesion_id, serie.ejercicio_id, serie.peso_kg, serie.reps, serie.rir,
    sesion_gym.rutina_id, sesion_gym.inicio, ejercicio.nombre, ejercicio.grupo_principal, ejercicio.grupo_secundario
  from serie join sesion_gym on sesion_gym.id = serie.sesion_id
  join ejercicio on ejercicio.id = serie.ejercicio_id
  where serie.borrado_en is null and sesion_gym.inicio >= ? order by sesion_gym.inicio, serie.hecha_en`;

/** Los músculos que trabajan las rutinas. */
export const SQL_GRUPOS = `select distinct ejercicio.grupo_principal as grupo from rutina_ejercicio
  join ejercicio on ejercicio.id = rutina_ejercicio.ejercicio_id
  join rutina on rutina.id = rutina_ejercicio.rutina_id
  where rutina_ejercicio.borrado_en is null and rutina.borrado_en is null`;

export type FilaDeSerieDeCiclo = {
  readonly sesion_id: string;
  readonly ejercicio_id: string;
  readonly peso_kg: number;
  readonly reps: number;
  readonly rir: number;
  readonly rutina_id: string | null;
  readonly inicio: string;
  readonly nombre: string;
  readonly grupo_principal: string;
  readonly grupo_secundario: string | null;
};
