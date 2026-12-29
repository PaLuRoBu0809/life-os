import {
  ALTO_HORA,
  desplazarTramo,
  estirarTramo,
  formatearDuracion,
  formatearHora,
  horasVisibles,
  posicionDe,
  repartirEnCarriles,
} from './linea-tiempo-medidas';

const h = (hora: number, minuto = 0) => hora * 60 + minuto;
const VENTANA = { inicio: h(6), fin: h(23) };

describe('formatos de hora', () => {
  it.each([
    [0, '12 am'],
    [h(7), '7 am'],
    [h(7, 5), '7:05 am'],
    [h(12), '12 pm'],
    [h(18, 30), '6:30 pm'],
    [h(24), '12 am'],
    [h(25, 15), '1:15 am'],
  ])('%i minutos es %s', (minutos, texto) => expect(formatearHora(minutos)).toBe(texto));

  it.each([
    [45, '45 min'],
    [60, '1 h'],
    [90, '1 h 30 min'],
  ])('%i minutos dura %s', (minutos, texto) => expect(formatearDuracion(minutos)).toBe(texto));
});

describe('horasVisibles', () => {
  it('rotula solo las horas en punto de la ventana', () => {
    expect(horasVisibles({ inicio: h(6, 30), fin: h(9) })).toEqual([h(7), h(8), h(9)]);
    expect(horasVisibles({ inicio: h(6, 10), fin: h(6, 50) })).toEqual([]);
  });
});

describe('posicionDe', () => {
  it('mide desde el inicio de la ventana', () => {
    expect(posicionDe({ inicio: h(7), fin: h(8, 30) }, VENTANA)).toEqual({
      arriba: ALTO_HORA,
      alto: ALTO_HORA * 1.5,
    });
  });

  it('recorta lo que sobresale y descarta lo que queda fuera', () => {
    expect(posicionDe({ inicio: h(5), fin: h(7) }, VENTANA)).toEqual({
      arriba: 0,
      alto: ALTO_HORA,
    });
    expect(posicionDe({ inicio: h(4), fin: h(6) }, VENTANA)).toBeNull();
  });

  it('respeta el alto mínimo', () => {
    expect(posicionDe({ inicio: h(7), fin: h(7, 5) }, VENTANA, 20)?.alto).toBe(20);
  });
});

describe('repartirEnCarriles', () => {
  it('deja en un carril los bloques que solo se tocan', () => {
    expect(
      repartirEnCarriles([
        { inicio: h(7), fin: h(8) },
        { inicio: h(8), fin: h(9) },
      ]),
    ).toEqual([
      { carril: 0, carriles: 1 },
      { carril: 0, carriles: 1 },
    ]);
  });

  it('pone lado a lado los que se cruzan, en el orden recibido', () => {
    expect(
      repartirEnCarriles([
        { inicio: h(8, 30), fin: h(9, 30) },
        { inicio: h(8), fin: h(9) },
        { inicio: h(12), fin: h(13) },
      ]),
    ).toEqual([
      { carril: 1, carriles: 2 },
      { carril: 0, carriles: 2 },
      { carril: 0, carriles: 1 },
    ]);
  });

  it('reutiliza un carril cuando se libera', () => {
    expect(
      repartirEnCarriles([
        { inicio: h(8), fin: h(11) },
        { inicio: h(8), fin: h(9) },
        { inicio: h(9), fin: h(10) },
      ]).map((c) => c.carriles),
    ).toEqual([2, 2, 2]);
  });
});

describe('arrastrar un bloque', () => {
  const dia = { inicio: 360, fin: 1440 };
  const tramo = { inicio: 600, fin: 645 };

  it('se mueve de 5 en 5 sin cambiar la duración ni salirse del día', () => {
    expect(desplazarTramo(tramo, 49, dia)).toEqual({ inicio: 660, fin: 705 });
    expect(desplazarTramo(tramo, 1, dia)).toEqual(tramo);
    expect(desplazarTramo(tramo, -9999, dia)).toEqual({ inicio: 360, fin: 405 });
    expect(desplazarTramo(tramo, 9999, dia)).toEqual({ inicio: 1395, fin: 1440 });
  });

  it('se estira por el final y dura al menos 5 minutos', () => {
    expect(estirarTramo(tramo, 24, dia)).toEqual({ inicio: 600, fin: 675 });
    expect(estirarTramo(tramo, -9999, dia)).toEqual({ inicio: 600, fin: 605 });
    expect(estirarTramo(tramo, 9999, dia)).toEqual({ inicio: 600, fin: 1440 });
  });
});
