import { useEffect } from 'react';

import {
  programarRecordatorios,
  useReglasDeAvisos,
  type RecordatorioDelDia,
} from '@/features/avisos';
import { NOMBRE_AREA } from '@/shared/areas/areas';
import { tituloDe, type BloqueDelDia } from '@/shared/bloques/proveedor';
import { formatearMinuto } from '@/shared/fechas/hora';
import { fechaLocal } from '@/shared/fechas/momento';
import { ahoraMismo, useAhora } from '@/shared/fechas/usar-ahora';

import { estaAbierto } from '../domain/dia';
import { asegurarDia } from './acciones';
import { useBloquesDelDia, useDia } from './consultas';

/** Uno por bloque sin cerrar, unos minutos antes de empezar. */
export const recordatoriosDe = (
  bloques: readonly BloqueDelDia[],
  anticipacion: number,
): readonly RecordatorioDelDia[] =>
  bloques
    .filter(({ estado }) => estaAbierto(estado))
    .map((bloque) => ({
      id: bloque.id,
      tipo: 'bloque',
      minuto: bloque.inicio - anticipacion,
      titulo: tituloDe(bloque),
      texto: `${NOMBRE_AREA[bloque.area]}, a las ${formatearMinuto(bloque.inicio)}`,
    }));

/**
 * Mantiene el día al corriente mientras la app está abierta: fija sus horas (HU-HOY-01) y reprograma los
 * recordatorios cada vez que cambia un bloque (HU-HOY-18).
 */
export function useDiaEnMarcha(): void {
  const fecha = fechaLocal(useAhora());
  const bloques = useBloquesDelDia(fecha);
  const dia = useDia(fecha);
  const reglas = useReglasDeAvisos();
  // Quien explora sin poner su horario todavía puede ponerlo y que rija hoy.
  const conHorario = dia !== null && dia.despertar !== null;

  useEffect(() => {
    if (conHorario) void asegurarDia(fecha);
  }, [conHorario, fecha]);

  const pendientes =
    bloques && dia && recordatoriosDe(dia.estado === 'cerrado' ? [] : bloques, reglas.anticipacion);
  // Texto y no lista: así solo se reprograma si de verdad cambió algo.
  const clave = pendientes && JSON.stringify([fecha, reglas, pendientes]);
  useEffect(() => {
    if (!clave) return;
    const [, , recordatorios] = JSON.parse(clave) as [unknown, unknown, RecordatorioDelDia[]];
    // Si falla, el siguiente cambio o la próxima vez que se abra la app lo intenta de nuevo.
    programarRecordatorios(recordatorios, ahoraMismo()).catch(() => undefined);
  }, [clave]);
}
