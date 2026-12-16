// @vitest-environment node
// Spec 012: RLS de las cinco tablas de Proyecto con dos usuarios.
import { crearArea } from '@/test/nucleo.ts';
import { crearCheckInDeProyecto, crearIndicadorDePrueba, crearProyectoDePrueba } from '@/test/proyecto.ts';
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';

probarRlsDeTabla({
  tabla: 'proyecto',
  crearFila: async (usuario) => (await crearProyectoDePrueba(usuario.cliente)).proyectoId,
  insertarConUserId: async (usuario, userIdAjeno) => usuario.cliente.from('proyecto').insert({ user_id: userIdAjeno, area_id: await crearArea(usuario.cliente), nombre: 'Intruso' }),
  actualizar: (cliente, id) => cliente.from('proyecto').update({ nombre: 'Intruso' }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => intruso.cliente.from('proyecto').insert({ area_id: await crearArea(dueno.cliente), nombre: 'Intruso' }),
});

probarRlsDeTabla({
  tabla: 'check_in_proyecto',
  crearFila: async (usuario) => {
    const { checkInId, proyectoId } = await crearCheckInDeProyecto(usuario.cliente);
    return (await usuario.cliente.from('check_in_proyecto').insert({ check_in_id: checkInId, proyecto_id: proyectoId, horas_profundas: 2 }).select('id').single().throwOnError()).data.id;
  },
  insertarConUserId: async (usuario, userIdAjeno) => {
    const { checkInId, proyectoId } = await crearCheckInDeProyecto(usuario.cliente);
    return usuario.cliente.from('check_in_proyecto').insert({ user_id: userIdAjeno, check_in_id: checkInId, proyecto_id: proyectoId });
  },
  actualizar: (cliente, id) => cliente.from('check_in_proyecto').update({ avance: 'Intruso' }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const { checkInId } = await crearCheckInDeProyecto(intruso.cliente);
    const { proyectoId } = await crearProyectoDePrueba(dueno.cliente);
    return intruso.cliente.from('check_in_proyecto').insert({ check_in_id: checkInId, proyecto_id: proyectoId });
  },
});

probarRlsDeTabla({
  tabla: 'indicador_avance',
  crearFila: async (usuario) => (await crearIndicadorDePrueba(usuario.cliente)).indicadorId,
  insertarConUserId: async (usuario, userIdAjeno) => {
    const { proyectoId } = await crearProyectoDePrueba(usuario.cliente);
    return usuario.cliente.from('indicador_avance').insert({ user_id: userIdAjeno, proyecto_id: proyectoId, nombre: 'X', formula: { fuente: 'MANUAL' }, meta: 1 });
  },
  actualizar: (cliente, id) => cliente.from('indicador_avance').update({ nombre: 'Intruso' }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const { proyectoId } = await crearProyectoDePrueba(dueno.cliente);
    return intruso.cliente.from('indicador_avance').insert({ proyecto_id: proyectoId, nombre: 'X', formula: { fuente: 'MANUAL' }, meta: 1 });
  },
});

probarRlsDeTabla({
  tabla: 'indicador_semana',
  crearFila: async (usuario) => {
    const { indicadorId } = await crearIndicadorDePrueba(usuario.cliente);
    return (await usuario.cliente.from('indicador_semana').insert({ indicador_id: indicadorId, semana: '2026-12-14', valor: 3 }).select('id').single().throwOnError()).data.id;
  },
  insertarConUserId: async (usuario, userIdAjeno) => {
    const { indicadorId } = await crearIndicadorDePrueba(usuario.cliente);
    return usuario.cliente.from('indicador_semana').insert({ user_id: userIdAjeno, indicador_id: indicadorId, semana: '2026-12-14', valor: 3 });
  },
  actualizar: (cliente, id) => cliente.from('indicador_semana').update({ valor: 99 }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const { indicadorId } = await crearIndicadorDePrueba(dueno.cliente);
    return intruso.cliente.from('indicador_semana').insert({ indicador_id: indicadorId, semana: '2026-12-14', valor: 3 });
  },
});

probarRlsDeTabla({
  tabla: 'problema',
  crearFila: async (usuario) => {
    const { proyectoId } = await crearProyectoDePrueba(usuario.cliente);
    return (await usuario.cliente.from('problema').insert({ proyecto_id: proyectoId, semana: '2026-12-07', descripcion: 'Horas en rojo' }).select('id').single().throwOnError()).data.id;
  },
  insertarConUserId: async (usuario, userIdAjeno) => {
    const { proyectoId } = await crearProyectoDePrueba(usuario.cliente);
    return usuario.cliente.from('problema').insert({ user_id: userIdAjeno, proyecto_id: proyectoId, semana: '2026-12-07', descripcion: 'X' });
  },
  actualizar: (cliente, id) => cliente.from('problema').update({ causa: 'Intruso' }, { count: 'exact' }).eq('id', id),
  colgarDeFilaAjena: async (intruso, dueno) => {
    const { proyectoId } = await crearProyectoDePrueba(dueno.cliente);
    return intruso.cliente.from('problema').insert({ proyecto_id: proyectoId, semana: '2026-12-07', descripcion: 'X' });
  },
});
