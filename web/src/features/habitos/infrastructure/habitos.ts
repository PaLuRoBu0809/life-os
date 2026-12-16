import { fechaLocal } from '@/shared/fechas.ts';
import { supabase } from '@/shared/supabase/cliente.ts';
import type { Json } from '@/shared/supabase/tipos.ts';
import {
  CATALOGO_DE_TIPOS,
  COLUMNAS_METRICA,
  NIVELES_DE_CHECK_IN,
  esClaveTipo,
  guardarMetricas,
  metricasDesdeFilas,
  type FilaMetrica,
  type NivelCheckIn,
} from '@/features/tipos';
import {
  esquemaMeta,
  NIVEL_POR_DEFECTO,
  PERIODOS_DE_META,
  type Habito,
  type NuevoHabito,
  type ObjetivoResumido,
} from '../domain/habito.ts';

const COLUMNAS =
  `id, area_id, objetivo_id, tipo, disparador, accion, dias, hora, meta, nivel_por_defecto, config, creado_en, metrica_personalizada(${COLUMNAS_METRICA})` as const;

interface FilaHabito {
  readonly id: string;
  readonly area_id: string;
  readonly objetivo_id: string | null;
  readonly tipo: string;
  readonly disparador: string | null;
  readonly accion: string;
  readonly dias: number[];
  readonly hora: string | null;
  readonly meta: Json | null;
  readonly nivel_por_defecto: string;
  readonly config: Json;
  readonly creado_en: string;
  readonly metrica_personalizada: FilaMetrica[];
}

const leerNivel = (valor: string): NivelCheckIn =>
  Object.values(NIVELES_DE_CHECK_IN).find((nivel) => nivel === valor) ?? NIVEL_POR_DEFECTO;

/** Las filas con un tipo desconocido se omiten (no deberían existir: lo impide el check de la base). */
function aDominio(fila: FilaHabito): Habito | null {
  if (!esClaveTipo(fila.tipo)) return null;
  const metaGuardada = esquemaMeta.safeParse(fila.meta);
  const metaDelTipo = CATALOGO_DE_TIPOS[fila.tipo].metaPorDefecto;
  return {
    id: fila.id,
    areaId: fila.area_id,
    objetivoId: fila.objetivo_id,
    tipo: fila.tipo,
    disparador: fila.disparador ?? '',
    accion: fila.accion,
    dias: fila.dias,
    // Postgres devuelve `time` como HH:MM:SS
    hora: fila.hora ? fila.hora.slice(0, 5) : null,
    meta: metaGuardada.success ? metaGuardada.data : { ...metaDelTipo, periodo: PERIODOS_DE_META.SEMANAL },
    nivelPorDefecto: leerNivel(fila.nivel_por_defecto),
    metricas: metricasDesdeFilas(fila.metrica_personalizada),
    config: fila.config,
    creadoEn: fechaLocal(new Date(fila.creado_en)),
  };
}

export async function leerHabitosActivos(): Promise<readonly Habito[]> {
  const { data, error } = await supabase
    .from('habito')
    .select(COLUMNAS)
    .eq('activo', true)
    .order('hora', { ascending: true, nullsFirst: false })
    .order('creado_en', { ascending: true });
  if (error) throw error;
  return data.flatMap((fila) => aDominio(fila) ?? []);
}

/** El id se genera en el cliente (ADR 0006): reintentar no duplica. Las métricas de Personalizado van después. */
export async function crearHabito(nuevo: NuevoHabito): Promise<Habito> {
  const id = crypto.randomUUID();
  const { error: errorHabito } = await supabase.from('habito').insert({
    id,
    area_id: nuevo.areaId,
    objetivo_id: nuevo.objetivoId,
    tipo: nuevo.tipo,
    disparador: nuevo.disparador.trim() || null,
    accion: nuevo.accion.trim(),
    dias: [...nuevo.dias],
    hora: nuevo.hora,
    meta: { ...nuevo.meta },
    nivel_por_defecto: nuevo.nivelPorDefecto,
  });
  if (errorHabito) throw errorHabito;
  await guardarMetricas(id, nuevo.metricas);
  const { data, error } = await supabase.from('habito').select(COLUMNAS).eq('id', id).single();
  if (error) throw error;
  const habito = aDominio(data);
  if (!habito) throw new Error('El hábito guardado tiene un tipo desconocido');
  return habito;
}

/** Metas abiertas, para enlazar el hábito en el paso 2 (crear metas llega en R1c). */
export async function leerObjetivosAbiertos(): Promise<readonly ObjetivoResumido[]> {
  const { data, error } = await supabase
    .from('objetivo')
    .select('id, area_id, resultado')
    .is('archivado_en', null)
    .is('cerrado_en', null)
    .order('periodo_inicio', { ascending: true });
  if (error) throw error;
  return data.map((fila) => ({ id: fila.id, areaId: fila.area_id, resultado: fila.resultado }));
}
