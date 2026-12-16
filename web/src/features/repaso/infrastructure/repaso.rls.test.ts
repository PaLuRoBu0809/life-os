// @vitest-environment node
// Spec 014: RLS de pregunta, registro_repaso y repaso (clave pregunta_id) con dos usuarios.
import { beforeAll, describe, expect, it } from 'vitest';
import { crearHabilidadDePrueba } from '@/test/habilidad.ts';
import { crearUsuariosDePrueba, type UsuarioDePrueba } from '@/test/rls.ts';
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';
import type { ClienteSupabase } from '@/shared/supabase/cliente.ts';

const PERMISO_DENEGADO = '42501';

async function crearPregunta(cliente: ClienteSupabase): Promise<string> {
  const { data } = await cliente.from('pregunta').insert({ enunciado: '¿Qué es un tensor?', respuesta: 'Un arreglo de n dimensiones' }).select('id').single().throwOnError();
  return data.id;
}

probarRlsDeTabla({
  tabla: 'pregunta',
  crearFila: (usuario) => crearPregunta(usuario.cliente),
  insertarConUserId: (usuario, userIdAjeno) => usuario.cliente.from('pregunta').insert({ user_id: userIdAjeno, enunciado: 'X', respuesta: 'Y' }),
  actualizar: (cliente, id) => cliente.from('pregunta').update({ enunciado: 'Intrusa' }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => intruso.cliente.from('pregunta').insert({ enunciado: 'X', respuesta: 'Y', habilidad_id: await crearHabilidadDePrueba(dueno.cliente) }),
});

probarRlsDeTabla({
  tabla: 'registro_repaso',
  crearFila: async (usuario) => {
    const preguntaId = await crearPregunta(usuario.cliente);
    return (await usuario.cliente.from('registro_repaso').insert({ pregunta_id: preguntaId, calificacion: 3, fecha: '2026-12-16' }).select('id').single().throwOnError()).data.id;
  },
  insertarConUserId: async (usuario, userIdAjeno) =>
    usuario.cliente.from('registro_repaso').insert({ user_id: userIdAjeno, pregunta_id: await crearPregunta(usuario.cliente), calificacion: 3, fecha: '2026-12-16' }),
  actualizar: (cliente, id) => cliente.from('registro_repaso').update({ calificacion: 1 }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) =>
    intruso.cliente.from('registro_repaso').insert({ pregunta_id: await crearPregunta(dueno.cliente), calificacion: 3, fecha: '2026-12-16' }),
});

describe('RLS de repaso (clave pregunta_id)', () => {
  let a: UsuarioDePrueba;
  let b: UsuarioDePrueba;
  let preguntaDeA: string;

  beforeAll(async () => {
    ({ a, b } = await crearUsuariosDePrueba());
    preguntaDeA = await crearPregunta(a.cliente);
  });

  it('cada pregunta nace con su repaso y solo su dueño lo ve', async () => {
    const { count: deA } = await a.cliente.from('repaso').select('pregunta_id', { count: 'exact', head: true }).eq('pregunta_id', preguntaDeA).throwOnError();
    const { count: deB } = await b.cliente.from('repaso').select('pregunta_id', { count: 'exact', head: true }).eq('pregunta_id', preguntaDeA).throwOnError();
    expect(deA).toBe(1);
    expect(deB).toBe(0);
  });

  it('B no puede cambiar ni borrar el repaso de A', async () => {
    const { count: cambiados } = await b.cliente.from('repaso').update({ ultima_calificacion: 1 }, { count: 'exact' }).eq('pregunta_id', preguntaDeA).throwOnError();
    const { count: borrados } = await b.cliente.from('repaso').delete({ count: 'exact' }).eq('pregunta_id', preguntaDeA).throwOnError();
    expect(cambiados).toBe(0);
    expect(borrados).toBe(0);
  });

  it('B no puede responder la pregunta de A ni crear su repaso', async () => {
    const { error } = await b.cliente.rpc('responder_repaso', { p_pregunta_id: preguntaDeA, p_calificacion: 3, p_estado_fsrs: {}, p_vence_en: new Date().toISOString(), p_fecha: '2026-12-16' });
    expect(error?.code).toBe('P0002');
    const { error: alInsertar } = await b.cliente.from('repaso').insert({ pregunta_id: preguntaDeA });
    expect(alInsertar?.code).toBe(PERMISO_DENEGADO);
  });
});
