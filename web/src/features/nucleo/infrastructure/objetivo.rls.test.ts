// @vitest-environment node
// Spec 002, criterios 1 y 2.
import { crearArea, crearObjetivo } from '@/test/nucleo.ts';
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';

const OBJETIVO = { resultado: 'Intruso', horizonte: 'SEMANAL', periodo_inicio: '2026-12-14', periodo_fin: '2026-12-20' } as const;

probarRlsDeTabla({
  tabla: 'objetivo',
  crearFila: async (usuario) => crearObjetivo(usuario.cliente, await crearArea(usuario.cliente)),
  insertarConUserId: async (usuario, userIdAjeno) =>
    usuario.cliente.from('objetivo').insert({ ...OBJETIVO, user_id: userIdAjeno, area_id: await crearArea(usuario.cliente) }),
  actualizar: (cliente, id) => cliente.from('objetivo').update({ resultado: 'Intruso' }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) =>
    intruso.cliente.from('objetivo').insert({ ...OBJETIVO, area_id: await crearArea(dueno.cliente) }),
});
