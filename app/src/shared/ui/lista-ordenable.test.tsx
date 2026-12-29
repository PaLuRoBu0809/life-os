import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { createGestureController } from 'react-native-gesture-handler/jest-utils';

import { ListaOrdenable } from './lista-ordenable';
import { moverEnLista } from './orden';

function Lista() {
  const [orden, setOrden] = useState<readonly string[]>(['a', 'b', 'c']);
  return (
    <GestureHandlerRootView>
      <Text>{orden.join()}</Text>
      <ListaOrdenable
        elementos={orden.map((clave) => ({ clave, nombre: clave.toUpperCase() }))}
        alMover={(desde, hasta) => setOrden(moverEnLista(orden, desde, hasta))}
        dibujar={({ nombre }) => <Text>{nombre}</Text>}
      />
    </GestureHandlerRootView>
  );
}

async function arrastrar(clave: string, translationY: number) {
  const control = createGestureController(`ordenar-${clave}`);
  await act(async () => {
    control.begin();
    control.activate();
    control.update({ translationY });
    control.end();
  });
}

it('se ordena arrastrando la agarradera o con las acciones de TalkBack', async () => {
  await render(<Lista />);
  for (const nombre of ['A', 'B', 'C']) {
    await fireEvent(screen.getByText(nombre), 'layout', {
      nativeEvent: { layout: { height: 50 } },
    });
  }
  await arrastrar('a', 60);
  expect(screen.getByText('b,a,c')).toBeTruthy();
  await arrastrar('c', -110);
  expect(screen.getByText('c,b,a')).toBeTruthy();
  await arrastrar('b', 10);
  expect(screen.getByText('c,b,a')).toBeTruthy();

  const accion = (nombre: string, actionName: string) =>
    fireEvent(screen.getByLabelText(`Ordenar ${nombre}`), 'accessibilityAction', {
      nativeEvent: { actionName },
    });
  await accion('C', 'increment');
  expect(screen.getByText('b,c,a')).toBeTruthy();
  await accion('B', 'decrement');
  expect(screen.getByText('b,c,a')).toBeTruthy();
});
