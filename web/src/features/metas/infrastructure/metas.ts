import { supabase } from '@/shared/supabase/cliente.ts';
import { HORIZONTES, periodoDe, type Horizonte, type Meta, type NuevaMeta } from '../domain/meta.ts';
import type { MetaPorCerrar } from '../domain/avance.ts';
import type { Revision, RevisionPorGuardar } from '../domain/revision.ts';

const COLUMNAS_META = 'id, area_id, resultado, horizonte, periodo_inicio, periodo_fin, objetivo_padre_id, medicion, cerrado_en, avance_final, archivado_en' as const;
const HORIZONTES_VALIDOS: readonly string[] = Object.values(HORIZONTES);

/** Metas sin archivar (las archivadas no cuentan ni se muestran, HU-71). */
export async function leerMetas(): Promise<readonly Meta[]> {
  const { data, error } = await supabase.from('objetivo').select(COLUMNAS_META).is('archivado_en', null).order('periodo_inicio', { ascending: false });
  if (error) throw error;
  return data.flatMap((fila) =>
    HORIZONTES_VALIDOS.includes(fila.horizonte)
      ? [
          {
            id: fila.id,
            areaId: fila.area_id,
            resultado: fila.resultado,
            horizonte: fila.horizonte as Horizonte,
            inicio: fila.periodo_inicio,
            fin: fila.periodo_fin,
            padreId: fila.objetivo_padre_id,
            medicion: fila.medicion,
            cerradoEn: fila.cerrado_en,
            avanceFinal: fila.avance_final === null ? null : Number(fila.avance_final),
            archivadoEn: fila.archivado_en,
          },
        ]
      : [],
  );
}

/** Crea la meta en el periodo de su horizonte que contiene hoy. El trigger valida el padre (HU-71). */
export async function crearMeta(nueva: NuevaMeta, hoy: string): Promise<void> {
  const { inicio, fin } = periodoDe(nueva.horizonte, hoy);
  const { error } = await supabase.from('objetivo').insert({
    resultado: nueva.resultado.trim(),
    area_id: nueva.areaId,
    horizonte: nueva.horizonte,
    periodo_inicio: inicio,
    periodo_fin: fin,
    objetivo_padre_id: nueva.padreId,
    medicion: { ...nueva.medicion },
  });
  if (error) throw error;
}

/** Archivar deja a sus hijas sin padre (trigger `objetivo_desenlazar_hijas`). */
export async function archivarMeta(id: string): Promise<void> {
  const { error } = await supabase.from('objetivo').update({ archivado_en: new Date().toISOString() }).eq('id', id);
  if (error) throw error;
}

/** Cierra las metas vencidas con su % final (HU-72). Solo las que aún no tienen cierre. */
export async function cerrarMetas(metas: readonly MetaPorCerrar[]): Promise<void> {
  const cerradoEn = new Date().toISOString();
  for (const meta of metas) {
    const { error } = await supabase.from('objetivo').update({ cerrado_en: cerradoEn, avance_final: meta.avanceFinal }).eq('id', meta.id).is('cerrado_en', null);
    if (error) throw error;
  }
}

export async function leerRevision(semana: string): Promise<Revision | null> {
  const { data, error } = await supabase.from('revision_semanal').select('semana, funciono, no_funciono, prioridades').eq('semana', semana).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { semana: data.semana, funciono: data.funciono ?? '', noFunciono: data.no_funciono ?? '', prioridades: data.prioridades };
}

export async function guardarRevision(semana: string, revision: RevisionPorGuardar): Promise<void> {
  const { error } = await supabase
    .from('revision_semanal')
    .upsert(
      { semana, funciono: revision.funciono || null, no_funciono: revision.noFunciono || null, prioridades: [...revision.prioridades] },
      { onConflict: 'user_id,semana' },
    );
  if (error) throw error;
}
