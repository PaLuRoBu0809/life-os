import { supabase } from '@/shared/supabase/cliente.ts';
import type { Json } from '@/shared/supabase/tipos.ts';
import { esquemaNuevoEjercicio, type Ejercicio, type NuevaRutina, type NuevoEjercicio, type Rutina } from '../domain/ejercicio.ts';
import type { Plan } from '../domain/plan.ts';
import type { SesionAnterior } from '../domain/resumen.ts';
import type { SesionPorGuardar } from '../domain/sesion.ts';

const COLUMNAS_EJERCICIO = 'id, nombre, grupo_muscular, reps_min, reps_max, incremento_kg, descanso_segundos' as const;

interface FilaEjercicio {
  readonly id: string;
  readonly nombre: string;
  readonly grupo_muscular: string;
  readonly reps_min: number;
  readonly reps_max: number;
  readonly incremento_kg: number;
  readonly descanso_segundos: number;
}

function ejercicioADominio(fila: FilaEjercicio): Ejercicio | null {
  const ejercicio = esquemaNuevoEjercicio.safeParse({
    nombre: fila.nombre,
    grupoMuscular: fila.grupo_muscular,
    repsMin: fila.reps_min,
    repsMax: fila.reps_max,
    incrementoKg: Number(fila.incremento_kg),
    descansoSegundos: fila.descanso_segundos,
  });
  return ejercicio.success ? { ...ejercicio.data, id: fila.id } : null;
}

export async function leerEjercicios(): Promise<readonly Ejercicio[]> {
  const { data, error } = await supabase.from('ejercicio').select(COLUMNAS_EJERCICIO).order('nombre');
  if (error) throw error;
  return data.flatMap((fila) => ejercicioADominio(fila) ?? []);
}

export async function crearEjercicio(nuevo: NuevoEjercicio): Promise<Ejercicio> {
  const { data, error } = await supabase
    .from('ejercicio')
    .insert({
      id: crypto.randomUUID(),
      nombre: nuevo.nombre.trim(),
      grupo_muscular: nuevo.grupoMuscular,
      reps_min: nuevo.repsMin,
      reps_max: nuevo.repsMax,
      incremento_kg: nuevo.incrementoKg,
      descanso_segundos: nuevo.descansoSegundos,
    })
    .select(COLUMNAS_EJERCICIO)
    .single();
  if (error) throw error;
  const ejercicio = ejercicioADominio(data);
  if (!ejercicio) throw new Error('El ejercicio guardado no cumple el esquema');
  return ejercicio;
}

export async function leerRutinas(): Promise<readonly Rutina[]> {
  const { data, error } = await supabase.from('rutina').select('id, nombre, ejercicio_rutina(ejercicio_id, orden)').order('nombre');
  if (error) throw error;
  return data.map((fila) => ({
    id: fila.id,
    nombre: fila.nombre,
    ejercicios: [...fila.ejercicio_rutina].sort((a, b) => a.orden - b.orden).map((enlace) => enlace.ejercicio_id),
  }));
}

/** Crea o reemplaza una rutina con sus ejercicios en orden (criterio 1). */
export async function guardarRutina(id: string | null, rutina: NuevaRutina): Promise<Rutina> {
  const rutinaId = id ?? crypto.randomUUID();
  const { error } = await supabase.from('rutina').upsert({ id: rutinaId, nombre: rutina.nombre.trim() });
  if (error) throw error;
  const { error: errorBorrar } = await supabase.from('ejercicio_rutina').delete().eq('rutina_id', rutinaId);
  if (errorBorrar) throw errorBorrar;
  const { error: errorEnlaces } = await supabase
    .from('ejercicio_rutina')
    .insert(rutina.ejercicios.map((ejercicioId, orden) => ({ rutina_id: rutinaId, ejercicio_id: ejercicioId, orden })));
  if (errorEnlaces) throw errorEnlaces;
  return { id: rutinaId, nombre: rutina.nombre.trim(), ejercicios: [...rutina.ejercicios] };
}

export interface PlanVigente extends Plan {
  readonly id: string;
}

export interface ContextoDeRutina {
  /** Última sesión de cada ejercicio en esta rutina ("Anterior", criterio 3). */
  readonly anteriores: Readonly<Record<string, SesionAnterior>>;
  /** Plan vigente por ejercicio: el más reciente sin usar. */
  readonly planes: Readonly<Record<string, PlanVigente>>;
  /** Id del check-in de hoy de este hábito, si ya existe (la sesión lo reemplaza). */
  readonly checkInDeHoy: string | null;
}

const SESIONES_A_REVISAR = 30;

export async function leerContextoDeRutina(rutinaId: string, habitoId: string, hoy: string): Promise<ContextoDeRutina> {
  const [sesiones, planes, deHoy] = await Promise.all([
    supabase
      .from('check_in')
      .select('id, fecha')
      .eq('datos->>rutinaId', rutinaId)
      .lt('fecha', hoy)
      .order('fecha', { ascending: false })
      .limit(SESIONES_A_REVISAR),
    supabase
      .from('plan_ejercicio')
      .select('id, ejercicio_id, peso_kg, repeticiones')
      .eq('rutina_id', rutinaId)
      .is('usado_en_check_in_id', null)
      .order('creado_en', { ascending: false }),
    supabase.from('check_in').select('id').eq('habito_id', habitoId).eq('fecha', hoy).eq('secuencia', 1).maybeSingle(),
  ]);
  if (sesiones.error) throw sesiones.error;
  if (planes.error) throw planes.error;
  if (deHoy.error) throw deHoy.error;

  const fechaDeCheckIn = new Map(sesiones.data.map((fila) => [fila.id, fila.fecha] as const));
  const anteriores: Record<string, SesionAnterior> = {};
  if (fechaDeCheckIn.size > 0) {
    const series = await supabase
      .from('serie')
      .select('check_in_id, ejercicio_id, orden, peso_kg, repeticiones, rir')
      .in('check_in_id', [...fechaDeCheckIn.keys()])
      .order('orden', { ascending: true });
    if (series.error) throw series.error;
    // Para cada ejercicio, la sesión más reciente (las fechas vienen de más nueva a más vieja).
    for (const [checkInId, fecha] of fechaDeCheckIn) {
      for (const fila of series.data.filter((serie) => serie.check_in_id === checkInId)) {
        const existente = anteriores[fila.ejercicio_id];
        if (existente && existente.fecha !== fecha) continue;
        const serie = { pesoKg: Number(fila.peso_kg), repeticiones: fila.repeticiones, rir: fila.rir };
        anteriores[fila.ejercicio_id] = { fecha, series: [...(existente?.series ?? []), serie] };
      }
    }
  }

  const vigentes: Record<string, PlanVigente> = {};
  for (const fila of planes.data) {
    vigentes[fila.ejercicio_id] ??= { id: fila.id, pesoKg: Number(fila.peso_kg), repeticiones: fila.repeticiones };
  }
  return { anteriores, planes: vigentes, checkInDeHoy: deHoy.data?.id ?? null };
}

/** Guarda la sesión completa o nada (RPC `guardar_sesion_fuerza`). */
export async function guardarSesion(sesion: SesionPorGuardar): Promise<string> {
  const { data, error } = await supabase.rpc('guardar_sesion_fuerza', { sesion: sesion as unknown as Json });
  if (error) throw error;
  return data;
}
