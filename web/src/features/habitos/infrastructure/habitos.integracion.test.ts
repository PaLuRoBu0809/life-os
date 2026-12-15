// @vitest-environment node
// Spec 003 contra Supabase local: las funciones de la app crean y leen áreas y hábitos de verdad.
import { beforeAll, describe, expect, it } from 'vitest';
import { crearArea, leerAreas } from '@/features/areas/infrastructure/areas.ts';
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
    });
    expect(habito).toMatchObject({ disparador: '', hora: null, nivelPorDefecto: 'RAPIDO' });
  });
});
