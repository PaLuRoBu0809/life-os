import { supabase } from '@/shared/supabase/cliente.ts';
import type { Json } from '@/shared/supabase/tipos.ts';
import { esquemaRegistro, REFLEXION_VACIA, type RegistroCheckIn } from '../domain/checkIn.ts';

const COLUMNAS =
  'id, habito_id, fecha, nivel, estado, motivo_no_hecho, energia, esfuerzo, contexto, reflexion, datos' as const;

/** Un check-in por hábito y día (P-08): `secuencia > 1` solo para hábitos con varias sesiones, que aún no existen. */
const SECUENCIA_UNICA = 1;

export interface CheckInGuardado extends RegistroCheckIn {
  readonly id: string;
  readonly habitoId: string;
  readonly fecha: string;
  /** `check_in.datos` tal cual; cada tipo lo valida con su `esquemaDatos`. */
  readonly datos: unknown;
}

interface FilaCheckIn {
  readonly id: string;
  readonly habito_id: string;
  readonly fecha: string;
  readonly nivel: string;
  readonly estado: string;
  readonly motivo_no_hecho: string | null;
  readonly energia: number | null;
  readonly esfuerzo: number | null;
  readonly contexto: string[];
  readonly reflexion: Json;
  readonly datos: Json;
}

/** Valida la fila contra el mismo esquema que el formulario; si algo no encaja, se omite (no rompe Hoy). */
function aDominio(fila: FilaCheckIn): CheckInGuardado | null {
  const reflexion = typeof fila.reflexion === 'object' && fila.reflexion !== null ? fila.reflexion : {};
  const registro = esquemaRegistro.safeParse({
    nivel: fila.nivel,
    estado: fila.estado,
    motivoNoHecho: fila.motivo_no_hecho,
    energia: fila.energia,
    esfuerzo: fila.esfuerzo,
    contexto: fila.contexto,
    reflexion: { ...REFLEXION_VACIA, ...reflexion },
  });
  if (!registro.success) return null;
  return { ...registro.data, id: fila.id, habitoId: fila.habito_id, fecha: fila.fecha, datos: fila.datos };
}

export async function leerCheckInsDeFecha(fecha: string): Promise<readonly CheckInGuardado[]> {
  const { data, error } = await supabase
    .from('check_in')
    .select(COLUMNAS)
    .eq('fecha', fecha)
    .eq('secuencia', SECUENCIA_UNICA);
  if (error) throw error;
  return data.flatMap((fila) => aDominio(fila) ?? []);
}

/** Check-ins de un rango de fechas (constancia, KPIs y vista Semana), de más antiguo a más reciente. */
export async function leerCheckInsDeRango(desde: string, hasta: string): Promise<readonly CheckInGuardado[]> {
  const { data, error } = await supabase
    .from('check_in')
    .select(COLUMNAS)
    .gte('fecha', desde)
    .lte('fecha', hasta)
    .eq('secuencia', SECUENCIA_UNICA)
    .order('fecha', { ascending: true });
  if (error) throw error;
  return data.flatMap((fila) => aDominio(fila) ?? []);
}

export interface CheckInPorGuardar {
  /** Si ya hay check-in de ese día, su id: se edita en vez de crear otro. */
  readonly id: string | null;
  readonly habitoId: string;
  readonly fecha: string;
  readonly registro: RegistroCheckIn;
  /** Datos del tipo (ya validados por su formulario). `undefined` conserva los que había. */
  readonly datos?: NonNullable<Json> | undefined;
}

/** Crea o actualiza el check-in del día (upsert por hábito, fecha y secuencia). */
export async function guardarCheckIn({ id, habitoId, fecha, registro, datos }: CheckInPorGuardar): Promise<CheckInGuardado> {
  const { data, error } = await supabase
    .from('check_in')
    .upsert(
      {
        id: id ?? crypto.randomUUID(),
        habito_id: habitoId,
        fecha,
        secuencia: SECUENCIA_UNICA,
        nivel: registro.nivel,
        estado: registro.estado,
        motivo_no_hecho: registro.motivoNoHecho,
        energia: registro.energia,
        esfuerzo: registro.esfuerzo,
        contexto: [...registro.contexto],
        reflexion: { ...registro.reflexion, condicionales: { ...registro.reflexion.condicionales } },
        registrado_en: new Date().toISOString(),
        ...(datos === undefined ? {} : { datos }),
      },
      { onConflict: 'habito_id,fecha,secuencia' },
    )
    .select(COLUMNAS)
    .single();
  if (error) throw error;
  const guardado = aDominio(data);
  if (!guardado) throw new Error('El check-in guardado no cumple el esquema');
  return guardado;
}
