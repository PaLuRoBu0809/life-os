// @vitest-environment node
// Spec 004 contra Supabase local: guardar crea el check-in del día y volver a guardar lo edita, no lo duplica.
import { beforeAll, describe, expect, it } from 'vitest';
import { crearArea } from '@/features/areas/infrastructure/areas.ts';
import { crearHabito } from '@/features/habitos/infrastructure/habitos.ts';
import { supabase } from '@/shared/supabase/cliente.ts';
import { registroDeUnToque } from '../domain/checkIn.ts';
import { guardarCheckIn, leerCheckInsDeFecha } from './checkIns.ts';

const FECHA = '2026-12-15';

describe('check-ins en Supabase (spec 004)', () => {
  let habitoId: string;

  beforeAll(async () => {
    const { error } = await supabase.auth.signUp({
      email: `prueba-${crypto.randomUUID()}@lifeos.prueba`,
      password: 'clave-de-prueba-123',
    });
    if (error) throw error;
    const area = await crearArea({ nombre: 'Salud', icono: 'FUERZA', color: 'VERDE' });
    ({ id: habitoId } = await crearHabito({
      areaId: area.id,
      objetivoId: null,
      tipo: 'FUERZA',
      disparador: 'salgo de clase',
      accion: 'voy al gimnasio',
      dias: [0, 1, 2, 3, 4, 5, 6],
      hora: null,
      meta: { descripcion: 'Sesiones por semana', valor: 3, unidad: 'sesiones', periodo: 'SEMANAL' },
      nivelPorDefecto: 'ESTANDAR',
      metricas: [],
    }));
  });

  it('un toque crea el check-in y un segundo guardado lo edita sin duplicar', async () => {
    const primero = await guardarCheckIn({ id: null, habitoId, fecha: FECHA, registro: registroDeUnToque() });
    expect(await leerCheckInsDeFecha(FECHA)).toEqual([primero]);

    const editado = await guardarCheckIn({
      id: primero.id,
      habitoId,
      fecha: FECHA,
      registro: {
        nivel: 'PROFUNDO',
        estado: 'PARCIAL',
        motivoNoHecho: null,
        energia: 2,
        esfuerzo: 9,
        contexto: ['DORMI_MAL'],
        reflexion: { nota: '', comoFue: 'Pesado', porQue: 'Dormí 5 h', ajuste: 'Bajar 5 kg', condicionales: { SUENO: 'Mal' } },
      },
    });
    expect(editado.id).toBe(primero.id);
    expect(await leerCheckInsDeFecha(FECHA)).toEqual([editado]);
    expect(await leerCheckInsDeFecha('2026-12-16')).toEqual([]);
  });

  it('un segundo toque sin id (otra pestaña) tampoco duplica', async () => {
    await guardarCheckIn({ id: null, habitoId, fecha: '2026-12-17', registro: registroDeUnToque() });
    await guardarCheckIn({ id: null, habitoId, fecha: '2026-12-17', registro: registroDeUnToque() });
    expect(await leerCheckInsDeFecha('2026-12-17')).toHaveLength(1);
  });
});
