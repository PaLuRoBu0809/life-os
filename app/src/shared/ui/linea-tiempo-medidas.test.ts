import {
  ALTO_HORA,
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
