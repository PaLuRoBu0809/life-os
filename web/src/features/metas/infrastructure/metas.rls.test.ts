// @vitest-environment node
// Spec 015: RLS de revision_semanal con dos usuarios.
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';

let semanas = 0;
// Cada fila en una semana distinta (única por usuario y semana).
const proximoLunes = (): string => {
  semanas += 1;
  return new Date(Date.UTC(2026, 0, 5 + semanas * 7)).toISOString().slice(0, 10);
};

probarRlsDeTabla({
  tabla: 'revision_semanal',
  crearFila: async (usuario) =>
    (await usuario.cliente.from('revision_semanal').insert({ semana: proximoLunes(), prioridades: ['Dormir 7 h'] }).select('id').single().throwOnError()).data.id,
  insertarConUserId: (usuario, userIdAjeno) => usuario.cliente.from('revision_semanal').insert({ user_id: userIdAjeno, semana: proximoLunes() }),
  actualizar: (cliente, id) => cliente.from('revision_semanal').update({ funciono: 'Intruso' }, { count: 'exact' }).eq('id', id),
});
