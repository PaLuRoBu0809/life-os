import type { BloqueDelDia } from '@/shared/bloques/proveedor';

import vectores from '../../../../../contracts/vectores-dia.json';
import { resumirDia } from './resumen';

const crear = (cambios: Partial<BloqueDelDia>): BloqueDelDia => ({
  id: 'a',
  fecha: '2026-12-28',
  inicio: 600,
  fin: 660,
  area: 'gimnasio',
  estado: 'planeado',
  titulo: null,
  objetoTipo: null,
  objetoId: null,
  resumen: null,
  detalle: null,
  minutos: null,
  noHecho: false,
  delPlan: true,
  ...cambios,
});

it.each(vectores.casos)('$nombre', ({ bloques, esperado }) => {
  const { areas: _areas, ...numeros } = resumirDia(
    bloques.map(({ duracion, ...resto }) =>
      crear({ ...(resto as Partial<BloqueDelDia>), fin: 600 + duracion }),
    ),
  );
  expect(numeros).toEqual(esperado);
});

it('cada área lleva sus números y lo que se hizo', () => {
  const { areas } = resumirDia([
    crear({ titulo: 'Torso', estado: 'hecho', resumen: '6 de 6', detalle: '6 de 6 ejercicios' }),
    crear({ area: 'lectura', estado: 'parcial', resumen: 'En parte' }),
    crear({ area: 'lectura', titulo: 'Otro', estado: 'sin_cerrar', resumen: 'No lo hice' }),
  ]);
  expect(areas).toEqual({
    gimnasio: {
      planeados: 1,
      hechos: 1,
      parciales: 0,
      minutos: 60,
      resultado: 'Torso · 6 de 6 ejercicios',
    },
    lectura: {
      planeados: 2,
      hechos: 0,
      parciales: 1,
      minutos: 60,
      resultado: 'Lectura · En parte',
    },
  });
});
