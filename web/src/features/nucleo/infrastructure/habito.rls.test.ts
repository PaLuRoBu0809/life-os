// @vitest-environment node
// Spec 002, criterios 1 y 2.
import { crearArea, crearAreaYHabito, crearObjetivo } from '@/test/nucleo.ts';
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';

const HABITO = { tipo: 'FUERZA', accion: 'Intruso' } as const;

probarRlsDeTabla({
  tabla: 'habito',
  crearFila: async (usuario) => (await crearAreaYHabito(usuario.cliente)).habitoId,
  insertarConUserId: async (usuario, userIdAjeno) =>
    usuario.cliente.from('habito').insert({ ...HABITO, user_id: userIdAjeno, area_id: await crearArea(usuario.cliente) }),
  actualizar: (cliente, id) => cliente.from('habito').update({ accion: 'Intruso' }, { count: 'exact' }).eq('id', id),
  // Área propia pero objetivo ajeno: también se rechaza.
  colgarDeFilaAjena: async (intruso, dueno) => {
    const objetivoAjeno = await crearObjetivo(dueno.cliente, await crearArea(dueno.cliente));
    return intruso.cliente
      .from('habito')
      .insert({ ...HABITO, area_id: await crearArea(intruso.cliente), objetivo_id: objetivoAjeno });
  },
});
