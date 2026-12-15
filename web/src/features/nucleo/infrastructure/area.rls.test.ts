// @vitest-environment node
// Spec 002, criterios 1 y 2.
import { crearArea } from '@/test/nucleo.ts';
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';

probarRlsDeTabla({
  tabla: 'area',
  crearFila: (usuario) => crearArea(usuario.cliente),
  insertarConUserId: (usuario, userIdAjeno) => usuario.cliente.from('area').insert({ user_id: userIdAjeno, nombre: 'Intrusa' }),
  actualizar: (cliente, id) => cliente.from('area').update({ nombre: 'Intrusa' }, { count: 'exact' }).eq('id', id),
});
