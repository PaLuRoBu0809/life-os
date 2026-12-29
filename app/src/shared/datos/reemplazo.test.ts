import { buscarReemplazo, textoDeReemplazo } from './reemplazo';

const V1 = '2026-12-28T10:00:00.000Z';
const V2 = '2026-12-28T10:25:00.000Z';
const V3 = '2026-12-28T10:41:00.000Z';

const buscar = (cambios: Partial<Parameters<typeof buscarReemplazo>[0]>) =>
  buscarReemplazo({
    vista: V1,
    enLaNube: V1,
    mia: V3,
    deEsteTelefono: [],
    aceptado: true,
    ...cambios,
  });

describe('buscarReemplazo', () => {
  it('editar lo último que se vio no reemplaza nada', () => {
    expect(buscar({})).toBeNull();
    // Postgres y PowerSync escriben la misma hora con otro formato.
    expect(buscar({ enLaNube: '2026-12-28T10:00:00+00:00' })).toBeNull();
  });

  it('avisa si mi cambio pisa uno que no había visto', () => {
    expect(buscar({ enLaNube: V2 })).toEqual({ quedo: V3, reemplazado: V2 });
  });

  it('avisa si la nube descartó el mío por viejo', () => {
    expect(buscar({ mia: V2, enLaNube: V3, aceptado: false })).toEqual({
      quedo: V3,
      reemplazado: V2,
    });
  });

  it('no avisa si perdió algo que la app guardó sola', () => {
    const mia = '2026-12-28T10:00:00.001Z';
    expect(buscar({ mia, enLaNube: V2, aceptado: false })).toBeNull();
  });

  it('repetir una subida no parece un cambio de otro teléfono', () => {
    expect(buscar({ enLaNube: V3 })).toBeNull();
    expect(buscar({ mia: V2, enLaNube: V3, aceptado: false, deEsteTelefono: [V2, V3] })).toBeNull();
  });

  it('una fila nueva no reemplaza lo que ya existía si se aceptó', () => {
    expect(buscar({ vista: null, enLaNube: V2 })).toBeNull();
  });
});

it('el aviso dice cuál quedó y cuál se reemplazó', () => {
  const hora = (horas: number, minutos: number) =>
    new Date(2026, 11, 28, horas, minutos).toISOString();
  expect(textoDeReemplazo('dia', { quedo: hora(10, 41), reemplazado: hora(10, 25) })).toBe(
    'Editaste un día en dos teléfonos sin conexión. Quedó el cambio más reciente, de las 10:41 am, y se reemplazó el de las 10:25 am.',
  );
});
