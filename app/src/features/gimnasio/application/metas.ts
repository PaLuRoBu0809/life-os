import { z } from 'zod';

import { guardarFila, nuevoId, usarBase } from '@/shared/datos';
import { fechaLocal } from '@/shared/fechas/momento';
import { ahoraMismo } from '@/shared/fechas/usar-ahora';

import { ciclosCompletosDesde } from '../domain/ciclos';
import { pesoEn } from '../domain/cuerpo';
import { medirFuerza } from '../domain/fuerza';
import { LIMITE_META, TIPOS_META, type EstadoMeta } from '../domain/metas';
import { leerProgreso, type MetaMedida, type Progreso } from './filas-progreso';

const hoy = (): string => fechaLocal(ahoraMismo());

const EsquemaDeMeta = z
  .strictObject({
    tipo: z.enum(TIPOS_META),
    ejercicioId: z.uuid().nullable(),
    valor: z.number().positive(),
    fecha: z.iso.date(),
    fijos: z.array(z.strictObject({ fecha: z.iso.date(), valor: z.number().min(0) })).readonly(),
  })
  .refine(({ tipo, ejercicioId }) => (tipo === 'fuerza') === (ejercicioId !== null))
  .refine(({ tipo, valor }) => valor <= LIMITE_META[tipo])
  .refine(({ tipo, valor }) => tipo !== 'constancia' || Number.isInteger(valor));
export type DatosDeMeta = z.input<typeof EsquemaDeMeta>;

/** Desde dónde se empieza a medir. `null`: aún no hay historial. */
function valorDeHoy({ tipo, ejercicioId }: DatosDeMeta, progreso: Progreso): number | null {
  if (tipo === 'constancia') return 0;
  if (tipo === 'fisico') return pesoEn(progreso.medidas, progreso.hoy);
  return medirFuerza(progreso.marcas.get(ejercicioId ?? '') ?? [], progreso.hoy)?.actual ?? null;
}

const columnasDe = ({ valor, fecha, fijos }: DatosDeMeta) => ({
  valor,
  fecha,
  // Un nivel escrito para después del plazo ya no está en el camino.
  niveles: JSON.stringify(fijos.filter((nivel) => nivel.fecha < fecha)),
});

/** Crea la meta (HU-GYM-19 a 21). Cada ejercicio tiene una sola activa: si ya la tenía, la cambia. */
export async function crearMeta(datos: DatosDeMeta): Promise<void> {
  const meta = EsquemaDeMeta.parse(datos);
  const progreso = await leerProgreso(hoy());
  if (meta.fecha <= progreso.hoy) throw new Error('La fecha límite debe ser después de hoy.');
  const abierta = progreso.metas.find(
    ({ tipo, ejercicioId, estado }) =>
      estado !== 'cerrada' && tipo === meta.tipo && ejercicioId === meta.ejercicioId,
  );
  if (abierta) return cambiarMeta(abierta, meta);
  await guardarFila('meta_gym', nuevoId(), {
    tipo: meta.tipo,
    ejercicio_id: meta.ejercicioId,
    estado: 'activa',
    inicio: progreso.hoy,
    valor_inicial: valorDeHoy(meta, progreso),
    incluir_en_total: 1,
    ...columnasDe(meta),
  });
}

/** Cambia a dónde y cuándo llegar. Lo que ya avanzó se sigue contando desde el mismo día. */
export async function cambiarMeta(
  { id, inicio }: Pick<MetaMedida, 'id' | 'inicio'>,
  datos: DatosDeMeta,
): Promise<void> {
  const meta = EsquemaDeMeta.parse(datos);
  if (meta.fecha <= inicio) throw new Error('La fecha límite debe ser después del inicio.');
  await guardarFila('meta_gym', id, columnasDe(meta));
}

const cambiarEstado = (id: string, estado: EstadoMeta): Promise<void> =>
  guardarFila('meta_gym', id, { estado });

export const pausarMeta = (id: string): Promise<void> => cambiarEstado(id, 'pausada');
/** Se conserva con sus números: es su historial (HU-GYM-22, criterio 6). */
export const cerrarMeta = (id: string): Promise<void> => cambiarEstado(id, 'cerrada');

/** Vuelve a contar desde hoy: el tiempo en pausa no la atrasa. */
export async function reanudarMeta({ id, fecha }: MetaMedida): Promise<void> {
  const progreso = await leerProgreso(hoy());
  const meta = progreso.metas.find((otra) => otra.id === id);
  const desdeHoy = fecha > progreso.hoy && meta;
  // Un ciclo terminado hoy se cuenta desde hoy: si no, contaría dos veces.
  const deHoy =
    meta?.tipo === 'constancia' ? ciclosCompletosDesde(progreso.ciclos, progreso.hoy) : 0;
  await guardarFila('meta_gym', id, {
    estado: 'activa',
    ...(desdeHoy && {
      inicio: progreso.hoy,
      valor_inicial: meta.actual === null ? null : meta.actual - deHoy,
    }),
  });
}

export const incluirEnTotal = (id: string, incluir: boolean): Promise<void> =>
  guardarFila('meta_gym', id, { incluir_en_total: incluir ? 1 : 0 });

/** El recordatorio de medidas se puede apagar (HU-GYM-24, criterio 6). */
export const recordarMedidas = (recordar: boolean): Promise<void> =>
  guardarFila('config_gym', usarBase().dueno, { recordar_medidas: recordar ? 1 : 0 });
