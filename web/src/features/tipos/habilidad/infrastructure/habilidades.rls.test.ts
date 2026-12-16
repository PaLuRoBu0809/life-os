// @vitest-environment node
// Spec 013: RLS de las tres tablas de Habilidad con dos usuarios.
import { crearCheckInDeHabilidad, crearHabilidadDePrueba } from '@/test/habilidad.ts';
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';

probarRlsDeTabla({
  tabla: 'habilidad',
  crearFila: (usuario) => crearHabilidadDePrueba(usuario.cliente),
  insertarConUserId: (usuario, userIdAjeno) => usuario.cliente.from('habilidad').insert({ user_id: userIdAjeno, nombre: 'Intrusa' }),
  actualizar: (cliente, id) => cliente.from('habilidad').update({ nombre: 'Intrusa' }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const { data } = await dueno.cliente.from('area').insert({ nombre: 'Ajena' }).select('id').single().throwOnError();
    return intruso.cliente.from('habilidad').insert({ nombre: 'Intrusa', area_id: data.id });
  },
});

probarRlsDeTabla({
  tabla: 'habilidad_relacion',
  crearFila: async (usuario) => {
    const origen = await crearHabilidadDePrueba(usuario.cliente, 'Python');
    const destino = await crearHabilidadDePrueba(usuario.cliente, 'NumPy');
    return (await usuario.cliente.from('habilidad_relacion').insert({ origen_id: origen, destino_id: destino }).select('id').single().throwOnError()).data.id;
  },
  insertarConUserId: async (usuario, userIdAjeno) => {
    const origen = await crearHabilidadDePrueba(usuario.cliente, 'Python');
    const destino = await crearHabilidadDePrueba(usuario.cliente, 'NumPy');
    return usuario.cliente.from('habilidad_relacion').insert({ user_id: userIdAjeno, origen_id: origen, destino_id: destino });
  },
  actualizar: (cliente, id) => cliente.from('habilidad_relacion').update({ creado_en: new Date().toISOString() }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const propia = await crearHabilidadDePrueba(intruso.cliente, 'Python');
    const ajena = await crearHabilidadDePrueba(dueno.cliente, 'NumPy');
    return intruso.cliente.from('habilidad_relacion').insert({ origen_id: propia, destino_id: ajena });
  },
});

probarRlsDeTabla({
  tabla: 'sesion_habilidad',
  crearFila: async (usuario) => {
    const { checkInId, habilidadId } = await crearCheckInDeHabilidad(usuario.cliente);
    return (await usuario.cliente.from('sesion_habilidad').insert({ check_in_id: checkInId, habilidad_id: habilidadId, minutos: 30 }).select('id').single().throwOnError()).data.id;
  },
  insertarConUserId: async (usuario, userIdAjeno) => {
    const { checkInId, habilidadId } = await crearCheckInDeHabilidad(usuario.cliente);
    return usuario.cliente.from('sesion_habilidad').insert({ user_id: userIdAjeno, check_in_id: checkInId, habilidad_id: habilidadId, minutos: 30 });
  },
  actualizar: (cliente, id) => cliente.from('sesion_habilidad').update({ minutos: 999 }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const { checkInId } = await crearCheckInDeHabilidad(intruso.cliente);
    const ajena = await crearHabilidadDePrueba(dueno.cliente);
    return intruso.cliente.from('sesion_habilidad').insert({ check_in_id: checkInId, habilidad_id: ajena, minutos: 30 });
  },
});
