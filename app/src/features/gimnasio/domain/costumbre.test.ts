import { costumbre } from './costumbre';

it('propone la hora y la duración del medio, a pasos de 5 min (HU-GYM-07)', () => {
  const entrenos = [
    { inicio: 420, fin: 495 },
    { inicio: 423, fin: 500 },
    { inicio: 1080, fin: 1110 },
  ];
  expect(costumbre(entrenos)).toEqual({ inicio: 425, minutos: 75 });
});

it('sin entrenos anteriores propone una hora de duración, sin hora fija', () => {
  expect(costumbre([])).toEqual({ inicio: null, minutos: 60 });
});
