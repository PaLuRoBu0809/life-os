import {
  crearClienteDePrueba,
  crearDosUsuarios,
  crearUsuarioDePrueba,
  type UsuarioDePrueba,
} from './usuarios';

const TABLAS = [
  'perfil',
  'area_config',
  'dia',
  'bloque',
  'aviso',
  'config_avisos',
  'config_gym',
  'ejercicio',
  'rutina',
  'rutina_ejercicio',
  'ciclo',
  'ciclo_dia',
  'fase_gym',
  'medida_cuerpo',
  'meta_gym',
  'sesion_gym',
  'sesion_ejercicio',
  'serie',
  'resumen_dia',
] as const;
const PROHIBIDO = '42501';
const REFERENCIA_INVALIDA = '23503';
const CONDICION_INCUMPLIDA = '23514';

const DIA = { fecha: '2026-12-28' };
const BLOQUE = {
  inicio: '2026-12-28T12:00:00Z',
  fin: '2026-12-28T13:00:00Z',
  area: 'gimnasio',
};

async function crearDia({ cliente }: UsuarioDePrueba): Promise<string> {
  const id = crypto.randomUUID();
  await cliente
    .from('dia')
    .insert({ id, ...DIA })
    .throwOnError();
  return id;
}

/** Una fila de cada tabla del núcleo (el perfil ya nace con la cuenta). */
async function llenar(usuario: UsuarioDePrueba): Promise<void> {
  const { cliente, id } = usuario;
  const dia = await crearDia(usuario);
  const bloque = crypto.randomUUID();
  await cliente
    .from('bloque')
    .insert({ id: bloque, dia_id: dia, ...BLOQUE })
    .throwOnError();
  await cliente
    .from('area_config')
    .insert({ id: crypto.randomUUID(), area: 'gimnasio', estado: 'activa' })
    .throwOnError();
  await cliente
    .from('aviso')
    .insert({ id: crypto.randomUUID(), grupo: 'logros', tipo: 'prueba', texto: 'Hola' })
    .throwOnError();
  await cliente.from('config_avisos').insert({ id }).throwOnError();
  await cliente
    .from('resumen_dia')
    .insert({
      id: crypto.randomUUID(),
      ...DIA,
      planeados: 2,
      hechos: 1,
      parciales: 1,
      cumplimiento: 75,
      minutos: 90,
      version_formula: 1,
    })
    .throwOnError();
  await llenarGimnasio(usuario, bloque);
}

async function llenarGimnasio({ cliente, id }: UsuarioDePrueba, bloque: string): Promise<void> {
  const [ejercicio, rutina] = [crypto.randomUUID(), crypto.randomUUID()];
  const { fecha } = DIA;
  await cliente
    .from('ejercicio')
    .insert({ id: ejercicio, nombre: 'Press de banca', grupo_principal: 'pecho' })
    .throwOnError();
  await cliente.from('rutina').insert({ id: rutina, nombre: 'Torso' }).throwOnError();
  await cliente
    .from('rutina_ejercicio')
    .insert({ id: crypto.randomUUID(), rutina_id: rutina, ejercicio_id: ejercicio, orden: 1 })
    .throwOnError();
  await cliente
    .from('ciclo')
    .insert({ id, pasos: [rutina, null] })
    .throwOnError();
  await cliente
    .from('ciclo_dia')
    .insert({ id: crypto.randomUUID(), fecha, vuelta: 1, orden: 1, total: 2, rutina_id: rutina })
    .throwOnError();
  await cliente.from('config_gym').insert({ id, estatura_cm: 175 }).throwOnError();
  await cliente
    .from('fase_gym')
    .insert({ id: crypto.randomUUID(), fecha, fase: 'volumen' })
    .throwOnError();
  await cliente
    .from('medida_cuerpo')
    .insert({ id: crypto.randomUUID(), fecha, peso_kg: 74 })
    .throwOnError();
  await cliente
    .from('meta_gym')
    .insert({
      id: crypto.randomUUID(),
      tipo: 'fuerza',
      ejercicio_id: ejercicio,
      inicio: fecha,
      valor: 60,
      fecha: '2027-06-30',
    })
    .throwOnError();
  const sesion = crypto.randomUUID();
  const deEsta = { sesion_id: sesion, ejercicio_id: ejercicio };
  await cliente
    .from('sesion_gym')
    .insert({ id: sesion, bloque_id: bloque, rutina_id: rutina, inicio: BLOQUE.inicio })
    .throwOnError();
  await cliente
    .from('sesion_ejercicio')
    .insert({ id: crypto.randomUUID(), ...deEsta, orden: 1, series: 3 })
    .throwOnError();
  await cliente
    .from('serie')
    .insert({
      id: crypto.randomUUID(),
      ...deEsta,
      hecha_en: BLOQUE.inicio,
      peso_kg: 45,
      reps: 8,
      rir: 1,
    })
    .throwOnError();
}

describe('RLS con dos usuarios', () => {
  let a: UsuarioDePrueba;
  let b: UsuarioDePrueba;

  beforeAll(async () => {
    ({ a, b } = await crearDosUsuarios());
    await llenar(a);
  });

  it.each(TABLAS)('%s: A ve su fila y B no la ve ni la cambia', async (tabla) => {
    const propias = await a.cliente.from(tabla).select('id').throwOnError();
    expect(propias.data).toHaveLength(1);

    const ajenas = await b.cliente.from(tabla).select('id').eq('user_id', a.id).throwOnError();
    expect(ajenas.data).toEqual([]);

    const cambio = await b.cliente
      .from(tabla)
      .update({ borrado_en: new Date().toISOString() }, { count: 'exact' })
      .eq('user_id', a.id)
      .throwOnError();
    expect(cambio.count).toBe(0);
  });

  it.each(TABLAS)('%s: sin sesión no se lee, y nadie borra de verdad', async (tabla) => {
    const anonimo = await crearClienteDePrueba().from(tabla).select('id');
    expect(anonimo.error?.code).toBe(PROHIBIDO);

    const borrado = await a.cliente.from(tabla).delete().eq('user_id', a.id);
    expect(borrado.error?.code).toBe(PROHIBIDO);
  });

  it('B no puede escribir a nombre de A', async () => {
    const { error } = await b.cliente.from('aviso').insert({
      id: crypto.randomUUID(),
      user_id: a.id,
      grupo: 'logros',
      tipo: 'prueba',
      texto: 'x',
    });
    expect(error?.code).toBe(PROHIBIDO);
  });

  it('B no puede colgar un bloque del día de A', async () => {
    const { data } = await a.cliente.from('dia').select('id').single().throwOnError();
    const { error } = await b.cliente
      .from('bloque')
      .insert({ id: crypto.randomUUID(), dia_id: data?.id ?? '', ...BLOQUE });
    expect(error?.code).toBe(REFERENCIA_INVALIDA);
  });

  it('B no puede usar un ejercicio de A en su rutina', async () => {
    const { data } = await a.cliente.from('ejercicio').select('id').single().throwOnError();
    const rutina = crypto.randomUUID();
    await b.cliente.from('rutina').insert({ id: rutina, nombre: 'Torso' }).throwOnError();
    const { error } = await b.cliente.from('rutina_ejercicio').insert({
      id: crypto.randomUUID(),
      rutina_id: rutina,
      ejercicio_id: data?.id ?? '',
      orden: 1,
    });
    expect(error?.code).toBe(REFERENCIA_INVALIDA);
  });
});

describe('perfil al registrarse', () => {
  const leerPerfil = async ({ cliente }: UsuarioDePrueba) =>
    (await cliente.from('perfil').select().single().throwOnError()).data;

  it('usa el nombre y la zona que llegan con la cuenta', async () => {
    const usuario = await crearUsuarioDePrueba({
      full_name: 'Persona de prueba',
      zona_horaria: 'America/Bogota',
    });
    expect(await leerPerfil(usuario)).toMatchObject({
      id: usuario.id,
      nombre: 'Persona de prueba',
      zona_horaria: 'America/Bogota',
      hora_despertar: null,
      hora_cierre: '21:00:00',
    });
  });

  it('sin nombre usa lo que va antes de la arroba', async () => {
    const perfil = await leerPerfil(await crearUsuarioDePrueba());
    expect(perfil?.nombre).toMatch(/^prueba-/);
  });

  it('lo que la persona configuró antes de crear la cuenta le gana al perfil inicial', async () => {
    const usuario = await crearUsuarioDePrueba();
    await usuario.cliente
      .from('perfil')
      .upsert({ id: usuario.id, nombre: 'Sin cuenta', actualizado_en: '2026-12-01T00:00:00Z' })
      .throwOnError();
    expect((await leerPerfil(usuario))?.nombre).toBe('Sin cuenta');
  });
});

describe('gana el cambio más reciente', () => {
  it('un cambio viejo que llega tarde no pisa al nuevo', async () => {
    const usuario = await crearUsuarioDePrueba();
    const id = await crearDia(usuario);
    const guardar = (energia: string, actualizado_en: string) =>
      usuario.cliente
        .from('dia')
        .upsert({ id, ...DIA, energia, actualizado_en })
        .throwOnError();
    const enMinutos = (minutos: number) => new Date(Date.now() + minutos * 60_000).toISOString();

    await guardar('alta', enMinutos(2));
    await guardar('baja', enMinutos(1));

    const { data } = await usuario.cliente.from('dia').select('energia').single().throwOnError();
    expect(data?.energia).toBe('alta');
  });

  it('un reloj adelantado se corrige a la hora del servidor', async () => {
    const usuario = await crearUsuarioDePrueba();
    const { data } = await usuario.cliente
      .from('dia')
      .insert({ id: crypto.randomUUID(), ...DIA, actualizado_en: '2099-01-01T00:00:00Z' })
      .select('actualizado_en')
      .single()
      .throwOnError();
    expect(new Date(data?.actualizado_en ?? 0).getFullYear()).toBeLessThan(2099);
  });
});

describe('reglas de los datos', () => {
  let usuario: UsuarioDePrueba;
  let dia: string;

  beforeAll(async () => {
    usuario = await crearUsuarioDePrueba();
    dia = await crearDia(usuario);
  });

  it.each([
    ['termina antes de empezar', { fin: '2026-12-28T11:00:00Z' }],
    ['tiene un estado que no existe', { estado: 'perdido' }],
    ['dice qué tipo de objeto, pero no cuál', { objeto_tipo: 'libro' }],
  ])('rechaza un bloque que %s', async (_caso, cambio) => {
    const { error } = await usuario.cliente
      .from('bloque')
      .insert({ id: crypto.randomUUID(), dia_id: dia, ...BLOQUE, ...cambio });
    expect(error?.code).toBe(CONDICION_INCUMPLIDA);
  });

  it('los avisos nacen con 5 al día y silencio de 22 a 6', async () => {
    const { data } = await usuario.cliente
      .from('config_avisos')
      .insert({ id: usuario.id })
      .select()
      .single()
      .throwOnError();
    expect(data).toMatchObject({
      limite_diario: 5,
      anticipacion_min: 5,
      silencio_desde: '22:00:00',
      silencio_hasta: '06:00:00',
    });
  });
});
