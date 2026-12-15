// @vitest-environment node
// Spec 002, criterios 1 y 2.
import { crearAreaYHabito } from '@/test/nucleo.ts';
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';

const METRICA = { nombre: 'Vasos de agua', forma: 'NUMERO', unidad: 'vasos' } as const;

probarRlsDeTabla({
  tabla: 'metrica_personalizada',
  crearFila: async (usuario) => {
    const { habitoId } = await crearAreaYHabito(usuario.cliente);
    const { data } = await usuario.cliente
      .from('metrica_personalizada')
      .insert({ ...METRICA, habito_id: habitoId })
      .select('id')
      .single()
      .throwOnError();
    return data.id;
  },
  insertarConUserId: async (usuario, userIdAjeno) => {
    const { habitoId } = await crearAreaYHabito(usuario.cliente);
    return usuario.cliente.from('metrica_personalizada').insert({ ...METRICA, user_id: userIdAjeno, habito_id: habitoId });
  },
  actualizar: (cliente, id) =>
    cliente.from('metrica_personalizada').update({ nombre: 'Intrusa' }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const { habitoId } = await crearAreaYHabito(dueno.cliente);
    return intruso.cliente.from('metrica_personalizada').insert({ ...METRICA, habito_id: habitoId });
  },
});
