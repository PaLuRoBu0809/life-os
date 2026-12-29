import { z } from 'zod';

import { guardarFila, idDeRecordatorio, usarBase } from '@/shared/datos';
import { fechaLocal, minutoDelDia, momentoDelDia } from '@/shared/fechas/momento';

import {
  repartirRecordatorios,
  type ReglasDeAvisos,
  type Reparto,
  type TipoDeRecordatorio,
} from '../domain/programar';
import type {
  Descanso,
  MemoriaDeAvisos,
  Programado,
  RecordatorioDelDia,
  ServicioDeNotificaciones,
} from './puertos';
import { reglasDeFila, SQL_REGLAS, type FilaDeReglas } from './reglas';

export const EsquemaDeRecordatorio = z.strictObject({
  id: z.string().min(1),
  tipo: z.enum(['bloque', 'repasos', 'lectura'] satisfies TipoDeRecordatorio[]),
  minuto: z.int(),
  titulo: z.string().trim().min(1).max(120),
  texto: z.string().trim().min(1).max(300),
});

type Conexion = {
  readonly telefono: ServicioDeNotificaciones;
  readonly memoria: MemoriaDeAvisos;
};
let conexion: Conexion | null = null;

function usarConexion(): Conexion {
  if (!conexion) throw new Error('Falta llamar a prepararAvisos al abrir la app.');
  return conexion;
}

export function iniciarAvisos(nueva: Conexion): void {
  conexion = nueva;
}

const leerReglas = async (): Promise<ReglasDeAvisos> =>
  reglasDeFila(await usarBase().base.getOptional<FilaDeReglas>(SQL_REGLAS));

/** Pregunta por el permiso de Android la primera vez. `false`: los avisos irán a la bandeja (HU-AJU-05). */
export async function pedirPermisoDeAvisos(): Promise<boolean> {
  return usarConexion().telefono.pedirPermiso();
}

/** Es algo que la persona está haciendo ahora: no gasta el límite de 5 ni respeta el silencio (HU-GYM-13). */
export async function mostrarDescanso(descanso: Descanso): Promise<void> {
  const { telefono } = usarConexion();
  if (await telefono.pedirPermiso()) await telefono.mostrarDescanso(descanso);
}

export const quitarDescanso = async (): Promise<void> => usarConexion().telefono.quitarDescanso();

/** Lo que no sonó entra a la bandeja cuando le llega la hora, no antes: el plan puede cambiar. */
async function entregarABandeja(anterior: Programado, yaPaso: (minuto: number) => boolean) {
  const { dueno } = usarBase();
  for (const { id, tipo, titulo, texto, minuto } of anterior.aBandeja) {
    if (!yaPaso(minuto)) continue;
    await guardarFila('aviso', idDeRecordatorio(dueno, anterior.fecha, id), {
      grupo: 'para_actuar',
      tipo: `recordatorio_${tipo}`,
      texto: `${titulo}. ${texto}`,
    });
  }
}

async function programar(
  recordatorios: readonly RecordatorioDelDia[],
  ahora: Date,
): Promise<Reparto<RecordatorioDelDia>> {
  const { telefono, memoria } = usarConexion();
  const validos = z.array(EsquemaDeRecordatorio).parse(recordatorios);
  const fecha = fechaLocal(ahora);
  const minuto = minutoDelDia(ahora);

  const anterior = await memoria.leer();
  const esDeHoy = anterior?.fecha === fecha;
  if (anterior) await entregarABandeja(anterior, (suMinuto) => !esDeHoy || suMinuto <= minuto);
  const yaSonaron = esDeHoy ? anterior.suenan.filter((previo) => previo.minuto <= minuto) : [];

  const reparto = repartirRecordatorios(validos, {
    reglas: await leerReglas(),
    ahora: minuto,
    yaSonaron: yaSonaron.length,
  });
  const permitido = reparto.suenan.length === 0 || (await telefono.pedirPermiso());
  const { suenan, aBandeja } = permitido ? reparto : pasarTodoABandeja(reparto);

  await telefono.reemplazar(
    suenan.map(({ minuto: suMinuto, ...aviso }) => ({
      ...aviso,
      momento: momentoDelDia(ahora, suMinuto),
    })),
  );
  await memoria.guardar({
    fecha,
    suenan: [...yaSonaron, ...suenan.map(({ id, minuto: suMinuto }) => ({ id, minuto: suMinuto }))],
    aBandeja: aBandeja.map(({ recordatorio }) => recordatorio),
  });
  return { suenan, aBandeja };
}

let turno: Promise<unknown> = Promise.resolve();

/**
 * Programa los recordatorios que faltan del día y reemplaza los que había (HU-HOY-18). Recibe el día
 * completo. Repetirlo con lo mismo no duplica nada; dos llamadas seguidas esperan su turno.
 */
export function programarRecordatorios(
  recordatorios: readonly RecordatorioDelDia[],
  ahora: Date,
): Promise<Reparto<RecordatorioDelDia>> {
  const resultado = turno.then(() => programar(recordatorios, ahora));
  turno = resultado.catch(() => undefined);
  return resultado;
}

const pasarTodoABandeja = ({
  suenan,
  aBandeja,
}: Reparto<RecordatorioDelDia>): Reparto<RecordatorioDelDia> => ({
  suenan: [],
  aBandeja: [
    ...suenan.map((recordatorio) => ({ recordatorio, motivo: 'sin_permiso' as const })),
    ...aBandeja,
  ],
});
