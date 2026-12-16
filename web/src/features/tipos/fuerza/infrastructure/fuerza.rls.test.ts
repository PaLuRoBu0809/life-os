// @vitest-environment node
// Spec 005: RLS de las cinco tablas de Fuerza con dos usuarios.
import { crearCheckInDeFuerza, crearEjercicioDePrueba, crearRutinaDePrueba } from '@/test/fuerza.ts';
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';

probarRlsDeTabla({
  tabla: 'ejercicio',
  crearFila: (usuario) => crearEjercicioDePrueba(usuario.cliente),
  insertarConUserId: (usuario, userIdAjeno) => usuario.cliente.from('ejercicio').insert({ user_id: userIdAjeno, nombre: 'Intruso', grupo_muscular: 'OTRO' }),
  actualizar: (cliente, id) => cliente.from('ejercicio').update({ nombre: 'Intruso' }, { count: 'exact' }).eq('id', id),
});

probarRlsDeTabla({
  tabla: 'rutina',
  crearFila: async (usuario) => (await usuario.cliente.from('rutina').insert({ nombre: 'Pierna' }).select('id').single().throwOnError()).data.id,
  insertarConUserId: (usuario, userIdAjeno) => usuario.cliente.from('rutina').insert({ user_id: userIdAjeno, nombre: 'Intrusa' }),
  actualizar: (cliente, id) => cliente.from('rutina').update({ nombre: 'Intrusa' }, { count: 'exact' }).eq('id', id),
});

probarRlsDeTabla({
  tabla: 'ejercicio_rutina',
  crearFila: async (usuario) => {
    const { rutinaId } = await crearRutinaDePrueba(usuario.cliente);
    const { data } = await usuario.cliente.from('ejercicio_rutina').select('id').eq('rutina_id', rutinaId).single().throwOnError();
    return data.id;
  },
  insertarConUserId: async (usuario, userIdAjeno) => {
    const { rutinaId, ejercicioId } = await crearRutinaDePrueba(usuario.cliente);
    return usuario.cliente.from('ejercicio_rutina').insert({ user_id: userIdAjeno, rutina_id: rutinaId, ejercicio_id: ejercicioId, orden: 1 });
  },
  actualizar: (cliente, id) => cliente.from('ejercicio_rutina').update({ orden: 5 }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const { rutinaId } = await crearRutinaDePrueba(dueno.cliente);
    const ejercicioId = await crearEjercicioDePrueba(intruso.cliente);
    return intruso.cliente.from('ejercicio_rutina').insert({ rutina_id: rutinaId, ejercicio_id: ejercicioId, orden: 1 });
  },
});

probarRlsDeTabla({
  tabla: 'serie',
  crearFila: async (usuario) => {
    const { checkInId, ejercicioId } = await crearCheckInDeFuerza(usuario.cliente);
    const { data } = await usuario.cliente
      .from('serie')
      .insert({ check_in_id: checkInId, ejercicio_id: ejercicioId, orden: 0, peso_kg: 60, repeticiones: 8 })
      .select('id')
      .single()
      .throwOnError();
    return data.id;
  },
  insertarConUserId: async (usuario, userIdAjeno) => {
    const { checkInId, ejercicioId } = await crearCheckInDeFuerza(usuario.cliente);
    return usuario.cliente.from('serie').insert({ user_id: userIdAjeno, check_in_id: checkInId, ejercicio_id: ejercicioId, orden: 0, peso_kg: 60, repeticiones: 8 });
  },
  actualizar: (cliente, id) => cliente.from('serie').update({ repeticiones: 20 }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const { checkInId } = await crearCheckInDeFuerza(dueno.cliente);
    const ejercicioId = await crearEjercicioDePrueba(intruso.cliente);
    return intruso.cliente.from('serie').insert({ check_in_id: checkInId, ejercicio_id: ejercicioId, orden: 0, peso_kg: 60, repeticiones: 8 });
  },
});

probarRlsDeTabla({
  tabla: 'plan_ejercicio',
  crearFila: async (usuario) => {
    const { rutinaId, ejercicioId } = await crearRutinaDePrueba(usuario.cliente);
    const { data } = await usuario.cliente
      .from('plan_ejercicio')
      .insert({ rutina_id: rutinaId, ejercicio_id: ejercicioId, peso_kg: 47.5, repeticiones: 5, origen: 'USUARIO' })
      .select('id')
      .single()
      .throwOnError();
    return data.id;
  },
  insertarConUserId: async (usuario, userIdAjeno) => {
    const { rutinaId, ejercicioId } = await crearRutinaDePrueba(usuario.cliente);
    return usuario.cliente.from('plan_ejercicio').insert({ user_id: userIdAjeno, rutina_id: rutinaId, ejercicio_id: ejercicioId, peso_kg: 47.5, repeticiones: 5, origen: 'USUARIO' });
  },
  actualizar: (cliente, id) => cliente.from('plan_ejercicio').update({ repeticiones: 9 }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const { rutinaId } = await crearRutinaDePrueba(dueno.cliente);
    const ejercicioId = await crearEjercicioDePrueba(intruso.cliente);
    return intruso.cliente.from('plan_ejercicio').insert({ rutina_id: rutinaId, ejercicio_id: ejercicioId, peso_kg: 47.5, repeticiones: 5, origen: 'USUARIO' });
  },
});
