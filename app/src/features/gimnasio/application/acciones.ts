import { z } from 'zod';

import { cambiarObjeto, leerBloquesDelDia, quitarBloque } from '@/features/hoy';
import { borrarFila, guardarFila, idPorFecha, nuevoId, usarBase } from '@/shared/datos';
import { fechaLocal } from '@/shared/fechas/momento';
import { ahoraMismo } from '@/shared/fechas/usar-ahora';

import {
  diaEn,
  ESTADOS_CICLO_DIA,
  proximaPosicion,
  quitarRutina,
  type DiaDeCiclo,
  type Paso,
} from '../domain/ciclo';
import { DESCANSO, GRUPOS, INCREMENTO_MAXIMO, SERIES } from '../domain/ejercicio';
import { FASES, RANGOS, type Medida } from '../domain/fisico';
import {
  OPCIONES_DE_FALTA,
  planearFalta,
  porDecidir,
  type CualFalta,
  type OpcionDeFalta,
} from '../domain/faltas';
import { avisarProgreso } from './avisos-progreso';
import { leerCiclo, leerCicloCompleto, type Ciclo } from './filas';

const hoy = (): string => fechaLocal(ahoraMismo());

// —— Datos de partida ——

const medida = (cual: Medida) =>
  z.number().min(RANGOS[cual].minimo).max(RANGOS[cual].maximo).optional();
const EsquemaDeDatos = z.strictObject({
  estatura: medida('estatura'),
  peso: medida('peso'),
  cintura: medida('cintura'),
  cuello: medida('cuello'),
  fase: z.enum(FASES).optional(),
});

/** Guarda solo lo que llega. Las medidas y la fase rigen desde hoy; lo anterior queda en el historial (HU-GYM-02). */
export async function guardarDatos(datos: z.input<typeof EsquemaDeDatos>): Promise<void> {
  const { estatura, peso, cintura, cuello, fase } = EsquemaDeDatos.parse(datos);
  const { dueno } = usarBase();
  const fecha = hoy();
  if (estatura !== undefined) await guardarFila('config_gym', dueno, { estatura_cm: estatura });
  if (peso !== undefined || cintura !== undefined || cuello !== undefined) {
    await guardarFila('medida_cuerpo', idPorFecha('medida_cuerpo', dueno, fecha), {
      fecha,
      ...(peso !== undefined && { peso_kg: peso }),
      ...(cintura !== undefined && { cintura_cm: cintura }),
      ...(cuello !== undefined && { cuello_cm: cuello }),
    });
  }
  if (fase) await guardarFila('fase_gym', idPorFecha('fase_gym', dueno, fecha), { fecha, fase });
  // Una medida puede cumplir la meta de peso. Si falla, se intenta de nuevo al abrir la app otro día.
  await avisarProgreso().catch(() => undefined);
}

export const cerrarAsistente = (): Promise<void> =>
  guardarFila('config_gym', usarBase().dueno, { asistente_cerrado: 1 });

/** RIR máximo para que una serie cuente como efectiva (HU-GYM-26, criterio 5). */
export const cambiarUmbral = (umbral: number): Promise<void> =>
  guardarFila('config_gym', usarBase().dueno, {
    umbral_rir: z.int().min(1).max(4).parse(umbral),
  });

// —— Ejercicios y rutinas ——

const EsquemaDeEjercicio = z
  .strictObject({
    nombre: z.string().trim().min(1).max(60),
    grupo: z.enum(GRUPOS),
    secundario: z.enum(GRUPOS).nullable(),
    descanso: z.int().min(DESCANSO.minimo).max(DESCANSO.maximo),
    vibrar: z.boolean(),
    incremento: z.number().positive().max(INCREMENTO_MAXIMO),
  })
  .refine(({ grupo, secundario }) => grupo !== secundario);
export type DatosDeEjercicio = z.input<typeof EsquemaDeEjercicio>;

/** Crea el ejercicio o cambia el que ya existe, en todas sus rutinas a la vez (HU-GYM-04). */
export async function guardarEjercicio(
  datos: DatosDeEjercicio,
  id: string = nuevoId(),
): Promise<string> {
  const { nombre, grupo, secundario, descanso, vibrar, incremento } =
    EsquemaDeEjercicio.parse(datos);
  await guardarFila('ejercicio', id, {
    nombre,
    grupo_principal: grupo,
    grupo_secundario: secundario,
    descanso_seg: descanso,
    vibrar_descanso: vibrar ? 1 : 0,
    incremento_kg: incremento,
  });
  return id;
}

const NombreDeRutina = z.string().trim().min(1).max(40);
const EsquemaDeRutina = z.strictObject({
  nombre: NombreDeRutina,
  ejercicios: z.array(
    z.strictObject({ id: z.uuid(), series: z.int().min(SERIES.minimo).max(SERIES.maximo) }),
  ),
});

async function crearRutina(nombre: string): Promise<string> {
  const usados = await usarBase().base.getAll<{ color: number | null }>(
    'select color from rutina where borrado_en is null',
  );
  let color = 0;
  while (usados.some((otra) => otra.color === color)) color += 1;
  const id = nuevoId();
  await guardarFila('rutina', id, { nombre: NombreDeRutina.parse(nombre), color });
  return id;
}

/** Guarda la plantilla completa. Las sesiones pasadas no cambian: tienen su propia copia (HU-GYM-03). */
export async function guardarRutina(
  datos: z.input<typeof EsquemaDeRutina>,
  id?: string,
): Promise<string> {
  const { nombre, ejercicios } = EsquemaDeRutina.parse(datos);
  if (id) await guardarFila('rutina', id, { nombre });
  const rutina = id ?? (await crearRutina(nombre));
  const antes = await usarBase().base.getAll<{
    id: string;
    ejercicio_id: string;
    orden: number;
    series: number;
  }>('select * from rutina_ejercicio where rutina_id = ? and borrado_en is null', [rutina]);
  for (const fila of antes) {
    if (!ejercicios.some((ejercicio) => ejercicio.id === fila.ejercicio_id)) {
      await borrarFila('rutina_ejercicio', fila.id);
    }
  }
  for (const [i, ejercicio] of ejercicios.entries()) {
    const orden = i + 1;
    const fila = antes.find(({ ejercicio_id }) => ejercicio_id === ejercicio.id);
    if (fila?.orden === orden && fila.series === ejercicio.series) continue;
    await guardarFila('rutina_ejercicio', fila?.id ?? nuevoId(), {
      rutina_id: rutina,
      ejercicio_id: ejercicio.id,
      orden,
      series: ejercicio.series,
    });
  }
  return rutina;
}

/** La saca del ciclo y conserva los ejercicios con su historial (HU-GYM-03, criterio 4). */
export async function borrarRutina(id: string): Promise<void> {
  const fecha = hoy();
  const ciclo = await leerCiclo(fecha);
  const dia = ciclo.dias.at(-1);
  if (ciclo.pasos.includes(id)) {
    const { pasos, orden } = quitarRutina(ciclo.pasos, dia?.orden ?? 1, id);
    await fijarPasado(ciclo, fecha);
    await escribirPasos(pasos);
    if (dia && pasos.length > 0) {
      await fijarHoy({ ...diaEn(pasos, fecha, { vuelta: dia.vuelta, orden }), ...siYaSeHizo(dia) });
    }
  }
  const filas = await usarBase().base.getAll<{ id: string }>(
    'select id from rutina_ejercicio where rutina_id = ? and borrado_en is null',
    [id],
  );
  for (const fila of filas) await borrarFila('rutina_ejercicio', fila.id);
  await borrarFila('rutina', id);
}

// —— Ciclo ——

const escribirPasos = (pasos: readonly Paso[]): Promise<void> =>
  guardarFila('ciclo', usarBase().dueno, { pasos: JSON.stringify(pasos) });

export async function fijarDia(dia: DiaDeCiclo): Promise<void> {
  const { dueno } = usarBase();
  await guardarFila('ciclo_dia', idPorFecha('ciclo_dia', dueno, dia.fecha), {
    fecha: dia.fecha,
    vuelta: dia.vuelta,
    orden: dia.orden,
    total: dia.total,
    rutina_id: dia.rutinaId,
    estado: z.enum(ESTADOS_CICLO_DIA).parse(dia.estado),
    recupera: dia.recupera,
  });
}

const siYaSeHizo = ({ estado, rutinaId, recupera }: DiaDeCiclo) =>
  estado === 'hecho' ? { estado, rutinaId, recupera } : {};

/** Antes de cambiar los pasos, los días que ya pasaron se guardan como fueron. */
async function fijarPasado({ dias }: Ciclo, fecha: string): Promise<void> {
  const filas = await usarBase().base.getAll<{ fecha: string }>('select fecha from ciclo_dia');
  const fijados = new Set(filas.map((fila) => fila.fecha));
  for (const dia of dias) {
    if (dia.fecha < fecha && !fijados.has(dia.fecha)) await fijarDia(dia);
  }
}

/** Fija lo que toca hoy y, si el entreno ya está en el calendario, le cambia la rutina o lo quita. */
async function fijarHoy(dia: DiaDeCiclo): Promise<void> {
  await fijarDia(dia);
  const bloques = (await leerBloquesDelDia(dia.fecha)).filter(
    ({ estado, objetoTipo }) => estado === 'planeado' && objetoTipo === 'rutina',
  );
  if (bloques.length === 0) return;
  const rutina =
    dia.rutinaId &&
    (await usarBase().base.getOptional<{ nombre: string }>(
      'select nombre from rutina where id = ?',
      [dia.rutinaId],
    ));
  for (const { id, objetoId } of bloques) {
    if (!dia.rutinaId || !rutina) await quitarBloque(id);
    else if (objetoId !== dia.rutinaId) {
      await cambiarObjeto(id, { tipo: 'rutina', id: dia.rutinaId, titulo: rutina.nombre });
    }
  }
}

const EsquemaDeCiclo = z
  .strictObject({
    pasos: z.array(z.uuid().nullable()).min(1).max(60),
    /** `null`: aún no dice en qué paso va. */
    empiezaEn: z.int().min(1).nullable(),
  })
  .refine(({ pasos, empiezaEn }) => (empiezaEn ?? 1) <= pasos.length);

/** Guarda los pasos y en cuál se está hoy; desde ahí se proyecta (HU-GYM-06). */
export async function guardarCiclo(datos: z.input<typeof EsquemaDeCiclo>): Promise<void> {
  const { pasos, empiezaEn } = EsquemaDeCiclo.parse(datos);
  const fecha = hoy();
  const antes = await leerCiclo(fecha);
  const iguales = JSON.stringify(antes.pasos) === JSON.stringify(pasos);
  const dia = antes.dias.find((otro) => otro.fecha === fecha);
  const orden = empiezaEn ?? (dia ? Math.min(dia.orden, pasos.length) : null);
  if (iguales && (orden === null || dia?.orden === orden)) return;

  await fijarPasado(antes, fecha);
  await escribirPasos(pasos);
  if (orden === null) return;
  const ayer = antes.dias.findLast((otro) => otro.fecha < fecha);
  await fijarHoy({
    ...diaEn(pasos, fecha, { vuelta: vueltaNueva(ayer, dia, iguales, orden), orden }),
    ...(dia && siYaSeHizo(dia)),
  });
}

/** Rehacer el ciclo o volver atrás empieza una vuelta nueva: la anterior queda como iba. */
function vueltaNueva(
  ayer: DiaDeCiclo | undefined,
  dia: DiaDeCiclo | undefined,
  iguales: boolean,
  orden: number,
): number {
  if (!ayer) return 1;
  if (iguales && dia && dia.vuelta > ayer.vuelta) return dia.vuelta;
  return iguales && orden > ayer.orden ? ayer.vuelta : ayer.vuelta + 1;
}

/** Hacer hoy otra cosa: solo por hoy o siguiendo el ciclo desde ahí (HU-GYM-08). */
export async function cambiarLoDeHoy(
  rutinaId: Paso,
  como: 'solo_hoy' | 'desde_aqui',
): Promise<void> {
  const fecha = hoy();
  const { pasos, dias } = await leerCiclo(fecha);
  const dia = dias.at(-1);
  if (dia?.fecha !== fecha || dia.estado === 'hecho') return;
  if (como === 'solo_hoy') return fijarHoy({ ...dia, rutinaId });
  const posicion = proximaPosicion(pasos, dia, rutinaId);
  if (posicion) await fijarHoy(diaEn(pasos, fecha, posicion));
}

/** Aplica lo que se decidió sobre un entreno que no se hizo (HU-GYM-17), o sobre el de hoy al quitarlo. */
export async function resolverFalta(cual: CualFalta, opcion: OpcionDeFalta): Promise<void> {
  const fecha = hoy();
  const { pasos, dias } = await leerCicloCompleto(fecha);
  const decidir = porDecidir(cual, pasos, dias, fecha);
  const plan =
    decidir &&
    planearFalta(
      z.enum(OPCIONES_DE_FALTA).parse(opcion),
      pasos,
      decidir.faltas,
      decidir.siguientes,
    );
  if (!plan) return;
  for (const dia of plan.pasados) await fijarDia(dia);
  for (const dia of plan.fijados) await (dia.fecha === fecha ? fijarHoy(dia) : fijarDia(dia));
  if (cual === 'antes') return;
  for (const { id, estado, objetoTipo } of await leerBloquesDelDia(fecha)) {
    if (estado === 'planeado' && objetoTipo === 'rutina') await quitarBloque(id);
  }
}

const EsquemaDePrimerCiclo = z
  .strictObject({
    pasos: z.array(NombreDeRutina.nullable()).min(1).max(60),
    empiezaEn: z.int().min(1),
  })
  .refine(({ pasos, empiezaEn }) => empiezaEn <= pasos.length);

/** El ciclo del primer uso: rutinas solo con nombre; el mismo nombre es la misma rutina (HU-AJU-07). */
export async function guardarPrimerCiclo(
  datos: z.input<typeof EsquemaDePrimerCiclo>,
): Promise<void> {
  const { pasos, empiezaEn } = EsquemaDePrimerCiclo.parse(datos);
  const filas = await usarBase().base.getAll<{ id: string; nombre: string }>(
    'select id, nombre from rutina where borrado_en is null',
  );
  const ids = new Map(filas.map(({ id, nombre }) => [nombre.toLowerCase(), id]));
  const conId: Paso[] = [];
  for (const nombre of pasos) {
    if (nombre === null) {
      conId.push(null);
      continue;
    }
    const clave = nombre.toLowerCase();
    const id = ids.get(clave) ?? (await crearRutina(nombre));
    ids.set(clave, id);
    conId.push(id);
  }
  await guardarCiclo({ pasos: conId, empiezaEn });
}
