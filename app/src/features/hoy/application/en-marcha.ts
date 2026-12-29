import { useEffect } from 'react';

import {
  programarRecordatorios,
  useReglasDeAvisos,
  type RecordatorioDelDia,
} from '@/features/avisos';
import { useFilas } from '@/shared/datos';
import { fechaLocal, minutoDelDia, sumarDias } from '@/shared/fechas/momento';
import { ahoraMismo, useAhora } from '@/shared/fechas/usar-ahora';

import { asegurarDia } from './acciones';
import { cerrarDiasPasados, cerrarHoy, DIAS_AL_CORRIENTE, guardarResumenes } from './cierre';
import { useBloquesDelDia, useDia } from './consultas';
import { SQL_VERSIONES_DESDE } from './filas';
import { recordatoriosDe } from './recordatorios';

/** Una tarea a la vez: dos a medias guardarían lo mismo dos veces. */
let ultima: Promise<void> = Promise.resolve();
const enFila = (tarea: () => Promise<void>): void => {
  // Si falla, el siguiente cambio o el siguiente minuto lo intenta de nuevo.
  ultima = ultima.then(tarea).catch(() => undefined);
};

/**
 * Mantiene el día al corriente mientras la app está abierta: fija sus horas (HU-HOY-01), reprograma los
 * recordatorios (HU-HOY-18), cierra el día a su hora (HU-HOY-13), deja "sin cerrar" lo de ayer (HU-HOY-15) y
 * guarda los números de cada día (ADR 0020).
 */
export function useDiaEnMarcha(): void {
  const momento = useAhora();
  const fecha = fechaLocal(momento);
  const minuto = minutoDelDia(momento);
  const bloques = useBloquesDelDia(fecha);
  const dia = useDia(fecha);
  const reglas = useReglasDeAvisos();
  // Quien explora sin poner su horario todavía puede ponerlo y que rija hoy.
  const conHorario = dia !== null && dia.despertar !== null;

  useEffect(() => {
    if (conHorario) void asegurarDia(fecha);
  }, [conHorario, fecha]);

  useEffect(() => enFila(() => cerrarDiasPasados(ahoraMismo())), [fecha, minuto]);

  const toca = dia !== null && dia.estado !== 'cerrado' && minuto >= dia.cierre;
  useEffect(() => {
    if (toca) enFila(async () => cerrarHoy(await asegurarDia(fecha), ahoraMismo()));
  }, [toca, fecha]);

  const versiones = useFilas(SQL_VERSIONES_DESDE, [sumarDias(fecha, 1 - DIAS_AL_CORRIENTE), fecha]);
  const cambios = versiones && JSON.stringify(versiones);
  useEffect(() => {
    if (cambios) enFila(() => guardarResumenes(fecha));
  }, [cambios, fecha]);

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
