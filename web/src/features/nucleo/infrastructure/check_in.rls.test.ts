// @vitest-environment node
// Spec 002, criterios 1 y 2.
import { crearAreaYHabito, crearCheckIn } from '@/test/nucleo.ts';
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';

const CHECK_IN = { fecha: '2026-12-15', estado: 'HECHO' } as const;

probarRlsDeTabla({
  tabla: 'check_in',
  crearFila: async (usuario) => crearCheckIn(usuario.cliente, (await crearAreaYHabito(usuario.cliente)).habitoId),
  insertarConUserId: async (usuario, userIdAjeno) => {
    const { habitoId } = await crearAreaYHabito(usuario.cliente);
    return usuario.cliente.from('check_in').insert({ ...CHECK_IN, user_id: userIdAjeno, habito_id: habitoId });
  },
  actualizar: (cliente, id) => cliente.from('check_in').update({ estado: 'PARCIAL' }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const { habitoId } = await crearAreaYHabito(dueno.cliente);
    return intruso.cliente.from('check_in').insert({ ...CHECK_IN, habito_id: habitoId });
  },
});
