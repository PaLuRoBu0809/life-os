/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import { fireEvent, waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { renderRouter, screen } from 'expo-router/testing-library';

import { crearBloque, leerBloque } from '@/features/hoy';
import { registrarProveedor, type Sugerencia } from '@/shared/bloques/proveedor';
import { usarBase } from '@/shared/datos';

const FECHA = '2026-12-28';
const h = (hora: number, minuto = 0) => hora * 60 + minuto;

let mockAhora = new Date(2026, 11, 28, 6, 40);
jest.mock('@/shared/fechas/usar-ahora', () => ({
  useAhora: () => mockAhora,
  ahoraMismo: () => mockAhora,
}));

async function abrirApp() {
  await renderRouter('./app', { initialUrl: '/' });
  jest.useRealTimers();
}
const boton = (name: string | RegExp) => screen.findByRole('button', { name });
const tocar = async (name: string | RegExp) => fireEvent.press(await boton(name));
const titulo = (name: string) => screen.findByRole('header', { name });
const dia = () =>
  usarBase().base.getOptional<Record<string, unknown>>('select * from dia where fecha = ?', [
    FECHA,
  ]);

const idea = (id: string, texto: string): Sugerencia => ({
  id,
  area: 'lectura',
  titulo: texto,
  minutos: 30,
  motivo: 'te faltan 14 páginas esta semana.',
  prioridad: 3,
});

// Un solo recorrido, en orden: lo guardado pasa de una prueba a la siguiente.
describe('Organiza tu día', () => {
  beforeAll(() => {
    registrarProveedor({
      area: 'lectura',
      rutaDeHerramienta: ({ id }) => `/bloque/${id}`,
      sugerir: async ({ bloques }) =>
        [idea('a', 'Leer el capítulo 3'), idea('b', 'Leer el capítulo 4')].filter(
          ({ titulo: suTitulo }) => !bloques.some((bloque) => bloque.titulo === suTitulo),
        ),
    });
  });

  it('sin áreas no sale; al activar una, sale completa en la mañana (HU-HOY-01)', async () => {
    await abrirApp();
    await tocar('Explorar primero');
    expect(await titulo('Hoy')).toBeTruthy();
    await tocar('Termina de configurar');
    await fireEvent.press(await screen.findByRole('switch', { name: /^Lectura/ }));
    await tocar('Seguir');
    Object.assign(globalThis, { horaElegida: h(6) });
    await tocar('Me despierto: Elegir');
    await tocar('Seguir');
    await tocar('Ahora no');
    expect(await titulo('Buenos días, ¿cómo llegas?')).toBeTruthy();
  });

  it('"Ahora no" deja una tarjeta en Hoy para volver', async () => {
    await abrirApp();
    await titulo('Buenos días, ¿cómo llegas?');
    await tocar('Ahora no');
    expect(await titulo('Hoy')).toBeTruthy();
    await tocar('Abrir');
    expect(await titulo('Buenos días, ¿cómo llegas?')).toBeTruthy();
  });

  it('los 4 pasos, con energía baja, una idea y el foco (HU-HOY-02 a 06)', async () => {
    const crear = (area: 'lectura' | 'gimnasio', inicio: number, fin: number, suTitulo: string) =>
      crearBloque({ fecha: FECHA, area, tramo: { inicio, fin }, titulo: suTitulo });
    await crear('gimnasio', h(7), h(8, 15), 'Torso');
    const leer = await crear('lectura', h(17), h(18), 'Leer');

    // Ya hay un "Ahora no" en memoria: se entra por la tarjeta.
    await abrirApp();
    await tocar('Abrir');
    await fireEvent.press(await screen.findByRole('radio', { name: /^Baja/ }));
    await tocar('Media hora más');
    await tocar('Media hora menos');
    expect(screen.getByText('6,5 h')).toBeTruthy();
    await tocar('Siguiente: tu plan');

    expect(await screen.findByText('Llegas con energía baja')).toBeTruthy();
    await waitFor(async () => expect(await leerBloque(leer)).toMatchObject({ estado: 'planeado' }));
    await tocar('Acortar Torso a 45 min');
    expect(await boton('7:00 am, Torso, Gimnasio · 45 min. Ajustar')).toBeTruthy();
    expect(screen.queryByText('Llegas con energía baja')).toBeNull();
    await tocar('Siguiente: huecos');

    expect((await screen.findAllByText(/^Leer el capítulo 3/)).length).toBe(1);
    expect(screen.getAllByText('Por qué: te faltan 14 páginas esta semana.')).toHaveLength(2);
    await fireEvent.press(screen.getAllByRole('button', { name: 'Aceptar' })[0]!);
    await waitFor(() => expect(screen.queryByText(/^Leer el capítulo 3/)).toBeNull());
    await tocar('Siguiente: foco');

    expect(await screen.findByRole('radio', { name: /^Leer\. .*sugerido/ })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: /^Torso/ }));
    await tocar('Ver resumen');

    expect(await titulo('Así queda tu lunes')).toBeTruthy();
    expect(screen.getByText('3 bloques')).toBeTruthy();
    expect(screen.getByText('3 recordatorios')).toBeTruthy();
    await tocar('Comenzar mi día');
    expect(await boton(/^Torso.*foco del día/)).toBeTruthy();
    expect(await dia()).toMatchObject({ estado: 'en_curso', energia: 'baja', horas_sueno: 6.5 });
  });

  it('comenzado el día va directo a Hoy, con sus recordatorios puestos', async () => {
    await abrirApp();
    expect(await titulo('Hoy')).toBeTruthy();
    expect(screen.queryByText('Organiza tu día')).toBeNull();
    await waitFor(async () =>
      expect(await Notifications.getAllScheduledNotificationsAsync()).toHaveLength(3),
    );
    const [primero] = await Notifications.getAllScheduledNotificationsAsync();
    expect(primero).toMatchObject({
      content: { title: 'Torso', body: 'Gimnasio, a las 7:00 am' },
      trigger: { date: new Date(2026, 11, 28, 6, 55) },
    });
  });

  it('tocar un recordatorio abre su bloque (HU-HOY-18)', async () => {
    const [primero] = await Notifications.getAllScheduledNotificationsAsync();
    Object.assign(globalThis, { recordatorioTocado: primero?.content.data?.id });
    await abrirApp();
    expect(await screen.findByText('Marcar como hecho sin series')).toBeTruthy();
  });

  it('después del límite sale la versión corta de un paso', async () => {
    await usarBase().base.execute("update dia set estado = 'pendiente'");
    mockAhora = new Date(2026, 11, 28, 14, 40);
    await abrirApp();
    await tocar('Abrir');
    expect(await titulo('Ya va la tarde')).toBeTruthy();
    expect(screen.getByText('2 bloques ya pasaron sin cerrarse')).toBeTruthy();
    await tocar('Pasar a mañana');
    await waitFor(() => expect(screen.queryByText(/ya pasaron/)).toBeNull());
    expect(screen.getByRole('button', { name: /^5:00 pm, Leer.*Es tu foco$/ })).toBeTruthy();
    await tocar('Comenzar mi día');
    expect(await titulo('Hoy')).toBeTruthy();
    expect(await boton(/^Leer, .*foco del día/)).toBeTruthy();
  });
});
