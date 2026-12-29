import { z } from 'zod';

import { AREAS_CON_BLOQUES, type AreaConBloques } from '@/shared/areas/areas';
import { guardarFila, idDeArea, usarBase } from '@/shared/datos';
import { escribirHora } from '@/shared/fechas/hora';

import { revisarHoras, type FallaDeHorario, type Horario } from '../domain/horario';
import { esZonaHoraria, LARGO_NOMBRE, type FallaDePerfil } from '../domain/perfil';

/**
 * Modelo de toda acción (ADR 0017): Zod valida, el dominio decide y `guardarFila` escribe en el teléfono.
 * No espera a la red: PowerSync sube el cambio después.
 */
const CambiosDePerfil = z.strictObject({
  nombre: z.string().trim().min(1).max(LARGO_NOMBRE).optional(),
  zonaHoraria: z.string().refine(esZonaHoraria).optional(),
});

type Resultado = { readonly ok: true } | { readonly ok: false; readonly falla: FallaDePerfil };

export async function cambiarPerfil(cambios: z.input<typeof CambiosDePerfil>): Promise<Resultado> {
  const leidos = CambiosDePerfil.safeParse(cambios);
  if (!leidos.success) {
    const enZona = leidos.error.issues.some(({ path }) => path[0] === 'zonaHoraria');
    return { ok: false, falla: enZona ? 'zona_invalida' : 'nombre_invalido' };
  }
  const { nombre, zonaHoraria } = leidos.data;
  await guardarFila('perfil', usarBase().dueno, {
    ...(nombre !== undefined && { nombre }),
    ...(zonaHoraria !== undefined && { zona_horaria: zonaHoraria }),
  });
  return { ok: true };
}

/** Deja activas estas áreas y apaga las demás. Una en pausa sigue así, salvo que se active (HU-AJU-02). */
export async function elegirAreas(activas: readonly AreaConBloques[]): Promise<void> {
  const elegidas = z.array(z.enum(AREAS_CON_BLOQUES)).parse(activas);
  const { base, dueno } = usarBase();
  const filas = await base.getAll<{ area: string; estado: string | null }>(
    'select area, estado from area_config',
  );
  for (const area of AREAS_CON_BLOQUES) {
    const antes = filas.find((fila) => fila.area === area)?.estado ?? 'apagada';
    const activa = elegidas.includes(area);
    if (activa === (antes === 'activa') || (!activa && antes === 'pausa')) continue;
    await guardarFila('area_config', idDeArea(dueno, area), {
      area,
      estado: activa ? 'activa' : 'apagada',
      pausada_desde: null,
    });
  }
}

const Minuto = z.int().min(0).max(1439);
const EsquemaDeHoras = z.strictObject({ despertar: Minuto.nullable(), cierre: Minuto });
const EsquemaDeHorario = z.object({
  entreSemana: EsquemaDeHoras,
  finDeSemana: EsquemaDeHoras.nullable(),
});

export type FallaAlGuardarHorario = {
  readonly parte: 'entreSemana' | 'finDeSemana';
  readonly falla: FallaDeHorario;
};

/** Guarda el horario base (HU-AJU-03). Devuelve qué falta, o `null` si quedó guardado. */
export async function cambiarHorario(
  horario: Pick<Horario, 'entreSemana' | 'finDeSemana'>,
): Promise<FallaAlGuardarHorario | null> {
  const { entreSemana, finDeSemana } = EsquemaDeHorario.parse(horario);
  const deSemana = revisarHoras(entreSemana);
  if (deSemana) return { parte: 'entreSemana', falla: deSemana };
  const deFin = finDeSemana && revisarHoras(finDeSemana);
  if (deFin) return { parte: 'finDeSemana', falla: deFin };

  await guardarFila('perfil', usarBase().dueno, {
    hora_despertar: escribirHora(entreSemana.despertar ?? 0),
    hora_cierre: escribirHora(entreSemana.cierre),
    horario_fin_semana:
      finDeSemana &&
      JSON.stringify({
        hora_despertar: escribirHora(finDeSemana.despertar ?? 0),
        hora_cierre: escribirHora(finDeSemana.cierre),
      }),
  });
  return null;
}
