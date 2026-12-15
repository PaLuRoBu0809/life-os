// @vitest-environment node
// Criterio 3 de la spec 001: B no ve ni modifica los datos de A. Plantilla para cada tabla nueva (R0.6).
import { beforeAll, describe, expect, it } from 'vitest';
import { crearClienteDePrueba, crearUsuariosDePrueba, type UsuarioDePrueba } from '@/test/rls.ts';

describe('RLS de perfil', () => {
  let a: UsuarioDePrueba;
  let b: UsuarioDePrueba;

  beforeAll(async () => {
    ({ a, b } = await crearUsuariosDePrueba());
  });

  it('A ve solo su propio perfil', async () => {
    const { data } = await a.cliente.from('perfil').select('user_id').throwOnError();
    expect(data).toEqual([{ user_id: a.userId }]);
  });

  it('B no ve el perfil de A', async () => {
    const { data } = await b.cliente.from('perfil').select().eq('user_id', a.userId).throwOnError();
    expect(data).toEqual([]);
  });

  it('B no puede actualizar el perfil de A', async () => {
    const { count } = await b.cliente
      .from('perfil')
      .update({ nombre_visible: 'Intruso' }, { count: 'exact' })
      .eq('user_id', a.userId)
      .throwOnError();
    expect(count).toBe(0);
    const { data } = await a.cliente.from('perfil').select('nombre_visible').eq('user_id', a.userId).single().throwOnError();
    expect(data.nombre_visible).not.toBe('Intruso');
  });

  it('A no puede pasarse su perfil a B', async () => {
    const { error } = await a.cliente.from('perfil').update({ user_id: b.userId }).eq('user_id', a.userId);
    expect(error).not.toBeNull();
  });

  it('nadie inserta ni borra perfiles desde el cliente', async () => {
    const insertar = await b.cliente.from('perfil').insert({ user_id: a.userId, nombre_visible: 'Intruso' });
    expect(insertar.error?.code).toBe('42501'); // permiso denegado
    const borrar = await b.cliente.from('perfil').delete().eq('user_id', a.userId);
    expect(borrar.error?.code).toBe('42501');
  });

  it('sin sesión no se ve ningún perfil', async () => {
    const { error } = await crearClienteDePrueba().from('perfil').select();
    expect(error?.code).toBe('42501'); // anon no tiene permisos sobre perfil
  });
});
