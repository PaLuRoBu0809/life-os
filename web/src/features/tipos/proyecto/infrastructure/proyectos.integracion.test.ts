// @vitest-environment node
// Spec 012 contra Supabase local: check-in de construcción proyectado, OKR con resultados clave TRIMESTRALES (P-31),
// indicadores y problemas.
import { beforeAll, describe, expect, it } from 'vitest';
import { crearArea } from '@/features/areas/infrastructure/areas.ts';
import { supabase } from '@/shared/supabase/cliente.ts';
import { actualizarResultado, porcentajeDeOkr } from '../domain/okr.ts';
import type { Proyecto } from '../domain/proyecto.ts';
import {
  anotarValorSemanal,
  crearIndicador,
  crearOkr,
  crearProblema,
  crearProyecto,
  guardarMedicionDeResultado,
  leerIndicadores,
  leerOkr,
  leerProblemas,
  leerProyectos,
} from './proyectos.ts';

describe('Proyecto en Supabase (spec 012)', () => {
  let proyecto: Proyecto;
  let habitoId: string;

  beforeAll(async () => {
    const { error } = await supabase.auth.signUp({ email: `prueba-${crypto.randomUUID()}@lifeos.prueba`, password: 'clave-de-prueba-123' });
    if (error) throw error;
    const area = await crearArea({ nombre: 'Negocio', icono: 'PROYECTO', color: 'VERDE' });
    proyecto = await crearProyecto({ nombre: 'Life OS', areaId: area.id });
    habitoId = (await supabase.from('habito').insert({ area_id: area.id, tipo: 'PROYECTO', accion: 'Avanzar', dias: [1, 2, 3, 4, 5] }).select('id').single().throwOnError()).data.id;
  });

  it('HU-62: el check-in queda con sus campos y el siguiente paso se lee después', async () => {
    await supabase
      .from('check_in')
      .insert({ habito_id: habitoId, fecha: '2026-12-15', estado: 'HECHO', datos: { proyectoId: proyecto.id, avance: 'RLS', siguientePaso: 'Probar push', horasProfundas: 2.5, acercaMeta: 'SI', porQue: 'Cierra R1' } })
      .throwOnError();
    const leido = (await leerProyectos()).find((actual) => actual.id === proyecto.id);
    expect(leido?.registros[0]).toMatchObject({ fecha: '2026-12-15', avance: 'RLS', siguientePaso: 'Probar push', horasProfundas: 2.5, acercaMeta: 'SI', porQue: 'Cierra R1' });
  });

  it('HU-63: el OKR es TRIMESTRAL con resultados clave hijos y su % es el promedio', async () => {
    const okrId = await crearOkr(
      proyecto,
      {
        objetivo: 'Tener Life OS como mi herramienta diaria real',
        resultados: [
          { resultado: 'Días de uso', inicial: 0, meta: 60, unidad: 'días' },
          { resultado: 'Módulos en uso', inicial: 0, meta: 4, unidad: '' },
          { resultado: 'Bugs abiertos', inicial: 10, meta: 0, unidad: '' },
        ],
      },
      '2026-12-16',
    );
    const okr = await leerOkr(okrId);
    expect(okr).toMatchObject({ periodoInicio: '2026-10-01', periodoFin: '2026-12-31' });
    expect(okr?.resultados.map((resultado) => resultado.resultado)).toEqual(['Días de uso', 'Módulos en uso', 'Bugs abiertos']);
    const [dias] = okr?.resultados ?? [];
    if (!dias) throw new Error('Sin resultados');
    await guardarMedicionDeResultado(dias.id, actualizarResultado(dias.medicion, 30, '2026-12-16'));
    expect(porcentajeDeOkr((await leerOkr(okrId))?.resultados ?? [])).toBe(16.7);
    expect((await leerProyectos()).find((actual) => actual.id === proyecto.id)?.okrId).toBe(okrId);
  });

  it('un objetivo TRIMESTRAL normal no acepta hijos TRIMESTRALES (solo el OKR, P-31)', async () => {
    const { data: padre } = await supabase
      .from('objetivo')
      .insert({ area_id: proyecto.areaId, resultado: 'Normal', horizonte: 'TRIMESTRAL', periodo_inicio: '2026-10-01', periodo_fin: '2026-12-31' })
      .select('id')
      .single()
      .throwOnError();
    const { error } = await supabase
      .from('objetivo')
      .insert({ area_id: proyecto.areaId, resultado: 'Hijo', horizonte: 'TRIMESTRAL', periodo_inicio: '2026-10-01', periodo_fin: '2026-12-31', objetivo_padre_id: padre.id });
    expect(error?.hint).toBe('La meta padre debe tener un horizonte mayor');
  });

  it('HU-64: indicador manual por semana y un problema por indicador y semana', async () => {
    const indicador = await crearIndicador(proyecto, { nombre: 'Conversaciones', fuente: 'MANUAL', meta: 3, direccion: 'MAS' });
    await anotarValorSemanal(indicador.id, '2026-12-07', 1);
    await anotarValorSemanal(indicador.id, '2026-12-07', 2);
    expect((await leerIndicadores()).find((actual) => actual.id === indicador.id)?.manuales.get('2026-12-07')).toBe(2);
    await crearProblema({ proyectoId: proyecto.id, indicadorId: indicador.id, semana: '2026-12-07', descripcion: 'Conversaciones en rojo' });
    await crearProblema({ proyectoId: proyecto.id, indicadorId: indicador.id, semana: '2026-12-07', descripcion: 'Repetido' });
    expect((await leerProblemas()).filter((problema) => problema.indicadorId === indicador.id).map((problema) => problema.descripcion)).toEqual(['Conversaciones en rojo']);
  });
});
