import vectores from '../../../../../contracts/vectores-fisico.json';
import { calcularGrasa, revisarMedida } from './fisico';

it.each(vectores.casos)('% de grasa: $nombre', ({ medidas, esperado }) => {
  expect(calcularGrasa(medidas)).toBe(esperado);
});

it('avisa fuera de rango y adivina la coma de más (HU-GYM-02)', () => {
  expect(revisarMedida('estatura', 175)).toBeNull();
  expect(revisarMedida('estatura', 17.5)).toBe(
    'Debe estar entre 100 y 230 cm. ¿Quisiste decir 175?',
  );
  expect(revisarMedida('estatura', 1.75)).toMatch(/175/);
  expect(revisarMedida('estatura', 231)).toBe('Debe estar entre 100 y 230 cm.');
});
