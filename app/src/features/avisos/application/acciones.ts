import { z } from 'zod';

import { guardarFila, idDeRecordatorio, usarBase, type Fila } from '@/shared/datos';
import { fechaLocal, minutoDelDia, momentoDelDia } from '@/shared/fechas/momento';

import {
  REGLAS_POR_DEFECTO,
  repartirRecordatorios,
  type Recordatorio,
  type ReglasDeAvisos,
  type Reparto,
  type TipoDeRecordatorio,
} from '../domain/programar';
import type { ServicioDeNotificaciones } from './puertos';

const EsquemaDeRecordatorio = z.strictObject({
  id: z.string().min(1),
  tipo: z.enum(['bloque', 'repasos', 'lectura', 'prueba'] satisfies TipoDeRecordatorio[]),
  minuto: z.int(),
  titulo: z.string().trim().min(1).max(100),
  texto: z.string().trim().min(1).max(300),
});
type RecordatorioDelDia = z.infer<typeof EsquemaDeRecordatorio>;

const HORA = /^(\d{2}):(\d{2})/;

let servicio: ServicioDeNotificaciones | null = null;

export function iniciarAvisos(nuevo: ServicioDeNotificaciones): void {
  servicio = nuevo;
}

function leerMinutos(hora: string | null | undefined, porDefecto: number): number {
  const partes = HORA.exec(hora ?? '');
  return partes ? Number(partes[1]) * 60 + Number(partes[2]) : porDefecto;
}

async function leerReglas(): Promise<ReglasDeAvisos> {
  const fila = await usarBase().base.getOptional<Fila<'config_avisos'>>(
    'select limite_diario, silencio_desde, silencio_hasta from config_avisos',
  );
  return {
    limite: fila?.limite_diario ?? REGLAS_POR_DEFECTO.limite,
    silencioDesde: leerMinutos(fila?.silencio_desde, REGLAS_POR_DEFECTO.silencioDesde),
    silencioHasta: leerMinutos(fila?.silencio_hasta, REGLAS_POR_DEFECTO.silencioHasta),
  };
}

/**
 * Programa los recordatorios que faltan del día y reemplaza los que había. Lo que no puede sonar queda
 * en la bandeja (HU-HOY-18). Repetirlo con lo mismo no duplica nada.
 */
export async function programarRecordatorios(
  recordatorios: readonly RecordatorioDelDia[],
  ahora: Date,
  yaSonaron = 0,
): Promise<Reparto<RecordatorioDelDia>> {
  if (!servicio) throw new Error('Falta llamar a prepararAvisos al abrir la app.');
  const validos = z.array(EsquemaDeRecordatorio).parse(recordatorios);
  const reparto = repartirRecordatorios(validos, {
    reglas: await leerReglas(),
    ahora: minutoDelDia(ahora),
    yaSonaron,
  });
  const permitido = reparto.suenan.length === 0 || (await servicio.pedirPermiso());
  const { suenan, aBandeja } = permitido ? reparto : pasarTodoABandeja(reparto);

  await servicio.reemplazar(
    suenan.map(({ id, titulo, texto, minuto }) => ({
      id,
      titulo,
      texto,
      momento: momentoDelDia(ahora, minuto),
    })),
  );
  const { dueno } = usarBase();
  for (const { recordatorio } of aBandeja) {
    await guardarFila('aviso', idDeRecordatorio(dueno, fechaLocal(ahora), recordatorio.id), {
      grupo: 'para_actuar',
      tipo: `recordatorio_${recordatorio.tipo}`,
      texto: recordatorio.texto,
    });
  }
  return { suenan, aBandeja };
}

const pasarTodoABandeja = <R extends Recordatorio>({
  suenan,
  aBandeja,
}: Reparto<R>): Reparto<R> => ({
  suenan: [],
  aBandeja: [
    ...suenan.map((recordatorio) => ({ recordatorio, motivo: 'sin_permiso' as const })),
    ...aBandeja,
  ],
});

/** Entre uno y dos minutos: da tiempo de salir de la app para verlo llegar. */
const ESPERA_PRUEBA = 2;

/** Provisional: comprueba los recordatorios de punta a punta hasta que haya bloques (E14). */
export const probarRecordatorio = (ahora: Date): Promise<Reparto<RecordatorioDelDia>> =>
  programarRecordatorios(
    [
      {
        id: 'prueba',
        tipo: 'prueba',
        minuto: minutoDelDia(ahora) + ESPERA_PRUEBA,
        titulo: 'Recordatorio de prueba',
        texto: 'Así te avisará Life OS antes de cada bloque.',
      },
    ],
    ahora,
  );
