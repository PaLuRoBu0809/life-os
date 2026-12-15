// @vitest-environment node
// Spec 002, criterios 1 y 2.
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';

probarRlsDeTabla({
  tabla: 'nota',
  crearFila: async (usuario) => {
    const { data } = await usuario.cliente
      .from('nota')
      .insert({ titulo: 'Idea del día', cuerpo: 'Dormir bien mejora el entreno' })
      .select('id')
      .single()
      .throwOnError();
    return data.id;
  },
  insertarConUserId: (usuario, userIdAjeno) => usuario.cliente.from('nota').insert({ user_id: userIdAjeno, titulo: 'Intrusa' }),
  actualizar: (cliente, id) => cliente.from('nota').update({ titulo: 'Intrusa' }, { count: 'exact' }).eq('id', id),
});
