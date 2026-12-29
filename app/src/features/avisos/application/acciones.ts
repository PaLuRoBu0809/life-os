import { z } from 'zod';

import { guardarFila, idDeRecordatorio, usarBase } from '@/shared/datos';
import { fechaLocal, minutoDelDia, momentoDelDia } from '@/shared/fechas/momento';

import {
  repartirRecordatorios,
  type Recordatorio,
  type ReglasDeAvisos,
  type Reparto,
  type TipoDeRecordatorio,
} from '../domain/programar';
import type { ServicioDeNotificaciones } from './puertos';
import { reglasDeFila, SQL_REGLAS, type FilaDeReglas } from './reglas';

const EsquemaDeRecordatorio = z.strictObject({
  id: z.string().min(1),
  tipo: z.enum(['bloque', 'repasos', 'lectura', 'prueba'] satisfies TipoDeRecordatorio[]),
  minuto: z.int(),
  titulo: z.string().trim().min(1).max(100),
  texto: z.string().trim().min(1).max(300),
});
type RecordatorioDelDia = z.infer<typeof EsquemaDeRecordatorio>;

let servicio: ServicioDeNotificaciones | null = null;

function usarServicio(): ServicioDeNotificaciones {
  if (!servicio) throw new Error('Falta llamar a prepararAvisos al abrir la app.');
  return servicio;
}

export function iniciarAvisos(nuevo: ServicioDeNotificaciones): void {
  servicio = nuevo;
}

const leerReglas = async (): Promise<ReglasDeAvisos> =>
  reglasDeFila(await usarBase().base.getOptional<FilaDeReglas>(SQL_REGLAS));

/** Pregunta por el permiso de Android la primera vez. `false`: los avisos irán a la bandeja (HU-AJU-05). */
export async function pedirPermisoDeAvisos(): Promise<boolean> {
  return usarServicio().pedirPermiso();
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
  const telefono = usarServicio();
  const validos = z.array(EsquemaDeRecordatorio).parse(recordatorios);
  const reparto = repartirRecordatorios(validos, {
    reglas: await leerReglas(),
    ahora: minutoDelDia(ahora),
    yaSonaron,
  });
  const permitido = reparto.suenan.length === 0 || (await telefono.pedirPermiso());
  const { suenan, aBandeja } = permitido ? reparto : pasarTodoABandeja(reparto);

  await telefono.reemplazar(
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
