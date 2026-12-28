import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import type { BloqueEnLinea } from '../bloques/bloque';
import {
  COLOR_AREA,
  COLOR_GOOGLE,
  Dialogo,
  Grafica,
  HojaInferior,
  LineaDeTiempo,
  TarjetaDeshacer,
  Texto,
} from './index';

const h = (hora: number, minuto = 0) => hora * 60 + minuto;
const VENTANA = { inicio: h(6), fin: h(22) };
const bloque = (cambios: Partial<BloqueEnLinea>): BloqueEnLinea => ({
  id: 'b1',
  titulo: 'Pierna',
  area: 'gimnasio',
  estado: 'planeado',
  inicio: h(7),
  fin: h(8),
  ...cambios,
});
const MEDIDAS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 24, bottom: 16, left: 0, right: 0 },
};
const fondo = (nombre: RegExp) =>
  (StyleSheet.flatten(screen.getByLabelText(nombre).props.style) as { backgroundColor?: string })
    .backgroundColor;

describe('LineaDeTiempo', () => {
  it('pinta el día: horas, bloque, hueco y ahora', async () => {
    await render(
      <LineaDeTiempo
        ventana={VENTANA}
        bloques={[bloque({ detalle: '5 ejercicios', foco: true })]}
        huecos={[{ inicio: h(8), fin: h(9, 30) }]}
        ahora={h(7, 20)}
      />,
    );

    expect(screen.getByText('6 am', { includeHiddenElements: true })).toBeTruthy();
    expect(
      screen.getByLabelText('Pierna, Gimnasio, 7 am – 8 am, 5 ejercicios, planeado, foco del día'),
    ).toBeTruthy();
    expect(screen.getByText('Libre · 1 h 30 min')).toBeTruthy();
    expect(screen.getByLabelText('Ahora: 7:20 am')).toBeTruthy();
  });

  it('sin hora actual, o fuera de la ventana, no hay marca', async () => {
    await render(<LineaDeTiempo ventana={VENTANA} bloques={[]} ahora={h(23)} />);
    expect(screen.queryByLabelText(/^Ahora/)).toBeNull();
  });

  it('avisa que toca cada bloque y hueco', async () => {
    const alTocarBloque = jest.fn();
    const alTocarHueco = jest.fn();
    const hueco = { inicio: h(9), fin: h(10) };
    await render(
      <LineaDeTiempo
        ventana={VENTANA}
        bloques={[bloque({})]}
        huecos={[hueco]}
        alTocarBloque={alTocarBloque}
        alTocarHueco={alTocarHueco}
      />,
    );

    await fireEvent.press(screen.getByRole('button', { name: /^Pierna/ }));
    await fireEvent.press(screen.getByRole('button', { name: /^Libre/ }));
    expect(alTocarBloque).toHaveBeenCalledWith('b1');
    expect(alTocarHueco).toHaveBeenCalledWith(hueco);
  });

  it('usa el color del área y gris para Google (DR-04)', async () => {
    await render(
      <LineaDeTiempo
        ventana={VENTANA}
        bloques={[
          bloque({}),
          bloque({ id: 'g', titulo: 'Reunión', area: 'google', inicio: h(10), fin: h(11) }),
        ]}
      />,
    );
    expect(fondo(/^Pierna/)).toBe(COLOR_AREA.gimnasio.suave);
    expect(fondo(/^Reunión, Google Calendar/)).toBe(COLOR_GOOGLE.suave);
  });

  it('dice cuáles bloques se cruzan', async () => {
    await render(
      <LineaDeTiempo
        ventana={VENTANA}
        bloques={[
          bloque({}),
          bloque({ id: 'b2', titulo: 'Leer', inicio: h(7, 30), fin: h(9) }),
          bloque({ id: 'b3', titulo: 'Repaso', inicio: h(12), fin: h(13) }),
        ]}
      />,
    );
    expect(screen.getAllByLabelText(/se cruza con otro bloque$/)).toHaveLength(2);
  });
});

describe('HojaInferior', () => {
  it('se cierra al tocar fuera y oculta no pinta nada', async () => {
    const alCerrar = jest.fn();
    const hoja = (visible: boolean) => (
      <SafeAreaProvider initialMetrics={MEDIDAS}>
        <HojaInferior visible={visible} titulo="Mover" alCerrar={alCerrar}>
          <Texto>Contenido</Texto>
        </HojaInferior>
      </SafeAreaProvider>
    );
    await render(hoja(true));
    expect(screen.getByText('Contenido')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Cerrar'));
    expect(alCerrar).toHaveBeenCalledTimes(1);

    await screen.rerender(hoja(false));
    expect(screen.queryByText('Contenido')).toBeNull();
  });
});

describe('Dialogo', () => {
  it('confirma o cancela, nunca los dos', async () => {
    const alConfirmar = jest.fn();
    const alCancelar = jest.fn();
    await render(
      <Dialogo
        visible
        tipo="peligro"
        titulo="¿Borrar?"
        descripcion="No se puede deshacer."
        textoAccion="Borrar"
        alConfirmar={alConfirmar}
        alCancelar={alCancelar}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));
    expect(alCancelar).toHaveBeenCalledTimes(1);
    expect(alConfirmar).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Borrar' }));
    expect(alConfirmar).toHaveBeenCalledTimes(1);
  });
});

describe('TarjetaDeshacer', () => {
  it('dice qué pasó y deja deshacerlo', async () => {
    const alDeshacer = jest.fn();
    await render(<TarjetaDeshacer texto="Bloque movido" alDeshacer={alDeshacer} />);
    expect(screen.getByText('Bloque movido')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Deshacer' }));
    expect(alDeshacer).toHaveBeenCalledTimes(1);
  });
});

describe('Grafica', () => {
  it('se puede leer sin ver el dibujo', async () => {
    await render(
      <Grafica
        titulo="Banca"
        unidad="kg"
        color={COLOR_AREA.gimnasio.color}
        puntos={[{ fecha: '2026-12-14', valor: 82.5 }]}
      />,
    );
    expect(screen.getByLabelText('Banca: 82,5 kg el lun 14 dic')).toBeTruthy();
  });

  it('sin datos lo dice en vez de pintar ejes vacíos', async () => {
    await render(
      <Grafica titulo="Banca" unidad="kg" color={COLOR_AREA.gimnasio.color} puntos={[]} />,
    );
    expect(screen.getByText('Aún no hay datos para esta gráfica.')).toBeTruthy();
  });
});
