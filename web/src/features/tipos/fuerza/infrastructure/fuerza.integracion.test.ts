// @vitest-environment node
// Spec 005 contra Supabase local: rutinas, contexto (Anterior y Plan) y guardar_sesion_fuerza todo o nada.
import { beforeAll, describe, expect, it } from 'vitest';
import { crearArea } from '@/features/areas/infrastructure/areas.ts';
import { crearHabito } from '@/features/habitos/infrastructure/habitos.ts';
import { supabase } from '@/shared/supabase/cliente.ts';
import { construirSesionPorGuardar, iniciarSesion, registrarSerie } from '../domain/sesion.ts';
import { crearEjercicio, guardarRutina, guardarSesion, leerContextoDeRutina, leerEjercicios, leerRutinas } from './fuerza.ts';

const NUEVO = { grupoMuscular: 'PIERNA', repsMin: 6, repsMax: 12, incrementoKg: 2.5, descansoSegundos: 150 } as const;

describe('Fuerza en Supabase (spec 005)', () => {
  let habitoId: string;
  let rutinaId: string;
  let sentadilla: string;
  let prensa: string;

  beforeAll(async () => {
    const { error } = await supabase.auth.signUp({ email: `prueba-${crypto.randomUUID()}@lifeos.prueba`, password: 'clave-de-prueba-123' });
    if (error) throw error;
    const area = await crearArea({ nombre: 'Salud', icono: 'FUERZA', color: 'VERDE' });
    habitoId = (
      await crearHabito({
        areaId: area.id,
        objetivoId: null,
        tipo: 'FUERZA',
        disparador: '',
        accion: 'Ir al gimnasio',
        dias: [1, 3, 5],
        hora: null,
        meta: { descripcion: 'Sesiones por semana', valor: 3, unidad: 'sesiones', periodo: 'SEMANAL' },
        nivelPorDefecto: 'ESTANDAR',
        metricas: [],
      })
    ).id;
    sentadilla = (await crearEjercicio({ ...NUEVO, nombre: 'Sentadilla' })).id;
    prensa = (await crearEjercicio({ ...NUEVO, nombre: 'Prensa' })).id;
  });

  it('guarda la rutina en orden y la reordena (criterio 1)', async () => {
    rutinaId = (await guardarRutina(null, { nombre: 'Pierna', ejercicios: [sentadilla, prensa] })).id;
    await guardarRutina(rutinaId, { nombre: 'Pierna', ejercicios: [prensa, sentadilla] });
    expect(await leerRutinas()).toEqual([{ id: rutinaId, nombre: 'Pierna', ejercicios: [prensa, sentadilla] }]);
    expect((await leerEjercicios()).map((ejercicio) => ejercicio.nombre)).toEqual(['Prensa', 'Sentadilla']);
  });

  it('guarda la sesión con series y plan, y la siguiente ve Anterior y Plan (criterios 3, 12)', async () => {
    let sesion = iniciarSesion(habitoId, rutinaId, '2026-12-14', 0);
    sesion = registrarSerie(sesion, sentadilla, { id: crypto.randomUUID(), pesoKg: 60, repeticiones: 8, rir: 3 }, 150, 1000);
    sesion = registrarSerie(sesion, sentadilla, { id: crypto.randomUUID(), pesoKg: 62.5, repeticiones: 8, rir: 2 }, 150, 200_000);
    const checkInId = await guardarSesion(
      construirSesionPorGuardar(sesion, { energia: 4, esfuerzo: 8, nota: 'Bien', planesConfirmados: { [sentadilla]: { pesoKg: 62.5, repeticiones: 9, origen: 'PROPUESTA_CONFIRMADA' } }, planesUsados: [] }, 3_000_000, null),
    );
    const contexto = await leerContextoDeRutina(rutinaId, habitoId, '2026-12-16');
    expect(contexto.anteriores[sentadilla]).toEqual({
      fecha: '2026-12-14',
      series: [
        { pesoKg: 60, repeticiones: 8, rir: 3 },
        { pesoKg: 62.5, repeticiones: 8, rir: 2 },
      ],
    });
    expect(contexto.planes[sentadilla]).toMatchObject({ pesoKg: 62.5, repeticiones: 9 });
    expect(contexto.anteriores[prensa]).toBeUndefined();
    const { data } = await supabase.from('check_in').select('estado, energia, datos, reflexion').eq('id', checkInId).single().throwOnError();
    expect(data).toMatchObject({ estado: 'HECHO', energia: 4, datos: { rutinaId, duracionMinutos: 50 }, reflexion: { nota: 'Bien' } });
  });

  it('una sesión con una serie inválida no guarda nada (todo o nada)', async () => {
    let sesion = iniciarSesion(habitoId, rutinaId, '2026-12-15', 0);
    sesion = registrarSerie(sesion, prensa, { id: crypto.randomUUID(), pesoKg: 100, repeticiones: 10, rir: null }, 150, 1000);
    sesion = registrarSerie(sesion, prensa, { id: crypto.randomUUID(), pesoKg: -5, repeticiones: 10, rir: null }, 150, 2000);
    const porGuardar = construirSesionPorGuardar(sesion, { energia: null, esfuerzo: null, nota: '', planesConfirmados: {}, planesUsados: [] }, 60_000, null);
    await expect(guardarSesion(porGuardar)).rejects.toMatchObject({ code: '23514' });
    const { count } = await supabase.from('check_in').select('id', { count: 'exact', head: true }).eq('fecha', '2026-12-15').throwOnError();
    expect(count).toBe(0);
  });

  it('marcar el plan como usado lo saca de los vigentes', async () => {
    const antes = await leerContextoDeRutina(rutinaId, habitoId, '2026-12-16');
    const plan = antes.planes[sentadilla];
    let sesion = iniciarSesion(habitoId, rutinaId, '2026-12-16', 0);
    sesion = registrarSerie(sesion, sentadilla, { id: crypto.randomUUID(), pesoKg: 62.5, repeticiones: 9, rir: 1 }, 150, 1000);
    await guardarSesion(construirSesionPorGuardar(sesion, { energia: null, esfuerzo: null, nota: '', planesConfirmados: {}, planesUsados: plan ? [plan.id] : [] }, 60_000, antes.checkInDeHoy));
    const despues = await leerContextoDeRutina(rutinaId, habitoId, '2026-12-17');
    expect(despues.planes[sentadilla]).toBeUndefined();
    expect(despues.anteriores[sentadilla]?.fecha).toBe('2026-12-16');
  });
});
