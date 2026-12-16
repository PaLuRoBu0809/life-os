// @vitest-environment node
// Spec 003 contra Supabase local: las funciones de la app crean y leen áreas y hábitos de verdad.
import { beforeAll, describe, expect, it } from 'vitest';
import { crearArea, leerAreas } from '@/features/areas/infrastructure/areas.ts';
import type { Metrica } from '@/features/tipos';
import { supabase } from '@/shared/supabase/cliente.ts';
import { crearHabito, leerHabitosActivos, leerObjetivosAbiertos } from './habitos.ts';

describe('áreas y hábitos en Supabase (spec 003)', () => {
  beforeAll(async () => {
    const { error } = await supabase.auth.signUp({
      email: `prueba-${crypto.randomUUID()}@lifeos.prueba`,
      password: 'clave-de-prueba-123',
    });
    if (error) throw error;
  });

  it('crea un área y un hábito de Fuerza, y los lee como los muestra Hoy', async () => {
    const area = await crearArea({ nombre: 'Salud', icono: 'FUERZA', color: 'AZUL' });
    expect(await leerAreas()).toEqual([area]);

    const habito = await crearHabito({
      areaId: area.id,
      objetivoId: null,
      tipo: 'FUERZA',
      disparador: 'salgo de clase',
      accion: 'voy al gimnasio',
      dias: [1, 3, 5],
      hora: '18:30',
      meta: { descripcion: 'Sesiones por semana', valor: 3, unidad: 'sesiones', periodo: 'SEMANAL' },
      nivelPorDefecto: 'ESTANDAR',
      metricas: [],
    });

    expect(habito).toMatchObject({ tipo: 'FUERZA', hora: '18:30', dias: [1, 3, 5], meta: { valor: 3 } });
    expect(await leerHabitosActivos()).toEqual([habito]);
    expect(await leerObjetivosAbiertos()).toEqual([]);
  });

  it('un hábito sin disparador ni hora se guarda con nulos', async () => {
    const area = await crearArea({ nombre: 'Mente', icono: 'MENTE', color: 'MORADO' });
    const habito = await crearHabito({
      areaId: area.id,
      objetivoId: null,
      tipo: 'PERSONALIZADO',
      disparador: '  ',
      accion: 'Meditar 5 minutos',
      dias: [0, 1, 2, 3, 4, 5, 6],
      hora: null,
      meta: { descripcion: 'Veces por semana', valor: 7, unidad: 'veces', periodo: 'SEMANAL' },
      nivelPorDefecto: 'RAPIDO',
      metricas: [],
    });
    expect(habito).toMatchObject({ disparador: '', hora: null, nivelPorDefecto: 'RAPIDO' });
  });

  it('Personalizado guarda sus métricas, una principal, y las lee en orden (HU-15)', async () => {
    const area = await crearArea({ nombre: 'Mente', icono: 'MENTE', color: 'MORADO' });
    const base = { unidad: '', meta: null, periodo: 'SEMANAL', direccion: 'MAS', rango: null, opciones: [], principal: false } as const satisfies Partial<Metrica>;
    const metricas: Metrica[] = [
      { ...base, id: crypto.randomUUID(), nombre: 'Meditación', forma: 'DURACION', unidad: 'min', meta: 60, principal: true },
      { ...base, id: crypto.randomUUID(), nombre: 'Peso', forma: 'NUMERO', unidad: 'kg', direccion: 'RANGO', rango: [70, 72] },
      { ...base, id: crypto.randomUUID(), nombre: 'Ánimo', forma: 'LISTA', opciones: ['Bien', 'Mal'] },
    ];
    const habito = await crearHabito({
      areaId: area.id,
      objetivoId: null,
      tipo: 'PERSONALIZADO',
      disparador: '',
      accion: 'Meditar',
      dias: [1, 2, 3],
      hora: null,
      meta: { descripcion: 'Veces por semana', valor: 3, unidad: 'veces', periodo: 'SEMANAL' },
      nivelPorDefecto: 'ESTANDAR',
      metricas,
    });
    expect(habito.metricas).toEqual(metricas);
    const otraPrincipal = await supabase
      .from('metrica_personalizada')
      .insert({ habito_id: habito.id, nombre: 'Otra', forma: 'NUMERO', principal: true });
    expect(otraPrincipal.error?.code).toBe('23505');
    const rangoIncompleto = await supabase
      .from('metrica_personalizada')
      .insert({ habito_id: habito.id, nombre: 'Rango', forma: 'NUMERO', direccion: 'RANGO', rango_min: 1 });
    expect(rangoIncompleto.error?.code).toBe('23514');
  });
});
