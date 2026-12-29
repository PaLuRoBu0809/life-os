import { fireEvent, render, screen } from '@testing-library/react-native';

import { CampoNumero, saltar } from './campo-numero';

it.each([
  ['20', 2.5, '22,5'],
  ['0,1', 0.2, '0,3'],
  ['', 2.5, '2,5'],
  ['1', -2.5, '0'],
  ['998', 5, '999'],
])('de "%s" con un salto de %d queda en %s', (texto, salto, esperado) =>
  expect(saltar(texto, salto, 0, 999)).toBe(esperado),
);

it('se toca o se escribe', async () => {
  const alCambiar = jest.fn();
  await render(
    <CampoNumero
      etiqueta="Peso (kg)"
      texto="20"
      salto={2}
      minimo={0}
      maximo={999}
      alCambiar={alCambiar}
    />,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Menos Peso (kg)' }));
  await fireEvent.changeText(screen.getByLabelText('Peso (kg)'), '21');
  expect(alCambiar.mock.calls).toEqual([['18'], ['21']]);
});
