// @vitest-environment node
// Spec 008: RLS de libro y sesion_lectura con dos usuarios.
import { crearCheckInDeLectura, crearLibroDePrueba } from '@/test/lectura.ts';
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';

probarRlsDeTabla({
  tabla: 'libro',
  crearFila: (usuario) => crearLibroDePrueba(usuario.cliente),
  insertarConUserId: (usuario, userIdAjeno) => usuario.cliente.from('libro').insert({ user_id: userIdAjeno, titulo: 'Intruso', paginas_total: 10 }),
  actualizar: (cliente, id) => cliente.from('libro').update({ titulo: 'Intruso' }, { count: 'exact' }).eq('id', id),
});

probarRlsDeTabla({
  tabla: 'sesion_lectura',
  crearFila: async (usuario) => {
    const { checkInId, libroId } = await crearCheckInDeLectura(usuario.cliente);
    const { data } = await usuario.cliente
      .from('sesion_lectura')
      .insert({ check_in_id: checkInId, libro_id: libroId, minutos: 20, pagina_final: 40 })
      .select('id')
      .single()
      .throwOnError();
    return data.id;
  },
  insertarConUserId: async (usuario, userIdAjeno) => {
    const { checkInId, libroId } = await crearCheckInDeLectura(usuario.cliente);
    return usuario.cliente.from('sesion_lectura').insert({ user_id: userIdAjeno, check_in_id: checkInId, libro_id: libroId, minutos: 20, pagina_final: 40 });
  },
  actualizar: (cliente, id) => cliente.from('sesion_lectura').update({ minutos: 99 }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const { checkInId } = await crearCheckInDeLectura(dueno.cliente);
    const libroId = await crearLibroDePrueba(intruso.cliente);
    return intruso.cliente.from('sesion_lectura').insert({ check_in_id: checkInId, libro_id: libroId, minutos: 20, pagina_final: 40 });
  },
});
