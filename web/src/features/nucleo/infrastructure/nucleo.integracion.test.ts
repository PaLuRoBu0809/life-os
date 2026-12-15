// @vitest-environment node
// Spec 002 · criterios 3 a 10 contra Supabase local (`npm run test:integracion`).
import { beforeAll, describe, expect, it } from 'vitest';
import type { ClienteSupabase } from '@/shared/supabase/cliente.ts';
import { crearArea, crearAreaYHabito, crearCheckIn, crearObjetivo } from '@/test/nucleo.ts';
import { crearUsuarioDePrueba, crearUsuariosDePrueba, type UsuarioDePrueba } from '@/test/rls.ts';

const CODIGOS = { UNICO: '23505', CHECK: '23514', TRIGGER: 'P0001' } as const;
const PISTA_HORIZONTE = 'La meta padre debe tener un horizonte mayor';

describe('check_in: unicidad y checks (criterios 3 y 4)', () => {
  let cliente: ClienteSupabase;
  let habitoId: string;

  beforeAll(async () => {
    ({ cliente } = await crearUsuarioDePrueba());
    ({ habitoId } = await crearAreaYHabito(cliente));
  });

  it('rechaza el mismo (habito, fecha, secuencia) y acepta otra secuencia (P-08)', async () => {
    await crearCheckIn(cliente, habitoId, '2026-12-01');
    const repetido = await cliente.from('check_in').insert({ habito_id: habitoId, fecha: '2026-12-01', estado: 'HECHO' });
    expect(repetido.error?.code).toBe(CODIGOS.UNICO);
    const segunda = await cliente
      .from('check_in')
      .insert({ habito_id: habitoId, fecha: '2026-12-01', secuencia: 2, estado: 'PARCIAL' });
    expect(segunda.error).toBeNull();
  });

  it('NO_HECHO exige motivo', async () => {
    const sinMotivo = await cliente.from('check_in').insert({ habito_id: habitoId, fecha: '2026-12-02', estado: 'NO_HECHO' });
    expect(sinMotivo.error?.code).toBe(CODIGOS.CHECK);
    const conMotivo = await cliente
      .from('check_in')
      .insert({ habito_id: habitoId, fecha: '2026-12-02', estado: 'NO_HECHO', motivo_no_hecho: 'CANSANCIO' });
    expect(conMotivo.error).toBeNull();
  });

  it.each([
    { energia: 0 },
    { energia: 6 },
    { esfuerzo: 0 },
    { esfuerzo: 11 },
    { motivo_no_hecho: 'PEREZA' },
    { estado: 'TAL_VEZ' },
  ])('rechaza valores fuera de rango: %o', async (cambio) => {
    const { error } = await cliente.from('check_in').insert({ habito_id: habitoId, fecha: '2026-12-03', estado: 'HECHO', ...cambio });
    expect(error?.code).toBe(CODIGOS.CHECK);
  });

  it('acepta energía 1–5 y esfuerzo 1–10 en los bordes', async () => {
    const { error } = await cliente
      .from('check_in')
      .insert({ habito_id: habitoId, fecha: '2026-12-04', estado: 'HECHO', energia: 5, esfuerzo: 10 });
    expect(error).toBeNull();
  });
});

describe('objetivo: padre, horizonte y periodo (criterios 5, 6 y 7)', () => {
  let a: UsuarioDePrueba;
  let b: UsuarioDePrueba;
  let areaId: string;
  let trimestral: string;

  beforeAll(async () => {
    ({ a, b } = await crearUsuariosDePrueba());
    areaId = await crearArea(a.cliente);
    trimestral = await crearObjetivo(a.cliente, areaId, {
      horizonte: 'TRIMESTRAL',
      periodo_inicio: '2027-01-01',
      periodo_fin: '2027-03-31',
    });
  });

  it('acepta un hijo de horizonte menor', async () => {
    const mensual = await crearObjetivo(a.cliente, areaId, {
      horizonte: 'MENSUAL',
      periodo_inicio: '2027-01-01',
      periodo_fin: '2027-01-31',
      objetivo_padre_id: trimestral,
    });
    expect(mensual).toBeTruthy();
  });

  it.each(['TRIMESTRAL', 'SEMESTRAL'] as const)('rechaza un hijo con horizonte %s (igual o mayor)', async (horizonte) => {
    const { error } = await a.cliente.from('objetivo').insert({
      area_id: areaId,
      resultado: 'Hijo mal puesto',
      horizonte,
      periodo_inicio: '2027-01-01',
      periodo_fin: '2027-06-30',
      objetivo_padre_id: trimestral,
    });
    expect(error?.code).toBe(CODIGOS.TRIGGER);
    expect(error?.hint).toBe(PISTA_HORIZONTE);
  });

  it('rechaza colgarse de la meta de otro usuario', async () => {
    const areaDeB = await crearArea(b.cliente);
    const { error } = await b.cliente.from('objetivo').insert({
      area_id: areaDeB,
      resultado: 'Intruso',
      horizonte: 'DIARIO',
      periodo_inicio: '2027-01-01',
      periodo_fin: '2027-01-01',
      objetivo_padre_id: trimestral,
    });
    expect(error?.code).toBe(CODIGOS.TRIGGER);
  });

  it('rechaza un cambio de horizonte que deja al hijo igual o por encima del padre', async () => {
    const semanal = await crearObjetivo(a.cliente, areaId, { objetivo_padre_id: trimestral });
    const { error } = await a.cliente.from('objetivo').update({ horizonte: 'SEMESTRAL' }).eq('id', semanal);
    expect(error?.hint).toBe(PISTA_HORIZONTE);
  });

  it('al borrar el padre, los hijos quedan sin padre y no se borran', async () => {
    const padre = await crearObjetivo(a.cliente, areaId, { horizonte: 'MENSUAL', periodo_fin: '2027-01-13' });
    const hijo = await crearObjetivo(a.cliente, areaId, { horizonte: 'DIARIO', periodo_fin: '2026-12-14', objetivo_padre_id: padre });
    await a.cliente.from('objetivo').delete().eq('id', padre).throwOnError();
    const { data } = await a.cliente.from('objetivo').select('objetivo_padre_id').eq('id', hijo).single().throwOnError();
    expect(data.objetivo_padre_id).toBeNull();
  });

  it('rechaza un periodo que termina antes de empezar', async () => {
    const { error } = await a.cliente.from('objetivo').insert({
      area_id: areaId,
      resultado: 'Al revés',
      horizonte: 'SEMANAL',
      periodo_inicio: '2027-01-07',
      periodo_fin: '2027-01-01',
    });
    expect(error?.code).toBe(CODIGOS.CHECK);
  });
});

describe('nota: búsqueda y enlaces (criterios 8 y 9)', () => {
  let cliente: ClienteSupabase;

  beforeAll(async () => {
    ({ cliente } = await crearUsuarioDePrueba());
    await cliente
      .from('nota')
      .insert([
        { titulo: 'Sesión de pierna', idea: 'Calentar antes', cuerpo: 'Sentadilla pesada' },
        { titulo: 'Lectura', idea: 'Los hábitos atómicos se apilan', cuerpo: null },
        { titulo: 'Proyecto', idea: null, cuerpo: 'Publicar la versión del miércoles' },
      ])
      .throwOnError();
  });

  const buscarTitulos = async (consulta: string): Promise<readonly (string | null)[]> => {
    const { data } = await cliente.rpc('buscar_notas', { consulta }).throwOnError();
    return data.map((nota) => nota.titulo);
  };

  it.each([
    ['sesión', 'Sesión de pierna'],
    ['sesion', 'Sesión de pierna'],
    ['habitos', 'Lectura'],
    ['hábitos', 'Lectura'],
    ['miercoles', 'Proyecto'],
  ])('"%s" encuentra la nota "%s" (título, idea o cuerpo; con o sin tildes)', async (consulta, titulo) => {
    expect(await buscarTitulos(consulta)).toEqual([titulo]);
  });

  it('una consulta sin coincidencias no devuelve nada', async () => {
    expect(await buscarTitulos('natación')).toEqual([]);
  });

  it.each(['CHECK_IN', 'HABITO', 'OBJETIVO'] as const)('al borrar el %s enlazado, la nota sigue con entidad_id nulo', async (entidad) => {
    const { areaId, habitoId } = await crearAreaYHabito(cliente);
    const ids = {
      CHECK_IN: () => crearCheckIn(cliente, habitoId),
      HABITO: () => Promise.resolve(habitoId),
      OBJETIVO: () => crearObjetivo(cliente, areaId),
    } as const;
    const tablas = { CHECK_IN: 'check_in', HABITO: 'habito', OBJETIVO: 'objetivo' } as const;
    const entidadId = await ids[entidad]();
    const { data: nota } = await cliente
      .from('nota')
      .insert({ titulo: `Enlazada a ${entidad}`, entidad, entidad_id: entidadId })
      .select('id')
      .single()
      .throwOnError();

    await cliente.from(tablas[entidad]).delete().eq('id', entidadId).throwOnError();

    const { data } = await cliente.from('nota').select('entidad, entidad_id').eq('id', nota.id).single().throwOnError();
    expect(data).toEqual({ entidad, entidad_id: null });
  });
});

describe('actualizado_en (criterio 10)', () => {
  let cliente: ClienteSupabase;

  beforeAll(async () => {
    ({ cliente } = await crearUsuarioDePrueba());
  });

  it('cada tabla del núcleo lo actualiza en cada update', async () => {
    const { areaId, habitoId } = await crearAreaYHabito(cliente);
    const objetivoId = await crearObjetivo(cliente, areaId);
    const checkInId = await crearCheckIn(cliente, habitoId);
    const { data: metrica } = await cliente
      .from('metrica_personalizada')
      .insert({ habito_id: habitoId, nombre: 'Agua', forma: 'NUMERO' })
      .select('id')
      .single()
      .throwOnError();
    const { data: nota } = await cliente.from('nota').insert({ titulo: 'Antes' }).select('id').single().throwOnError();

    const cambios = [
      () => cliente.from('area').update({ nombre: 'Salud y fuerza' }).eq('id', areaId).select('creado_en, actualizado_en').single(),
      () => cliente.from('objetivo').update({ resultado: 'Otro' }).eq('id', objetivoId).select('creado_en, actualizado_en').single(),
      () => cliente.from('habito').update({ accion: 'Otra' }).eq('id', habitoId).select('creado_en, actualizado_en').single(),
      () => cliente.from('check_in').update({ energia: 3 }).eq('id', checkInId).select('creado_en:registrado_en, actualizado_en').single(),
      () =>
        cliente.from('metrica_personalizada').update({ nombre: 'Vasos' }).eq('id', metrica.id).select('creado_en, actualizado_en').single(),
      () => cliente.from('nota').update({ titulo: 'Después' }).eq('id', nota.id).select('creado_en, actualizado_en').single(),
    ];

    for (const cambiar of cambios) {
      const { data, error } = await cambiar();
      expect(error).toBeNull();
      expect(new Date(data?.actualizado_en ?? 0).getTime()).toBeGreaterThan(new Date(data?.creado_en ?? 0).getTime());
    }
  });
});
