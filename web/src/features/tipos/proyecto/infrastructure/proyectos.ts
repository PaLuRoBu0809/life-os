import { supabase } from '@/shared/supabase/cliente.ts';
import type { Json } from '@/shared/supabase/tipos.ts';
import { esquemaMedicionResultado, TIPOS_DE_MEDICION, trimestreDe, type MedicionResultado, type NuevoOkr, type Okr } from '../domain/okr.ts';
import { ESTADOS_DE_PROYECTO, type EstadoDeProyecto, type NuevoProyecto, type Proyecto, type RegistroDeConstruccion } from '../domain/proyecto.ts';
import { esquemaFormula, problemasEnRojo, type Indicador, type NuevoIndicador } from '../domain/scorecard.ts';
import { ACERCA_META, type AcercaMeta } from '../domain/tipo.ts';

// ───────────────────────── proyectos y registros ─────────────────────────
const COLUMNAS_PROYECTO =
  'id, area_id, nombre, estado, okr_id, check_in_proyecto(check_in_id, avance, aprendido, bloqueos, siguiente_paso, horas_profundas, acerca_meta, por_que, check_in(fecha))' as const;

interface FilaRegistro {
  readonly check_in_id: string;
  readonly avance: string | null;
  readonly aprendido: string | null;
  readonly bloqueos: string | null;
  readonly siguiente_paso: string | null;
  readonly horas_profundas: number;
  readonly acerca_meta: string | null;
  readonly por_que: string | null;
  readonly check_in: { readonly fecha: string } | null;
}

interface FilaProyecto {
  readonly id: string;
  readonly area_id: string;
  readonly nombre: string;
  readonly estado: string;
  readonly okr_id: string | null;
  readonly check_in_proyecto: readonly FilaRegistro[];
}

const ACERCAS: readonly string[] = Object.values(ACERCA_META);
const ESTADOS: readonly string[] = Object.values(ESTADOS_DE_PROYECTO);

const registroADominio = (fila: FilaRegistro): RegistroDeConstruccion => ({
  checkInId: fila.check_in_id,
  fecha: fila.check_in?.fecha ?? '',
  avance: fila.avance,
  aprendido: fila.aprendido,
  bloqueos: fila.bloqueos,
  siguientePaso: fila.siguiente_paso,
  horasProfundas: Number(fila.horas_profundas),
  acercaMeta: fila.acerca_meta !== null && ACERCAS.includes(fila.acerca_meta) ? (fila.acerca_meta as AcercaMeta) : null,
  porQue: fila.por_que,
});

const proyectoADominio = (fila: FilaProyecto): Proyecto => ({
  id: fila.id,
  areaId: fila.area_id,
  nombre: fila.nombre,
  estado: ESTADOS.includes(fila.estado) ? (fila.estado as EstadoDeProyecto) : ESTADOS_DE_PROYECTO.ACTIVO,
  okrId: fila.okr_id,
  registros: fila.check_in_proyecto.map(registroADominio).sort((a, b) => a.fecha.localeCompare(b.fecha)),
});

export async function leerProyectos(): Promise<readonly Proyecto[]> {
  const { data, error } = await supabase.from('proyecto').select(COLUMNAS_PROYECTO).order('creado_en');
  if (error) throw error;
  return data.map(proyectoADominio);
}

export async function crearProyecto(nuevo: NuevoProyecto): Promise<Proyecto> {
  const { data, error } = await supabase.from('proyecto').insert({ id: crypto.randomUUID(), nombre: nuevo.nombre.trim(), area_id: nuevo.areaId }).select(COLUMNAS_PROYECTO).single();
  if (error) throw error;
  return proyectoADominio(data);
}

export async function cambiarEstadoDeProyecto(id: string, estado: EstadoDeProyecto): Promise<void> {
  const { error } = await supabase.from('proyecto').update({ estado }).eq('id', id);
  if (error) throw error;
}

// ───────────────────────── OKR (objetivo TRIMESTRAL con hijos, P-31) ─────────────────────────
export async function leerOkr(okrId: string): Promise<Okr | null> {
  const { data, error } = await supabase
    .from('objetivo')
    .select('id, resultado, periodo_inicio, periodo_fin, hijos:objetivo(id, resultado, medicion, creado_en)')
    .eq('id', okrId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    id: data.id,
    objetivo: data.resultado,
    periodoInicio: data.periodo_inicio,
    periodoFin: data.periodo_fin,
    resultados: [...data.hijos]
      .sort((a, b) => a.creado_en.localeCompare(b.creado_en))
      .flatMap((hijo) => {
        const medicion = esquemaMedicionResultado.safeParse(hijo.medicion);
        return medicion.success ? [{ id: hijo.id, resultado: hijo.resultado, medicion: medicion.data }] : [];
      }),
  };
}

/** Crea el OKR del trimestre de `hoy` con sus resultados clave y lo deja como OKR vigente del proyecto. */
export async function crearOkr(proyecto: Pick<Proyecto, 'id' | 'areaId'>, nuevo: NuevoOkr, hoy: string): Promise<string> {
  const { inicio, fin } = trimestreDe(hoy);
  const okrId = crypto.randomUUID();
  const base = { area_id: proyecto.areaId, horizonte: 'TRIMESTRAL', periodo_inicio: inicio, periodo_fin: fin } as const;
  const { error } = await supabase.from('objetivo').insert({ ...base, id: okrId, resultado: nuevo.objetivo.trim(), medicion: { tipo: TIPOS_DE_MEDICION.OKR } });
  if (error) throw error;
  try {
    const hijos = nuevo.resultados.map((resultado, indice) => {
      const medicion: MedicionResultado = { tipo: TIPOS_DE_MEDICION.RESULTADO_CLAVE, inicial: resultado.inicial, meta: resultado.meta, actual: resultado.inicial, unidad: resultado.unidad.trim(), historial: [] };
      // creado_en ordena los resultados como se escribieron.
      return { ...base, id: crypto.randomUUID(), resultado: resultado.resultado.trim(), objetivo_padre_id: okrId, medicion: medicion as unknown as Json, creado_en: new Date(Date.now() + indice).toISOString() };
    });
    const { error: errorHijos } = await supabase.from('objetivo').insert(hijos);
    if (errorHijos) throw errorHijos;
    const { error: errorProyecto } = await supabase.from('proyecto').update({ okr_id: okrId }).eq('id', proyecto.id);
    if (errorProyecto) throw errorProyecto;
  } catch (fallo) {
    // Todo o nada: si falla un hijo o el enlace, se borra el OKR (los hijos ya insertados quedan sin padre y se borran también).
    await supabase.from('objetivo').delete().eq('objetivo_padre_id', okrId);
    await supabase.from('objetivo').delete().eq('id', okrId);
    throw fallo;
  }
  return okrId;
}

export async function guardarMedicionDeResultado(resultadoId: string, medicion: MedicionResultado): Promise<void> {
  const { error } = await supabase.from('objetivo').update({ medicion: medicion as unknown as Json }).eq('id', resultadoId);
  if (error) throw error;
}

// ───────────────────────── indicadores (HU-64) ─────────────────────────
const COLUMNAS_INDICADOR = 'id, proyecto_id, nombre, formula, meta, direccion, indicador_semana(semana, valor)' as const;

interface FilaIndicador {
  readonly id: string;
  readonly proyecto_id: string;
  readonly nombre: string;
  readonly formula: Json;
  readonly meta: number;
  readonly direccion: string;
  readonly indicador_semana: readonly { readonly semana: string; readonly valor: number }[];
}

function indicadorADominio(fila: FilaIndicador): Indicador | null {
  const formula = esquemaFormula.safeParse(fila.formula);
  if (!formula.success) return null;
  return {
    id: fila.id,
    proyectoId: fila.proyecto_id,
    nombre: fila.nombre,
    fuente: formula.data.fuente,
    meta: Number(fila.meta),
    direccion: fila.direccion === 'MENOS' ? 'MENOS' : 'MAS',
    manuales: new Map(fila.indicador_semana.map((valor) => [valor.semana, Number(valor.valor)] as const)),
  };
}

export async function leerIndicadores(): Promise<readonly Indicador[]> {
  const { data, error } = await supabase.from('indicador_avance').select(COLUMNAS_INDICADOR).is('archivado_en', null).order('creado_en');
  if (error) throw error;
  return data.flatMap((fila) => indicadorADominio(fila) ?? []);
}

export async function crearIndicador(proyecto: Pick<Proyecto, 'id' | 'okrId'>, nuevo: NuevoIndicador): Promise<Indicador> {
  const { data, error } = await supabase
    .from('indicador_avance')
    .insert({ id: crypto.randomUUID(), proyecto_id: proyecto.id, objetivo_id: proyecto.okrId, nombre: nuevo.nombre.trim(), formula: { fuente: nuevo.fuente }, meta: nuevo.meta, direccion: nuevo.direccion })
    .select(COLUMNAS_INDICADOR)
    .single();
  if (error) throw error;
  const indicador = indicadorADominio(data);
  if (!indicador) throw new Error('El indicador guardado no cumple el esquema');
  return indicador;
}

export async function cambiarMetaDeIndicador(indicadorId: string, meta: number): Promise<void> {
  const { error } = await supabase.from('indicador_avance').update({ meta }).eq('id', indicadorId);
  if (error) throw error;
}

export async function archivarIndicador(indicadorId: string): Promise<void> {
  const { error } = await supabase.from('indicador_avance').update({ archivado_en: new Date().toISOString() }).eq('id', indicadorId);
  if (error) throw error;
}

export async function anotarValorSemanal(indicadorId: string, semana: string, valor: number): Promise<void> {
  const { error } = await supabase.from('indicador_semana').upsert({ indicador_id: indicadorId, semana, valor }, { onConflict: 'indicador_id,semana' });
  if (error) throw error;
}

// ───────────────────────── problemas (HU-64) ─────────────────────────
export interface Problema {
  readonly id: string;
  readonly proyectoId: string;
  readonly indicadorId: string | null;
  readonly semana: string;
  readonly descripcion: string;
  readonly causa: string;
  readonly accion: string;
  readonly resuelto: boolean;
}

const COLUMNAS_PROBLEMA = 'id, proyecto_id, indicador_id, semana, descripcion, causa, accion, resuelto_en' as const;

const problemaADominio = (fila: {
  readonly id: string;
  readonly proyecto_id: string;
  readonly indicador_id: string | null;
  readonly semana: string;
  readonly descripcion: string;
  readonly causa: string | null;
  readonly accion: string | null;
  readonly resuelto_en: string | null;
}): Problema => ({
  id: fila.id,
  proyectoId: fila.proyecto_id,
  indicadorId: fila.indicador_id,
  semana: fila.semana,
  descripcion: fila.descripcion,
  causa: fila.causa ?? '',
  accion: fila.accion ?? '',
  resuelto: fila.resuelto_en !== null,
});

export async function leerProblemas(): Promise<readonly Problema[]> {
  const { data, error } = await supabase.from('problema').select(COLUMNAS_PROBLEMA).order('semana', { ascending: false });
  if (error) throw error;
  return data.map(problemaADominio);
}

/** Crea el problema; si el indicador ya está en la lista esa semana, no lo repite (índice único). */
export async function crearProblema(nuevo: Pick<Problema, 'proyectoId' | 'indicadorId' | 'semana' | 'descripcion'>): Promise<void> {
  const { error } = await supabase
    .from('problema')
    .upsert({ proyecto_id: nuevo.proyectoId, indicador_id: nuevo.indicadorId, semana: nuevo.semana, descripcion: nuevo.descripcion }, { onConflict: 'indicador_id,semana', ignoreDuplicates: true });
  if (error) throw error;
}

export async function guardarProblema(id: string, cambios: { readonly causa: string; readonly accion: string; readonly resuelto: boolean }): Promise<void> {
  const { error } = await supabase
    .from('problema')
    .update({ causa: cambios.causa.trim() || null, accion: cambios.accion.trim() || null, resuelto_en: cambios.resuelto ? new Date().toISOString() : null })
    .eq('id', id);
  if (error) throw error;
}

/** Pasa a problemas los indicadores en rojo de la última semana cerrada; devuelve cuántos (HU-40, HU-64). */
export async function llevarRojosAProblemas(hoy: string): Promise<number> {
  const [proyectos, indicadores] = await Promise.all([leerProyectos(), leerIndicadores()]);
  const problemas = problemasEnRojo(proyectos, indicadores, hoy);
  for (const problema of problemas) await crearProblema(problema);
  return problemas.length;
}
