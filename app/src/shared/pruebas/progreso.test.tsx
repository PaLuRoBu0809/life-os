/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import 'react-native-reanimated';

import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { elegirAreas } from '@/features/ajustes';
import {
  cerrarAsistente,
  guardarCiclo,
  guardarDatos,
  guardarEjercicio,
  guardarRutina,
} from '@/features/gimnasio/application/acciones';
import { avisarProgreso } from '@/features/gimnasio/application/avisos-progreso';
import { comenzarDia, crearBloque, leerBloquesDelDia } from '@/features/hoy';
import { guardarFila, idPorFecha, nuevoId, usarBase } from '@/shared/datos';
import { sumarDias } from '@/shared/fechas/momento';

const HOY = '2026-12-28';
const INICIO = '2026-12-07';
const h = (hora: number) => hora * 60;

let mockAhora = new Date(2026, 11, 7, 2);
jest.mock('@/shared/fechas/usar-ahora', () => ({
  useAhora: () => mockAhora,
  ahoraMismo: () => mockAhora,
}));

async function abrirApp(initialUrl: string) {
  await renderRouter('./app', { initialUrl });
  jest.useRealTimers();
}
const abrirMetas = () => abrirApp('/gimnasio?pestana=metas');
const boton = (name: string | RegExp) => screen.findByRole('button', { name });
const tocar = async (name: string | RegExp) => fireEvent.press(await boton(name));
const pestana = async (name: string) => fireEvent.press(await screen.findByRole('tab', { name }));
const elegir = async (name: string | RegExp) =>
  fireEvent.press(await screen.findByRole('radio', { name }));
const titulo = (name: string) => screen.findByRole('header', { name });
const ver = (texto: string | RegExp) => screen.findByText(texto);
const campo = (etiqueta: string | RegExp) => screen.findByLabelText(etiqueta);
const escribir = async (etiqueta: string | RegExp, texto: string) =>
  fireEvent.changeText(await campo(etiqueta), texto);
const leer = <F,>(sql: string) => usarBase().base.getAll<F>(sql);
const elegirFecha = async (fecha: string) => {
  Object.assign(globalThis, { fechaElegida: fecha });
  await tocar(/^Fecha límite/);
};

const ids = { banca: '', remo: '', sentadilla: '', torso: '', pierna: '' };
const EJERCICIO = { secundario: null, descanso: 120, vibrar: true, incremento: 2.5 } as const;

async function anotarDia(
  cuantos: number,
  rutina: string | null,
  estado: string,
  recupera?: string,
) {
  const fecha = sumarDias(INICIO, cuantos);
  await guardarFila('ciclo_dia', idPorFecha('ciclo_dia', usarBase().dueno, fecha), {
    fecha,
    vuelta: Math.floor(cuantos / 3) + 1,
    orden: (cuantos % 3) + 1,
    total: 3,
    rutina_id: rutina,
    estado,
    recupera: recupera ?? null,
  });
}

/** 3 series de 8 con RIR 2 de cada uno: el 1RM es 4/3 del peso. */
async function anotarTorso(cuantos: number, banca: number) {
  const sesion = nuevoId();
  const inicio = new Date(`${sumarDias(INICIO, cuantos)}T18:00:00`).toISOString();
  await guardarFila('sesion_gym', sesion, {
    bloque_id: nuevoId(),
    rutina_id: ids.torso,
    inicio,
    fin: inicio,
  });
  for (const [ejercicio, peso] of [
    [ids.banca, banca],
    [ids.remo, 40],
  ] as const) {
    for (let serie = 0; serie < 3; serie += 1) {
      await guardarFila('serie', nuevoId(), {
        sesion_id: sesion,
        ejercicio_id: ejercicio,
        hecha_en: inicio,
        peso_kg: peso,
        reps: 8,
        rir: 2,
        uno_rm_estimado: Math.round((peso * 40) / 3) / 10,
      });
    }
  }
}

// Un solo recorrido, en orden. Ciclo de 3 días: Torso, Pierna, Descanso, desde el lunes 7.
describe('metas y progreso de gimnasio', () => {
  it('sin historial dice qué falta para ver cada cosa (HU-GYM-23)', async () => {
    await abrirApp('/');
    await tocar('Explorar primero');
    await titulo('Hoy');
    await elegirAreas(['gimnasio']);
    ids.banca = await guardarEjercicio({
      ...EJERCICIO,
      nombre: 'Press de banca',
      grupo: 'pecho',
      secundario: 'triceps',
    });
    ids.remo = await guardarEjercicio({ ...EJERCICIO, nombre: 'Remo', grupo: 'espalda' });
    ids.sentadilla = await guardarEjercicio({
      ...EJERCICIO,
      nombre: 'Sentadilla',
      grupo: 'cuadriceps',
    });
    const series = 3;
    ids.torso = await guardarRutina({
      nombre: 'Torso',
      ejercicios: [
        { id: ids.banca, series },
        { id: ids.remo, series },
      ],
    });
    ids.pierna = await guardarRutina({
      nombre: 'Pierna',
      ejercicios: [{ id: ids.sentadilla, series }],
    });
    await guardarCiclo({ pasos: [ids.torso, ids.pierna, null], empiezaEn: 1 });
    await cerrarAsistente();

    await abrirApp('/gimnasio');
    await pestana('Progreso');
    expect(await ver('Tu progreso aparecerá aquí')).toBeTruthy();
    expect(screen.getByLabelText('Curva de fuerza: 0 de 3 sesiones')).toBeTruthy();
    expect(screen.getByLabelText('Volumen y constancia: día 1 de 3')).toBeTruthy();
    await pestana('Metas');
    expect(await ver('Ponte una meta')).toBeTruthy();
  });

  it('una meta de fuerza dice si se alcanza al ritmo que se lleva (HU-GYM-19)', async () => {
    // 7 ciclos: en el tercero se faltó Pierna, y en el quinto se recuperó en el descanso.
    for (let ciclo = 0; ciclo < 7; ciclo += 1) {
      const lunes = ciclo * 3;
      await anotarDia(lunes, ids.torso, 'hecho');
      await anotarDia(lunes + 1, ids.pierna, ciclo === 2 || ciclo === 4 ? 'faltado' : 'hecho');
      await anotarTorso(lunes, 42 + 1.5 * ciclo);
      if (ciclo === 4) {
        await anotarDia(lunes + 2, ids.pierna, 'hecho', sumarDias(INICIO, lunes + 1));
      } else await anotarDia(lunes + 2, null, 'descanso');
    }
    mockAhora = new Date(2026, 11, 28, 18);
    await comenzarDia(HOY, null);

    await abrirMetas();
    await tocar('Nueva meta');
    expect(await titulo('Nueva meta')).toBeTruthy();
    expect(await boton('Guardar meta')).toBeDisabled();
    expect(await screen.findByRole('radio', { name: 'Remo. 1RM 53,3 kg' })).toBeTruthy();
    await elegir('Press de banca. 1RM 68 kg');
    await escribir('Meta (kg de 1RM)', '200');
    expect(await ver(/^Ambiciosa: necesitas .*A tu ritmo llegarías el .*igual\.$/)).toBeTruthy();
    await escribir('Meta (kg de 1RM)', '90');
    expect(
      await ver(/^Alcanzable: necesitas \+7,4 kg\/mes y vas a \+17,4 kg\/mes\.$/),
    ).toBeTruthy();
    await elegirFecha('2027-06-30');
    expect(await ver(/^Alcanzable: necesitas \+3,6 kg/)).toBeTruthy();
  });

  it('el camino da valores concretos y se edita a mano (HU-GYM-22)', async () => {
    await abrirMetas();
    await tocar('Nueva meta');
    await elegir(/^Press de banca/);
    await escribir('Meta (kg de 1RM)', '90');
    await elegirFecha('2027-06-30');
    // 22 kg en 184 días: a los 31 van 3,7 y a los 90, 10,8.
    expect((await campo('Mensual, al 28 ene 2027')).props.value).toBe('71,7');
    expect((await campo('Trimestral, al 28 mar 2027')).props.value).toBe('78,8');
    await escribir('Mensual, al 28 ene 2027', '75');
    // Lo que sigue sale de 75: 15 kg en 153 días.
    expect((await campo('Trimestral, al 28 mar 2027')).props.value).toBe('80,8');
    await tocar('Guardar meta');
    expect(
      await boton('Press de banca: 68 de 90 kg al 30 jun 2027. Recién empieza. Editar'),
    ).toBeTruthy();
    await waitFor(async () =>
      expect(await leer('select valor, valor_inicial, fecha, niveles from meta_gym')).toEqual([
        {
          valor: 90,
          valor_inicial: 68,
          fecha: '2027-06-30',
          niveles: '[{"fecha":"2027-01-28","valor":75}]',
        },
      ]),
    );
  });

  it('al cambiar la meta pregunta si conserva los niveles escritos (HU-GYM-22, criterio 4)', async () => {
    await abrirMetas();
    await tocar(/^Press de banca: 68 de 90/);
    await escribir('Meta (kg de 1RM)', '92');
    await tocar('Guardar meta');
    expect(await titulo('Cambiaste la meta o la fecha')).toBeTruthy();
    await tocar('Conservar mis valores');
    await boton(/^Press de banca: 68 de 92/);
    const niveles = () => leer<{ niveles: string }>('select niveles from meta_gym');
    expect(await niveles()).toEqual([{ niveles: '[{"fecha":"2027-01-28","valor":75}]' }]);

    await tocar(/^Press de banca: 68 de 92/);
    await escribir('Meta (kg de 1RM)', '95');
    await tocar('Guardar meta');
    await tocar('Recalcular todo');
    await boton(/^Press de banca: 68 de 95/);
    expect(await niveles()).toEqual([{ niveles: '[]' }]);
  });

  it('el total suma los ejercicios que se elijan, cada uno con su aviso (HU-GYM-19)', async () => {
    await abrirMetas();
    await tocar('+ Nueva meta');
    await elegir(/^Remo/);
    await escribir('Meta (kg de 1RM)', '60');
    await tocar('Guardar meta');
    expect(await boton(/^Remo: 53,3 de 60 kg .*Estancado 6 sesiones/)).toBeTruthy();
    expect(screen.getByText('FUERZA · TOTAL DE 2 EJERCICIOS')).toBeTruthy();
    expect(screen.getByText(/^121,3 kg/)).toBeTruthy();
    await tocar('Elegir ejercicios');
    await fireEvent.press(await screen.findByRole('switch', { name: 'Remo. 1RM 53,3 kg' }));
    expect(await ver('FUERZA · TOTAL DE 1 EJERCICIO')).toBeTruthy();
    expect(screen.getByText(/^68 kg/)).toBeTruthy();
  });

  it('una meta de constancia no pasa de los ciclos que caben (HU-GYM-20)', async () => {
    await abrirMetas();
    await tocar('+ Nueva meta');
    await pestana('Constancia');
    await elegirFecha('2027-01-27');
    expect(await ver('10 ciclos')).toBeTruthy();
    expect(screen.getByText('Es el máximo: equivale a no faltar nunca.')).toBeTruthy();
    expect(await boton('Más ciclos')).toBeDisabled();
    await tocar('Menos ciclos');
    await tocar('Menos ciclos');
    expect(await ver('Te quedan 2 ciclos de margen.')).toBeTruthy();
    await tocar('Guardar meta');
    expect(await boton(/^8 ciclos completos: 0 de 8 ciclos completos al 27 ene/)).toBeTruthy();
    expect(screen.getByText('Ciclo actual: 0 de 2 entrenos · sin faltas')).toBeTruthy();
  });

  it('una meta de físico avisa si va al revés y deja elegir el ritmo (HU-GYM-21)', async () => {
    await abrirMetas();
    await tocar('+ Nueva meta');
    await pestana('Físico');
    expect(await ver('Primero registra tu peso')).toBeTruthy();
    await guardarDatos({ peso: 74 });
    await escribir('Peso meta (kg)', '70');
    expect(await ver('La meta no corresponde a la dirección')).toBeTruthy();
    expect(await boton('Guardar meta')).toBeDisabled();
    await escribir('Peso meta (kg)', '77');
    await elegirFecha('2027-03-28');
    expect((await campo('Subir por mes (kg)')).props.value).toBe('1');
    await escribir('Subir por mes (kg)', '0,5');
    // 3 kg a medio kilo por mes: 6 meses.
    expect(await boton(/^Fecha límite.*29 de junio/)).toBeTruthy();
    await tocar('Guardar meta');
    expect(await boton(/^77 kg: 74 de 77 kg al 29 jun 2027/)).toBeTruthy();
    expect(screen.getByText('FÍSICO · SUBIR')).toBeTruthy();
  });

  it('una meta se pausa, se reanuda y se cierra sin perderse (HU-GYM-22, criterio 6)', async () => {
    await abrirMetas();
    await tocar(/^Remo: /);
    await tocar('Pausar');
    expect(await boton(/^Remo: .*en pausa/)).toBeTruthy();
    await tocar(/^Remo: /);
    await tocar('Reanudar');
    await boton(/^Remo: .*Estancado/);
    await tocar(/^Remo: /);
    await tocar('Cerrar meta');
    await fireEvent.press((await screen.findAllByRole('button', { name: 'Cerrar meta' })).at(-1)!);
    await tocar('Ver cerradas (1)');
    expect(await boton(/^Remo/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Remo: / })).toBeNull();
  });

  it('Progreso muestra la fuerza, el volumen, la constancia y los récords (HU-GYM-23)', async () => {
    await abrirApp('/gimnasio?pestana=progreso');
    // En la tarjeta de fuerza y en los récords: cada una lee por su lado.
    await waitFor(() => expect(screen.getAllByText('68 kg')).toHaveLength(2));
    expect(screen.getByText('+12 kg en 3 meses')).toBeTruthy();
    expect(await boton(/^Volumen por ciclo\. Ciclo 7: 2,2 t/)).toBeTruthy();
    expect(await boton('Constancia: 11 de 12 entrenos. Ver detalle')).toBeTruthy();
    expect(screen.getByText('RÉCORDS DEL MES · 1')).toBeTruthy();
    await tocar('Remo');
    expect(await ver('Estancado 6 sesiones')).toBeTruthy();
    await tocar('Ver ficha del ejercicio');
    expect(await titulo('Remo')).toBeTruthy();
    expect(screen.getByText('En: Torso · Músculo: espalda')).toBeTruthy();
    expect(screen.getAllByText('40×8 R2 · 40×8 R2 · 40×8 R2')).toHaveLength(7);
    await tocar('Editar');
    await escribir('Descanso', '2:15');
    await tocar('Guardar ejercicio');
    expect(await ver(/^Descanso 2:15/)).toBeTruthy();
  });

  it('Volumen: cada ciclo, sus rutinas y los músculos que van bajos (HU-GYM-27)', async () => {
    await abrirApp('/gimnasio/volumen');
    expect(await ver('Ciclo 7 · 2,2 t')).toBeTruthy();
    expect(screen.getByLabelText('Torso: 2,2 t')).toBeTruthy();
    expect(screen.getByLabelText('Pecho: 3 series efectivas')).toBeTruthy();
    expect(screen.getByLabelText('Tríceps: 1,5 series efectivas')).toBeTruthy();
    expect(screen.getByLabelText('Cuádriceps: 0 series efectivas, bajo')).toBeTruthy();
    await tocar(/^Ciclo 3: /);
    expect(await ver(/^Ciclo 3 · /)).toBeTruthy();
  });

  it('Constancia: los ciclos y el mapa de días (HU-GYM-23, criterio 5)', async () => {
    await abrirApp('/gimnasio/constancia');
    expect(await ver('CICLO ACTUAL · DÍA 1 DE 3')).toBeTruthy();
    expect(screen.getByText('92 %')).toBeTruthy();
    expect(screen.getByText('5 de 6')).toBeTruthy();
    expect(screen.getByLabelText('Ciclo 3: 1 de 2 entrenos, faltó Pierna')).toBeTruthy();
    expect(screen.getByLabelText('Ciclo 5: 2 de 2 entrenos, 1 recuperado')).toBeTruthy();
    expect(screen.getByLabelText(/recuperado otro día/)).toBeTruthy();
  });

  it('Físico: promedio, composición y tendencia de 2 meses (HU-GYM-24)', async () => {
    const { dueno } = usarBase();
    const medir = (fecha: string, peso: number, cintura: number) =>
      guardarFila('medida_cuerpo', idPorFecha('medida_cuerpo', dueno, fecha), {
        fecha,
        peso_kg: peso,
        cintura_cm: cintura,
        cuello_cm: 38,
      });
    await abrirApp('/gimnasio/fisico');
    expect(await ver(/Te falta la estatura/)).toBeTruthy();
    await guardarDatos({ estatura: 175 });
    await medir('2026-10-20', 72, 83);
    await medir('2026-12-26', 75, 81);
    // Promedio de 75 y 74.
    expect(await ver('74,5 kg')).toBeTruthy();
    expect(await ver(/^En 3 meses: magra \+.* · grasa −.* puntos\)$/)).toBeTruthy();
    expect(screen.getByText(/^Es aproximada/)).toBeTruthy();
    expect(screen.getByText(/en ayunas y al despertar/)).toBeTruthy();
    await escribir('Peso (kg)', '7');
    expect(await boton('Guardar medidas')).toBeDisabled();
    await escribir('Peso (kg)', '76');
    await tocar('Guardar medidas');
    expect(await ver('75,5 kg')).toBeTruthy();
    expect(await ver(/^Hoy registraste peso 76\./)).toBeTruthy();
  });

  it('lo que conviene saber queda en la bandeja una sola vez (HU-GYM-26)', async () => {
    await avisarProgreso();
    await avisarProgreso();
    expect(await leer('select tipo, ruta from aviso order by tipo')).toEqual([
      { tipo: 'ejercicio_estancado', ruta: `/gimnasio/ejercicio/${ids.remo}` },
      { tipo: 'volumen_bajo', ruta: '/gimnasio/volumen' },
    ]);
  });

  it('Hoy dice a qué meta empuja y, en curso, abre directo el ejercicio (HU-GYM-25)', async () => {
    const id = await crearBloque({
      fecha: HOY,
      area: 'gimnasio',
      titulo: 'Torso',
      tramo: { inicio: h(18), fin: h(19) },
      objeto: { tipo: 'rutina', id: ids.torso },
    });
    await abrirApp('/');
    expect(await ver('→ Press de banca 95 kg')).toBeTruthy();
    await tocar(/^Torso, /);
    await tocar('Empezar');
    await titulo('Torso');
    await abrirApp('/');
    expect(await boton(/^Torso, .*, 0 de 2, /)).toBeTruthy();
    expect(screen.getByText('AHORA')).toBeTruthy();
    expect(await boton('Remo. Registrar')).toBeTruthy();
    await tocar('Registrar Press de banca');
    expect(await titulo('Press de banca')).toBeTruthy();
    await escribir('Peso (kg)', '54');
    await escribir('Reps', '8');
    await elegir('RIR 2');
    await tocar('Guardar serie');
    await boton(/^Serie 1:/);
    await tocar('Terminar ejercicio');
    await tocar(/^Guardar y seguir/);
    await titulo('Remo');
    await tocar('Volver');
    await tocar('Terminar');
    await tocar('Terminar y ver resumen');
    await ver('Récord · Press de banca');
    // 54 × 4/3 = 72: la noche cuenta el récord y cuánto avanzaron las metas.
    await waitFor(async () =>
      expect((await leerBloquesDelDia(HOY)).find((bloque) => bloque.id === id)?.detalle).toBe(
        '1 de 2 ejercicios · 1 serie · récord en Press de banca, 72 kg · meta de Press de banca: 72 de 95 kg (+4) · 0 de 8 ciclos completos',
      ),
    );
  });

  it('por la mañana recuerda medirse, y se puede apagar (HU-GYM-24, criterio 6)', async () => {
    mockAhora = new Date(2026, 11, 30, 7);
    await comenzarDia('2026-12-30', null);
    await abrirApp('/');
    expect(await ver('Hoy toca medir tu peso')).toBeTruthy();
    await tocar('No recordarme');
    await waitFor(() => expect(screen.queryByText('Hoy toca medir tu peso')).toBeNull());
    await abrirApp('/gimnasio/ajustes');
    const recordar = await screen.findByRole('switch', { name: /^Recordatorio de medidas/ });
    expect(recordar).not.toBeChecked();
    await fireEvent.press(recordar);
    await waitFor(async () =>
      expect(await leer('select recordar_medidas from config_gym')).toEqual([
        { recordar_medidas: 1 },
      ]),
    );
  });
});
