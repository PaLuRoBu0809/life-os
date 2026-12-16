// @vitest-environment node
// Spec 010 contra Supabase local: notas enlazadas, "Sin enlace" al borrar el libro y búsqueda sin tildes (HU-73, 74).
import { beforeAll, describe, expect, it } from 'vitest';
import { supabase } from '@/shared/supabase/cliente.ts';
import { crearLibroDePrueba } from '@/test/lectura.ts';
import type { NotaPorGuardar } from '../domain/nota.ts';
import { buscarNotas, guardarNota, leerNotas } from './notas.ts';

const VACIA: NotaPorGuardar = { titulo: '', idea: '', cuerpo: '', resumen: '', explicaloSimple: '', etiquetas: [] };

describe('Notas en Supabase (spec 010)', () => {
  beforeAll(async () => {
    const { error } = await supabase.auth.signUp({ email: `prueba-${crypto.randomUUID()}@lifeos.prueba`, password: 'clave-de-prueba-123' });
    if (error) throw error;
  });

  it('busca "rls usuarios" sin importar tildes ni plural (HU-74)', async () => {
    await guardarNota(null, { ...VACIA, idea: 'Probar RLS con dos usuarios' }, null);
    await guardarNota(null, { ...VACIA, idea: 'Nada que ver' }, null);
    expect((await buscarNotas('rls usuarios')).map((nota) => nota.idea)).toEqual(['Probar RLS con dos usuarios']);
    expect((await buscarNotas('Probár'))).toHaveLength(1);
  });

  it('al borrar el libro, la nota sigue y queda "Sin enlace" (HU-73)', async () => {
    const libroId = await crearLibroDePrueba(supabase);
    const creada = await guardarNota(null, { ...VACIA, titulo: 'Del libro', idea: 'Sistemas' }, { entidad: 'LIBRO', entidadId: libroId });
    expect(creada).toMatchObject({ entidad: 'LIBRO', entidadId: libroId });
    await supabase.from('libro').delete().eq('id', libroId).throwOnError();
    const despues = (await leerNotas()).find((nota) => nota.id === creada.id);
    expect(despues).toMatchObject({ entidad: 'LIBRO', entidadId: null });
  });

  it('editar conserva el enlace', async () => {
    const libroId = await crearLibroDePrueba(supabase);
    const creada = await guardarNota(null, { ...VACIA, idea: 'Antes' }, { entidad: 'LIBRO', entidadId: libroId });
    const editada = await guardarNota(creada.id, { ...VACIA, idea: 'Después', etiquetas: ['lectura'] }, null);
    expect(editada).toMatchObject({ idea: 'Después', etiquetas: ['lectura'], entidad: 'LIBRO', entidadId: libroId });
  });
});
