import { buscarCruces, huecoParecido, huecosLibres, siguienteHueco } from './huecos';

const h = (hora: number, minuto = 0) => hora * 60 + minuto;
const tramo = (inicio: number, fin: number) => ({ inicio, fin });
const bloque = (id: string, inicio: number, fin: number, movible = true) => ({
  id,
  inicio,
  fin,
  movible,
});
const DIA = tramo(h(6), h(21));

describe('huecosLibres', () => {
  it('sin nada, todo el día es un hueco', () => {
    expect(huecosLibres([], DIA)).toEqual([DIA]);
  });

  it('cuenta desde 30 minutos justos', () => {
    const ocupados = [tramo(h(6), h(9)), tramo(h(9, 30), h(12)), tramo(h(12, 29), h(21))];
    expect(huecosLibres(ocupados, DIA)).toEqual([tramo(h(9), h(9, 30))]);
  });

  it('no se confunde con bloques cruzados, contenidos o en desorden', () => {
    const ocupados = [tramo(h(14), h(15)), tramo(h(7), h(12)), tramo(h(8), h(9))];
    expect(huecosLibres(ocupados, DIA)).toEqual([
      tramo(h(6), h(7)),
      tramo(h(12), h(14)),
      tramo(h(15), h(21)),
    ]);
  });

  it('recorta lo que sale de la ventana', () => {
    expect(huecosLibres([tramo(h(5), h(7)), tramo(h(20), h(23))], DIA)).toEqual([
      tramo(h(7), h(20)),
    ]);
    expect(huecosLibres([tramo(h(22), h(23))], DIA)).toEqual([DIA]);
    expect(huecosLibres([], tramo(h(22), h(21)))).toEqual([]);
  });
});

it('el siguiente hueco es el primero donde cabe entero', () => {
  const ocupados = [tramo(h(6), h(8)), tramo(h(8, 45), h(12))];
  expect(siguienteHueco(ocupados, 45, DIA)).toEqual(tramo(h(8), h(8, 45)));
  expect(siguienteHueco(ocupados, 60, DIA)).toEqual(tramo(h(12), h(13)));
  expect(siguienteHueco(ocupados, h(10), DIA)).toBeNull();
});

describe('buscarCruces', () => {
  it('tocarse no es cruzarse', () => {
    expect(buscarCruces([bloque('a', h(8), h(9)), bloque('b', h(9), h(10))], DIA)).toEqual([]);
  });

  it('propone mover el que empieza más tarde, después de los dos', () => {
    const a = bloque('a', h(15), h(17));
    const b = bloque('b', h(16), h(17, 30));
    const c = bloque('c', h(18), h(20));
    expect(buscarCruces([c, b, a], tramo(h(6), h(22)))).toEqual([
      { entre: [a, b], propuesta: { bloque: b, a: tramo(h(20), h(21, 30)) } },
    ]);
  });

  it('mueve el primero si el segundo es de Google o ya se cerró', () => {
    const a = bloque('a', h(15), h(16));
    const b = bloque('b', h(15, 30), h(17), false);
    expect(buscarCruces([a, b], DIA)[0]?.propuesta).toEqual({ bloque: a, a: tramo(h(17), h(18)) });
  });

  it('solo avisa si nada se puede mover o no cabe hoy', () => {
    const fijo = bloque('a', h(19), h(20, 30), false);
    expect(buscarCruces([fijo, bloque('b', h(20), h(21), false)], DIA)[0]?.propuesta).toBeNull();
    expect(buscarCruces([fijo, bloque('b', h(20), h(21))], DIA)[0]?.propuesta).toBeNull();
  });

  it('nunca propone una hora que ya pasó', () => {
    const cruce = buscarCruces(
      [bloque('a', h(8), h(9)), bloque('b', h(8, 30), h(9, 30))],
      tramo(h(14), h(21)),
    )[0];
    expect(cruce?.propuesta?.a).toEqual(tramo(h(14), h(15)));
  });
});

it('otro día conserva la hora si está libre; si no, va al primer rato que quepa', () => {
  const ventana = { inicio: 360, fin: 1260 };
  const tramo = { inicio: 1050, fin: 1080 };
  expect(huecoParecido([], tramo, ventana)).toEqual(tramo);
  expect(huecoParecido([{ inicio: 1020, fin: 1060 }], tramo, ventana)).toEqual({
    inicio: 360,
    fin: 390,
  });
  expect(huecoParecido([ventana], tramo, ventana)).toBeNull();
});
