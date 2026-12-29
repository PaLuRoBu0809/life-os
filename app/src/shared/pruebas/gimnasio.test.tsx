/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
// Va primero: `expo-router/testing-library` pondría otra simulación, que olvida los valores al redibujar.
import 'react-native-reanimated';

import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { elegirAreas } from '@/features/ajustes';
import { crearBloque, leerBloquesDelDia } from '@/features/hoy';
import { usarBase } from '@/shared/datos';

const h = (hora: number, minuto = 0) => hora * 60 + minuto;

// Lunes. De madrugada no sale Organiza tu día.
let mockAhora = new Date(2026, 11, 28, 2);
jest.mock('@/shared/fechas/usar-ahora', () => ({
  useAhora: () => mockAhora,
  ahoraMismo: () => mockAhora,
}));

async function abrirApp(initialUrl = '/gimnasio') {
  await renderRouter('./app', { initialUrl });
  jest.useRealTimers();
}
const boton = (name: string | RegExp) => screen.findByRole('button', { name });
const tocar = async (name: string | RegExp) => fireEvent.press(await boton(name));
const titulo = (name: string) => screen.findByRole('header', { name });
const escribir = async (campo: string, texto: string) =>
  fireEvent.changeText(await screen.findByLabelText(campo), texto);
const leer = <F,>(sql: string) => usarBase().base.getAll<F>(sql);
const ordenar = async (nombre: string, actionName: 'increment' | 'decrement') =>
  fireEvent(await screen.findByLabelText(`Ordenar ${nombre}`), 'accessibilityAction', {
    nativeEvent: { actionName },
  });

// Un solo recorrido, en orden: lo guardado pasa de una prueba a la siguiente.
describe('configurar Gimnasio', () => {
  it('la primera vez abre el asistente en el paso 1 y valida los datos (HU-GYM-01 y 02)', async () => {
    await abrirApp('/');
    await tocar('Explorar primero');
    await titulo('Hoy');
    await elegirAreas(['gimnasio']);

    await abrirApp();
    expect(await titulo('Tus datos de partida')).toBeTruthy();
    expect(screen.getByLabelText('Paso 1 de 5')).toBeTruthy();
    await escribir('Estatura (cm)', '17,5');
    expect(await screen.findByText(/¿Quisiste decir 175\?/)).toBeTruthy();
    expect(await boton('Siguiente: rutinas')).toBeDisabled();
    await escribir('Estatura (cm)', '175');
    await escribir('Peso (kg)', '74');
    await escribir('Cintura (cm)', '81');
    await escribir('Cuello (cm)', '38');
    expect(await screen.findByText('Grasa estimada: 13,7 %')).toBeTruthy();
    await tocar('Volumen');
    await tocar('Siguiente: rutinas');

    expect(await titulo('Tus rutinas')).toBeTruthy();
    await waitFor(async () =>
      expect(await leer('select fecha, peso_kg, cintura_cm, cuello_cm from medida_cuerpo')).toEqual(
        [{ fecha: '2026-12-28', peso_kg: 74, cintura_cm: 81, cuello_cm: 38 }],
      ),
    );
    await waitFor(async () =>
      expect(await leer('select fecha, fase from fase_gym')).toEqual([
        { fecha: '2026-12-28', fase: 'volumen' },
      ]),
    );
  });

  it('crea una rutina con un ejercicio nuevo, solo con su nombre y su grupo (HU-GYM-03 y 04)', async () => {
    await abrirApp();
    await tocar('Saltar');
    await tocar('+ Nueva rutina');
    await escribir('Nombre', 'Torso');
    await tocar('+ Agregar ejercicio');
    await escribir('Nombre del ejercicio', 'Press de banca');
    await tocar('Crear "Press de banca" como ejercicio nuevo');
    expect(await boton('Crear "Press de banca"')).toBeDisabled();
    await tocar('Pecho');
    await tocar('Tríceps');
    expect(await boton('Tríceps, secundario')).toBeTruthy();
    await tocar('Crear "Press de banca"');
    expect(await boton('Press de banca. Descanso 2:00 · salto 2,5 kg. Editar')).toBeTruthy();
    await tocar('Más series de Press de banca');
    expect(await screen.findByText('4 ser.')).toBeTruthy();
    await tocar('Guardar rutina');
    expect(await boton('Torso. 1 ejercicio · sin hacer aún. Editar')).toBeTruthy();
  });

  it('un nombre casi igual sugiere el que ya existe, y se comparte entre rutinas', async () => {
    await abrirApp();
    await tocar('Saltar');
    await tocar('+ Nueva rutina');
    await escribir('Nombre', 'Pierna');
    await tocar('+ Agregar ejercicio');
    await escribir('Nombre del ejercicio', 'press banca');
    expect(await screen.findByText(/^Ya tienes “Press de banca”/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /como ejercicio nuevo/ })).toBeNull();
    expect(screen.getByText('En Torso')).toBeTruthy();
    await tocar('Agregar Press de banca');
    await tocar('Guardar rutina');
    expect(await boton(/^Pierna\. 1 ejercicio/)).toBeTruthy();
    await waitFor(async () => expect(await leer('select id from ejercicio')).toHaveLength(1));
  });

  it('arma el ciclo, dice qué toca hoy y sugiere metas que se pueden quitar (HU-GYM-01 y 06)', async () => {
    await abrirApp();
    await tocar('Saltar');
    await tocar('Siguiente: ciclo');
    expect(await boton('Siguiente: hoy')).toBeDisabled();
    for (const paso of ['Torso', 'Pierna', 'Descanso', 'Descanso']) await tocar(`Agregar ${paso}`);
    await tocar('Siguiente: hoy');
    await fireEvent.press(await screen.findByRole('radio', { name: 'Paso 1, Torso' }));
    expect(await screen.findByText('Hoy, lun 28')).toBeTruthy();
    expect(screen.getByText('Sáb 2')).toBeTruthy();
    await tocar('Siguiente: metas');
    // 6 ciclos de 4 días, y en volumen 2 kg más en 6 meses.
    const constancia = await screen.findByRole('checkbox', {
      name: 'Constancia · 4 ciclos completos. Antes del 21 ene 2027 · no faltar o recuperar',
    });
    expect(constancia).toBeChecked();
    const fisico = /^Físico · subir a 76 kg\. Antes del 28 jun 2027 · fase volumen/;
    await fireEvent.press(screen.getByRole('checkbox', { name: fisico }));
    expect(await screen.findByRole('checkbox', { name: fisico })).not.toBeChecked();
    await tocar('Terminar configuración');

    expect(await titulo('Gimnasio')).toBeTruthy();
    expect(screen.getByText('HOY TOCA · PASO 1 DE 4')).toBeTruthy();
    expect(screen.getByText(/Próximos: Mar Pierna · Mié–Jue Descanso · Vie Torso/)).toBeTruthy();
    expect(await leer('select tipo, valor, fecha, inicio, valor_inicial from meta_gym')).toEqual([
      {
        tipo: 'constancia',
        valor: 4,
        fecha: '2027-01-21',
        inicio: '2026-12-28',
        valor_inicial: 0,
      },
    ]);
  });

  it('el asistente no vuelve y lo pendiente queda en Ajustes (HU-GYM-01)', async () => {
    await usarBase().base.execute('update config_gym set estatura_cm = null');
    await abrirApp();
    await tocar('Ajustes del gimnasio');
    expect(await screen.findByText('PASOS PENDIENTES DE CONFIGURAR · 1')).toBeTruthy();
    await usarBase().base.execute('update config_gym set estatura_cm = 175');
    await waitFor(() => expect(screen.queryByText(/^PASOS PENDIENTES/)).toBeNull());
    await tocar('≤ 2');
    expect(await screen.findByText(/con 2 repeticiones en reserva/)).toBeTruthy();
  });

  it('cambiar la fase rige desde ese día y conserva la anterior (HU-GYM-02)', async () => {
    mockAhora = new Date(2026, 11, 29, 2);
    await abrirApp('/gimnasio/ajustes');
    await tocar(/^Estatura, medidas y fase: Volumen/);
    await tocar('Definición');
    await tocar('Guardar');
    expect(await boton(/^Estatura, medidas y fase: Definición/)).toBeTruthy();
    await waitFor(async () =>
      expect(await leer('select fecha, fase from fase_gym order by fecha')).toEqual([
        { fecha: '2026-12-28', fase: 'volumen' },
        { fecha: '2026-12-29', fase: 'definicion' },
      ]),
    );
    // Las medidas no cambiaron: no hay una nueva de hoy.
    await waitFor(async () => expect(await leer('select id from medida_cuerpo')).toHaveLength(1));
  });

  it('al organizar el día propone lo que toca, a la hora de costumbre (HU-GYM-07)', async () => {
    await crearBloque({
      fecha: '2026-12-28',
      area: 'gimnasio',
      titulo: 'Torso',
      tramo: { inicio: h(18), fin: h(19, 15) },
    });
    mockAhora = new Date(2026, 11, 29, 6, 40);
    await abrirApp('/');
    await tocar('Siguiente: tu plan');
    await tocar('Siguiente: huecos');
    expect(await screen.findByText('Por qué: hoy toca en tu ciclo, paso 2 de 4.')).toBeTruthy();
    expect(screen.getByText(/^Pierna · 1 h 15 min.*a las 6:00 pm/)).toBeTruthy();
    await tocar('Aceptar');
    await waitFor(async () =>
      expect(await leerBloquesDelDia('2026-12-29')).toMatchObject([
        { titulo: 'Pierna', inicio: h(18), fin: h(19, 15), objetoTipo: 'rutina' },
      ]),
    );
  });

  it('"solo por hoy" cambia el bloque y mañana sigue como estaba (HU-GYM-08)', async () => {
    await abrirApp();
    expect(await screen.findByText('HOY TOCA · PASO 2 DE 4')).toBeTruthy();
    await tocar('Hacer otra cosa hoy');
    await tocar('Torso');
    expect(await screen.findByText('Mañana toca Descanso, como estaba')).toBeTruthy();
    expect(screen.getByText('Mañana toca Pierna')).toBeTruthy();
    await tocar('Confirmar');
    await waitFor(async () =>
      expect(await leerBloquesDelDia('2026-12-29')).toMatchObject([{ titulo: 'Torso' }]),
    );
    expect(await screen.findByText(/Próximos: Mié–Jue Descanso/)).toBeTruthy();
  });

  it('"seguir desde aquí" corre el ciclo y Descanso quita el entreno del día', async () => {
    await abrirApp();
    await tocar('Hacer otra cosa hoy');
    await tocar('Descanso');
    await fireEvent.press(await screen.findByRole('radio', { name: /^Seguir el ciclo/ }));
    await tocar('Confirmar');
    expect(await screen.findByText('Descanso · día 1 de 2')).toBeTruthy();
    expect(screen.getByText('HOY TOCA · PASO 3 DE 4')).toBeTruthy();
    await waitFor(async () => expect(await leerBloquesDelDia('2026-12-29')).toEqual([]));
  });

  it('editar el ciclo: ordenar, quitar y que hoy siga tocando lo mismo (HU-GYM-06)', async () => {
    await abrirApp();
    await tocar('Editar ciclo');
    expect(await screen.findByText('4 días')).toBeTruthy();
    expect(await boton('Hoy empieza en: Paso 3 · Descanso')).toBeTruthy();
    await tocar('Quitar el paso 1, Torso');
    expect(await screen.findByText('3 días')).toBeTruthy();
    expect(await boton('Hoy empieza en: Paso 2 · Descanso')).toBeTruthy();
    await ordenar('Pierna', 'increment');
    expect(await boton('Hoy empieza en: Paso 1 · Descanso')).toBeTruthy();
    await tocar('Agregar Torso');
    await tocar('Guardar ciclo');
    expect(await screen.findByText('HOY TOCA · PASO 1 DE 4')).toBeTruthy();
    // El lunes quedó como fue, y rehacer el ciclo empieza otra vuelta.
    await waitFor(async () =>
      expect(await leer('select fecha, vuelta, orden from ciclo_dia order by fecha')).toEqual([
        { fecha: '2026-12-28', vuelta: 1, orden: 1 },
        { fecha: '2026-12-29', vuelta: 2, orden: 1 },
      ]),
    );
  });

  it('en Hoy, un día de descanso lo dice (HU-GYM-07)', async () => {
    mockAhora = new Date(2026, 11, 29, 2);
    await abrirApp('/');
    expect(await screen.findByText('Descanso · día 1 de 1')).toBeTruthy();
  });

  it('borrar una rutina avisa, la saca del ciclo y conserva sus ejercicios (HU-GYM-03)', async () => {
    await abrirApp();
    await tocar(/^Pierna\. .*Editar$/);
    await tocar('Borrar rutina');
    expect(
      await screen.findByText(/Se quitará del paso 2 de tu ciclo, que pasará a tener 3 días/),
    ).toBeTruthy();
    await tocar('Borrar');
    expect(await screen.findByText('MIS RUTINAS · 1')).toBeTruthy();
    expect(screen.getByText('HOY TOCA · PASO 1 DE 3')).toBeTruthy();
    await waitFor(async () =>
      expect(await leer('select id from ejercicio where borrado_en is null')).toHaveLength(1),
    );
  });

  it('editar una rutina: descanso sin vibrar, orden y quitar ejercicios (HU-GYM-03 y 05)', async () => {
    await abrirApp();
    await tocar(/^Torso\. .*Editar$/);
    await tocar('+ Agregar ejercicio');
    await escribir('Nombre del ejercicio', 'Remo');
    await tocar(/como ejercicio nuevo/);
    await tocar('Espalda');
    await tocar('Crear "Remo"');
    await ordenar('Remo', 'decrement');

    await tocar(/^Press de banca\. .*Editar$/);
    await escribir('Descanso', '3:75');
    expect(await screen.findByText('De 0:05 a 15:00.')).toBeTruthy();
    await escribir('Descanso', '3:00');
    await fireEvent.press(screen.getByRole('switch', { name: /^Vibrar/ }));
    await tocar('Guardar ejercicio');
    expect(
      await boton('Press de banca. Descanso 3:00 sin vibrar · salto 2,5 kg. Editar'),
    ).toBeTruthy();
    await tocar('Guardar rutina');
    await tocar(/^Torso\. 2 ejercicios.*Editar$/);
    await boton(/^Remo\./);
    const ordenados = screen.getAllByLabelText(/^Ordenar/);
    expect(ordenados.map(({ props }) => props.accessibilityLabel)).toEqual([
      'Ordenar Remo',
      'Ordenar Press de banca',
    ]);
    await tocar('Quitar Remo');
    await tocar('Guardar rutina');
    expect(await boton(/^Torso\. 1 ejercicio /)).toBeTruthy();
  });
});
