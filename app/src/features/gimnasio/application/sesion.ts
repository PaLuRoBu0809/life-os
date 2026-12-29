import { z } from 'zod';

import { mostrarDescanso, quitarDescanso } from '@/features/avisos';
import {
  cerrarBloque,
  crearBloque,
  devolverBloque,
  leerBloque,
  leerBloquesDelDia,
  leerUltimosBloques,
  cambiarObjeto,
  estaAbierto,
  ponerEnCurso,
} from '@/features/hoy';
import {
  borrarFila,
  guardarFila,
  idDeEjercicioDeSesion,
  idDeRecord,
  idDeSesion,
  nuevoId,
  restaurarFila,
  usarBase,
} from '@/shared/datos';
import { fechaLocal, formatearHora, minutoDelDia } from '@/shared/fechas/momento';
import { ahoraMismo } from '@/shared/fechas/usar-ahora';
import { aUnDecimal, escribirNumero } from '@/shared/numeros/numero';

import { estimarUnoRm, LIMITES, type Marca } from '../domain/calculos';
import { costumbre } from '../domain/costumbre';
import { formatearDescanso, SERIES } from '../domain/ejercicio';
import { medirFuerza } from '../domain/fuerza';
import {
  buscarRecord,
  finDeSesion,
  medirDescanso,
  mejorMarca,
  resumirSesion,
  type EjercicioEnSesion,
} from '../domain/sesion';
import { fijarDia, guardarRutina } from './acciones';
import { avisarProgreso } from './avisos-progreso';
import { ENTRENOS_QUE_MIRA, leerCiclo } from './filas';
import { leerProgreso, type Progreso } from './filas-progreso';
import { leerSesion, type Sesion } from './filas-sesion';

const EsquemaDeMarca = z.strictObject({
  peso: z.number().min(LIMITES.peso.minimo).max(LIMITES.peso.maximo),
  reps: z.int().min(LIMITES.reps.minimo).max(LIMITES.reps.maximo),
  rir: z.int().min(LIMITES.rir.minimo).max(LIMITES.rir.maximo),
});

// —— Empezar ——

/** Lo que se dejó la última vez que se hizo ese ejercicio, en cualquier rutina (HU-GYM-14, criterio 3). */
async function leerObjetivo(ejercicioId: string, sesionId: string) {
  const fila = await usarBase().base.getOptional<{
    proximo_peso_kg: number | null;
    proximo_reps: number | null;
    proximo_rir: number | null;
  }>(
    `select uno.* from sesion_ejercicio uno join sesion_gym on sesion_gym.id = uno.sesion_id
      where uno.ejercicio_id = ? and uno.sesion_id <> ? and exists (
        select 1 from serie where serie.sesion_id = uno.sesion_id
        and serie.ejercicio_id = uno.ejercicio_id and serie.borrado_en is null)
      order by sesion_gym.inicio desc limit 1`,
    [ejercicioId, sesionId],
  );
  return {
    objetivo_peso_kg: fila?.proximo_peso_kg ?? null,
    objetivo_reps: fila?.proximo_reps ?? null,
    objetivo_rir: fila?.proximo_rir ?? null,
  };
}

async function ponerEjercicio(
  sesionId: string,
  ejercicioId: string,
  orden: number,
  series: number,
): Promise<void> {
  const id = idDeEjercicioDeSesion(sesionId, ejercicioId);
  await restaurarFila('sesion_ejercicio', id);
  await guardarFila('sesion_ejercicio', id, {
    sesion_id: sesionId,
    ejercicio_id: ejercicioId,
    orden,
    series,
    terminado: 0,
    ...(await leerObjetivo(ejercicioId, sesionId)),
  });
}

/**
 * Empieza el entreno de un bloque con una copia de la rutina (HU-GYM-10). Si ya hay series, sigue donde iba.
 * El bloque pasa a `en_curso` al final: si la app se cierra a la mitad, volver a tocar Empezar lo completa.
 */
export async function empezarSesion(bloqueId: string, rutinaId: string): Promise<void> {
  const bloque = await leerBloque(bloqueId);
  if (!bloque) return;
  const antes = await leerSesion(bloqueId);
  if (antes?.ejercicios.some(({ series }) => series.length > 0)) return ponerEnCurso(bloqueId);

  const { base } = usarBase();
  const rutina = await base.getOptional<{ nombre: string }>(
    'select nombre from rutina where id = ? and borrado_en is null',
    [rutinaId],
  );
  if (!rutina) return;
  if (bloque.objetoId !== rutinaId) {
    await cambiarObjeto(bloqueId, { tipo: 'rutina', id: rutinaId, titulo: rutina.nombre });
  }
  const sesionId = idDeSesion(bloqueId);
  await guardarFila('sesion_gym', sesionId, {
    bloque_id: bloqueId,
    rutina_id: rutinaId,
    inicio: ahoraMismo().toISOString(),
    fin: null,
  });
  const deLaRutina = await base.getAll<{ ejercicio_id: string; series: number }>(
    'select ejercicio_id, series from rutina_ejercicio where rutina_id = ? and borrado_en is null order by orden',
    [rutinaId],
  );
  for (const { ejercicio } of antes?.ejercicios ?? []) {
    if (!deLaRutina.some(({ ejercicio_id }) => ejercicio_id === ejercicio.id)) {
      await borrarFila('sesion_ejercicio', idDeEjercicioDeSesion(sesionId, ejercicio.id));
    }
  }
  for (const [i, { ejercicio_id, series }] of deLaRutina.entries()) {
    await ponerEjercicio(sesionId, ejercicio_id, i + 1, series);
  }
  await ponerEnCurso(bloqueId);
}

/** Empieza lo que toca hoy en el ciclo. Usa su bloque o, si no hay, crea uno desde ahora. Devuelve el bloque. */
export async function empezarLoDeHoy(): Promise<string | null> {
  const ahora = ahoraMismo();
  const fecha = fechaLocal(ahora);
  const dia = (await leerCiclo(fecha)).dias.at(-1);
  if (dia?.fecha !== fecha || !dia.rutinaId) return null;
  const { rutinaId } = dia;
  const planeado = (await leerBloquesDelDia(fecha)).find(
    ({ estado, objetoId }) => estaAbierto(estado) && objetoId === rutinaId,
  );
  const inicio = minutoDelDia(ahora);
  const { minutos } = costumbre(await leerUltimosBloques('gimnasio', ENTRENOS_QUE_MIRA));
  const bloqueId =
    planeado?.id ??
    (await crearBloque({
      fecha,
      area: 'gimnasio',
      tramo: { inicio, fin: inicio + minutos },
    }));
  await empezarSesion(bloqueId, rutinaId);
  return bloqueId;
}

export async function agregarSoloPorHoy(
  bloqueId: string,
  ejercicioId: string,
  series: number,
): Promise<void> {
  const cuantas = z.int().min(SERIES.minimo).max(SERIES.maximo).parse(series);
  const filas = await usarBase().base.getAll<{ orden: number }>(
    'select orden from sesion_ejercicio where sesion_id = ?',
    [idDeSesion(bloqueId)],
  );
  const orden = Math.max(0, ...filas.map((fila) => fila.orden)) + 1;
  await ponerEjercicio(idDeSesion(bloqueId), ejercicioId, orden, cuantas);
}

/** Solo si aún no tiene series: lo registrado no se pierde. */
export async function quitarSoloPorHoy(bloqueId: string, ejercicioId: string): Promise<void> {
  const uno = (await leerSesion(bloqueId))?.ejercicios.find(
    ({ ejercicio }) => ejercicio.id === ejercicioId,
  );
  if (!uno || uno.series.length > 0) return;
  await borrarFila('sesion_ejercicio', idDeEjercicioDeSesion(idDeSesion(bloqueId), ejercicioId));
}

// —— Series ——

const columnasDe = (marca: Marca) => ({
  peso_kg: marca.peso,
  reps: marca.reps,
  rir: marca.rir,
  uno_rm_estimado: estimarUnoRm(marca),
});

const ultimaSerie = ({ ejercicios }: Sesion) =>
  ejercicios
    .flatMap(({ series }) => series)
    .reduce<EjercicioEnSesion['series'][number] | null>(
      (ultima, serie) => (ultima && ultima.hechaEn > serie.hechaEn ? ultima : serie),
      null,
    );

/** Guarda la serie, anota cuánto se descansó antes de ella y arranca el descanso (HU-GYM-11 y 13). */
export async function guardarSerie(
  bloqueId: string,
  ejercicioId: string,
  datos: Marca,
): Promise<void> {
  const marca = EsquemaDeMarca.parse(datos);
  const sesion = await leerSesion(bloqueId);
  const uno = sesion?.ejercicios.find(({ ejercicio }) => ejercicio.id === ejercicioId);
  if (!sesion || !uno) return;
  const ahora = ahoraMismo();
  const anterior = ultimaSerie(sesion);
  await guardarFila('serie', nuevoId(), {
    sesion_id: sesion.id,
    ejercicio_id: ejercicioId,
    hecha_en: ahora.toISOString(),
    ...columnasDe(marca),
  });
  if (anterior) {
    await guardarFila('serie', anterior.id, {
      descanso_seg: medirDescanso(anterior.hechaEn, ahora),
    });
  }
  avisarDescanso(sesion, uno, ahora);
}

function avisarDescanso(
  sesion: Sesion,
  { ejercicio, previstas, series }: EjercicioEnSesion,
  desde: Date,
) {
  const { descanso, vibrar, nombre } = ejercicio;
  const siguiente = series.length + 2;
  // Sin permiso o si falla, el cronómetro de la pantalla sigue igual.
  mostrarDescanso({
    bloqueId: sesion.bloqueId,
    titulo: `${sesion.rutina ?? 'Entreno'} en curso`,
    texto: `Descansas desde las ${formatearHora(desde)} · objetivo ${formatearDescanso(descanso)}`,
    alCumplir: vibrar
      ? {
          momento: new Date(desde.getTime() + descanso * 1000),
          texto:
            siguiente <= previstas
              ? `Sigue la serie ${siguiente} de ${nombre}`
              : `Ya descansaste ${formatearDescanso(descanso)}`,
        }
      : null,
  }).catch(() => undefined);
}

export const corregirSerie = (id: string, datos: Marca): Promise<void> =>
  guardarFila('serie', id, columnasDe(EsquemaDeMarca.parse(datos)));

export async function borrarSerie(bloqueId: string, id: string): Promise<void> {
  const antes = await leerSesion(bloqueId);
  await borrarFila('serie', id);
  if (!antes || ultimaSerie(antes)?.id !== id) return;
  // La que ahora es la última vuelve a estar en descanso.
  const sesion = await leerSesion(bloqueId);
  const ultima = sesion && ultimaSerie(sesion);
  if (ultima) await guardarFila('serie', ultima.id, { descanso_seg: null });
  quitarDescanso().catch(() => undefined);
}

/** Cierra el ejercicio y deja qué intentar la próxima vez. `null`: vacío, se precargará lo de hoy (HU-GYM-14). */
export async function terminarEjercicio(
  bloqueId: string,
  ejercicioId: string,
  proximo: Marca | null,
): Promise<void> {
  const marca = proximo && EsquemaDeMarca.parse(proximo);
  await guardarFila('sesion_ejercicio', idDeEjercicioDeSesion(idDeSesion(bloqueId), ejercicioId), {
    terminado: 1,
    proximo_peso_kg: marca?.peso ?? null,
    proximo_reps: marca?.reps ?? null,
    proximo_rir: marca?.rir ?? null,
  });
}

// —— Terminar ——

const MS_MINUTO = 60_000;

/** "meta de Remo: 61,4 de 70 kg (+1,5)": cuánto avanzó cada meta con esta sesión (HU-GYM-25, criterio 3). */
function contarMetas({ id, ejercicios }: Sesion, { metas, marcas, hoy }: Progreso) {
  return metas.flatMap((meta) => {
    const { tipo, estado, ejercicioId, nombre, actual, valor } = meta;
    if (estado !== 'activa' || actual === null) return [];
    if (tipo === 'constancia') return [`${actual} de ${valor} ciclos completos`];
    if (tipo !== 'fuerza' || !ejercicios.some((uno) => uno.ejercicio.id === ejercicioId)) return [];
    const sinEsta = (marcas.get(ejercicioId ?? '') ?? []).filter(({ sesionId }) => sesionId !== id);
    const antes = medirFuerza(sinEsta, hoy)?.actual;
    const subio = antes === undefined ? 0 : aUnDecimal(actual - antes);
    return [
      `meta de ${nombre}: ${escribirNumero(actual)} de ${escribirNumero(valor)} kg${subio > 0 ? ` (+${escribirNumero(subio)})` : ''}`,
    ];
  });
}

/** "2 de 3 ejercicios · 7 series · récord en Remo, 61,4 kg", para el resumen de la noche (HU-HOY-14). */
function contarSesion(sesion: Sesion, progreso: Progreso): string {
  const { ejercicios } = sesion;
  const { hechos, total, records } = resumirSesion(ejercicios, false);
  const series = ejercicios.flatMap((uno) => uno.series).length;
  const mejor = mejorMarca(ejercicios);
  return [
    `${hechos} de ${total} ${total === 1 ? 'ejercicio' : 'ejercicios'}`,
    `${series} ${series === 1 ? 'serie' : 'series'}`,
    ...(records.length > 0
      ? records.map(({ nombre, unoRm }) => `récord en ${nombre}, ${escribirNumero(unoRm)} kg`)
      : [mejor && `mejor marca en ${mejor.nombre}, ${escribirNumero(mejor.unoRm)} kg`]),
    ...contarMetas(sesion, progreso),
  ]
    .filter(Boolean)
    .join(' · ');
}

/** Deja el día del ciclo como hecho con la rutina que de verdad se hizo. */
async function marcarEnElCiclo(fecha: string, rutinaId: string | null): Promise<void> {
  const dia = (await leerCiclo(fecha)).dias.at(-1);
  if (dia?.fecha !== fecha || dia.estado === 'hecho') return;
  const hecha = rutinaId ?? dia.rutinaId;
  if (hecha) await fijarDia({ ...dia, rutinaId: hecha, estado: 'hecho' });
}

/** Un récord va a la bandeja sin sonar (HU-GYM-15, criterio 4). Si una corrección lo deshizo, se quita. */
async function avisarRecords({ id, bloqueId, ejercicios }: Sesion): Promise<void> {
  for (const uno of ejercicios) {
    const record = buscarRecord(uno);
    const aviso = idDeRecord(id, uno.ejercicio.id);
    if (!record) {
      await borrarFila('aviso', aviso);
      continue;
    }
    await restaurarFila('aviso', aviso);
    await guardarFila('aviso', aviso, {
      grupo: 'logros',
      tipo: 'record',
      texto: `Récord en ${record.nombre}: 1RM ${escribirNumero(record.unoRm)} kg, antes ${escribirNumero(record.antes)} kg.`,
      ruta: `/gimnasio/sesion/${bloqueId}`,
    });
  }
}

/** Cierra la sesión, el bloque y el día del ciclo (HU-GYM-16). Repetirlo después de corregir da lo mismo. */
export async function terminarSesion(
  bloqueId: string,
  { enLaRutina }: { readonly enLaRutina: boolean },
): Promise<void> {
  const [bloque, sesion] = [await leerBloque(bloqueId), await leerSesion(bloqueId)];
  const ultima = sesion && ultimaSerie(sesion);
  if (!bloque || !sesion || !ultima) return;
  if (enLaRutina && sesion.rutinaId && sesion.rutina) {
    const ejercicios = sesion.ejercicios.map(({ ejercicio: { id }, previstas }) => ({
      id,
      series: previstas,
    }));
    await guardarRutina({ nombre: sesion.rutina, ejercicios }, sesion.rutinaId);
  }
  const fin = finDeSesion(ultima.hechaEn, ahoraMismo());
  await guardarFila('sesion_gym', sesion.id, { fin: fin.toISOString() });
  await avisarRecords(sesion);
  await marcarEnElCiclo(bloque.fecha, sesion.rutinaId);
  const { hechos, total, records } = resumirSesion(sesion.ejercicios, false);
  const logro =
    records.length > 0 ? ` · ${records.length} ${records.length === 1 ? 'récord' : 'récords'}` : '';
  await cerrarBloque(bloqueId, 'hecho', {
    resumen: `${hechos} de ${total}${logro}`,
    detalle: contarSesion(sesion, await leerProgreso(bloque.fecha)),
    minutos: Math.max(0, Math.round((fin.getTime() - Date.parse(sesion.inicio)) / MS_MINUTO)),
  });
  quitarDescanso().catch(() => undefined);
  // Si falla, se intenta de nuevo al abrir la app otro día.
  await avisarProgreso().catch(() => undefined);
}

/** Volver a una sesión terminada para corregir algo. */
export async function reabrirSesion(bloqueId: string): Promise<void> {
  await guardarFila('sesion_gym', idDeSesion(bloqueId), { fin: null });
  await ponerEnCurso(bloqueId);
}

/** Salir de una sesión sin series: el bloque vuelve a estar planeado. */
export async function descartarSesion(bloqueId: string): Promise<void> {
  const sesion = await leerSesion(bloqueId);
  if (sesion && ultimaSerie(sesion)) return;
  await devolverBloque(bloqueId);
}

/** Entrenó sin anotar las series: cuenta como hecho, sin números. */
export async function marcarSinSeries(bloqueId: string): Promise<void> {
  const bloque = await leerBloque(bloqueId);
  if (!bloque) return;
  await marcarEnElCiclo(bloque.fecha, bloque.objetoTipo === 'rutina' ? bloque.objetoId : null);
  await cerrarBloque(bloqueId, 'hecho');
}
