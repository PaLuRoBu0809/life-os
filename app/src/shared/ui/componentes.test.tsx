import { fireEvent, render, screen } from '@testing-library/react-native';
import Bell from 'lucide-react-native/icons/bell';
import { StyleSheet } from 'react-native';

import {
  Anillo,
  Aviso,
  BarraInferior,
  BarraProgreso,
  BotonFlotante,
  BotonIcono,
  Chip,
  ChipFiltro,
  COLOR_AREA,
  COLOR_ESTADO,
  Encabezado,
  Pasos,
  Tarjeta,
  TarjetaArea,
  Texto,
  Vacio,
} from './index';

const estilo = (elemento: { props: { style?: unknown } }) =>
  StyleSheet.flatten(elemento.props.style as object);

describe('componentes base', () => {
  it('Tarjeta solo es un botón si se puede tocar', async () => {
    const alTocar = jest.fn();
    await render(
      <>
        <Tarjeta>
          <Texto>Fija</Texto>
        </Tarjeta>
        <Tarjeta alTocar={alTocar} etiqueta="Abrir libro">
          <Texto>Libro</Texto>
        </Tarjeta>
      </>,
    );

    expect(screen.getAllByRole('button')).toHaveLength(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Abrir libro' }));
    expect(alTocar).toHaveBeenCalledTimes(1);
  });

  it('TarjetaArea muestra el nombre del área si no hay título', async () => {
    await render(<TarjetaArea area="lectura" detalle="2 metas" />);

    expect(screen.getByText('Lectura')).toBeTruthy();
    expect(screen.getByText('2 metas')).toBeTruthy();
  });

  it('Chip usa el color de su estado', async () => {
    await render(<Chip texto="En riesgo" tono="en_riesgo" />);

    expect(estilo(screen.getByText('En riesgo'))).toMatchObject({
      color: COLOR_ESTADO.en_riesgo.texto,
    });
  });

  it('ChipFiltro avisa cuál está activo y responde al toque', async () => {
    const alTocar = jest.fn();
    await render(<ChipFiltro texto="Todas" activo alTocar={alTocar} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Todas', selected: true }));
    expect(alTocar).toHaveBeenCalledTimes(1);
  });

  it('BarraProgreso dibuja el avance, la marca esperada y los anuncia', async () => {
    await render(
      <BarraProgreso
        valor={0.6}
        esperado={0.75}
        color={COLOR_AREA.lectura.color}
        etiqueta="6 de 10 páginas"
      />,
    );

    const barra = screen.getByRole('progressbar', { name: '6 de 10 páginas' });
    expect(barra.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 60 });
    expect(estilo(screen.getByTestId('barra-relleno'))).toMatchObject({ width: '60%' });
    expect(estilo(screen.getByTestId('barra-esperado'))).toMatchObject({ left: '75%' });
  });

  it('BarraProgreso no se sale si se supera la meta y omite la marca sin esperado', async () => {
    await render(<BarraProgreso valor={1.3} color="tomato" etiqueta="13 de 10 páginas" />);

    expect(estilo(screen.getByTestId('barra-relleno'))).toMatchObject({ width: '100%' });
    expect(screen.queryByTestId('barra-esperado')).toBeNull();
  });

  it('Anillo anuncia el porcentaje y en cero no pinta avance', async () => {
    const { rerender } = await render(<Anillo valor={0.79} color="tomato" etiqueta="Constancia" />);
    const anillo = screen.getByRole('progressbar', { name: 'Constancia' });
    expect(anillo.props.accessibilityValue).toMatchObject({ now: 79 });
    expect(screen.getByTestId('anillo-avance')).toBeTruthy();

    await rerender(<Anillo valor={0} color="tomato" etiqueta="Constancia" />);
    expect(screen.queryByTestId('anillo-avance')).toBeNull();
  });

  it('Pasos marca los hechos y dice en cuál vas', async () => {
    await render(<Pasos actual={2} total={6} />);

    expect(screen.getByRole('progressbar', { name: 'Paso 2 de 6' })).toBeTruthy();
    expect(screen.getAllByTestId('paso-hecho')).toHaveLength(2);
    expect(screen.getAllByTestId('paso-pendiente')).toHaveLength(4);
  });

  it('Vacio ofrece la acción solo si existe', async () => {
    const alTocar = jest.fn();
    const { rerender } = await render(
      <Vacio
        area="lectura"
        titulo="Sin libros"
        descripcion="Agrega el primero."
        accion={{ texto: 'Agregar libro', alTocar }}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Agregar libro' }));
    expect(alTocar).toHaveBeenCalledTimes(1);

    await rerender(<Vacio area="lectura" titulo="Sin libros" descripcion="Agrega el primero." />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('Aviso de error muestra su texto y su acción', async () => {
    const alTocar = jest.fn();
    await render(
      <Aviso
        tipo="error"
        titulo="No se pudo guardar"
        descripcion="Inténtalo otra vez."
        accion={{ texto: 'Reintentar', alTocar }}
      />,
    );

    expect(screen.getByText('No se pudo guardar')).toBeTruthy();
    expect(screen.getByText('Inténtalo otra vez.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
    expect(alTocar).toHaveBeenCalledTimes(1);
  });

  it('Encabezado muestra Volver solo si se puede volver', async () => {
    const alVolver = jest.fn();
    const { rerender } = await render(<Encabezado titulo="Tablero" alVolver={alVolver} />);
    expect(screen.getByRole('header', { name: 'Tablero' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Volver' }));
    expect(alVolver).toHaveBeenCalledTimes(1);

    await rerender(<Encabezado titulo="Hoy" antetitulo="Martes 22" />);
    expect(screen.queryByRole('button', { name: 'Volver' })).toBeNull();
    expect(screen.getByText('Martes 22')).toBeTruthy();
  });

  it('los botones de solo ícono tienen nombre (DR-09)', async () => {
    const alTocar = jest.fn();
    await render(
      <>
        <BotonIcono icono={Bell} etiqueta="Avisos" conPendientes alTocar={alTocar} />
        <BotonFlotante etiqueta="Registro rápido" alTocar={alTocar} />
      </>,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Avisos, con pendientes' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Registro rápido' }));
    expect(alTocar).toHaveBeenCalledTimes(2);
  });

  it('BarraInferior tiene cinco pestañas y solo nombra la activa', async () => {
    const alCambiar = jest.fn();
    await render(<BarraInferior activa="hoy" alCambiar={alCambiar} />);

    expect(screen.getAllByRole('tab')).toHaveLength(5);
    expect(screen.getByRole('tab', { name: 'Hoy', selected: true })).toBeTruthy();
    expect(screen.queryByText('Lectura')).toBeNull();

    await fireEvent.press(screen.getByRole('tab', { name: 'Lectura' }));
    expect(alCambiar).toHaveBeenCalledWith('lectura');
  });
});
