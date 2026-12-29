import { leerUltimosBloques } from '@/features/hoy';
import { PRIORIDAD, type ProveedorDeBloques } from '@/shared/bloques/proveedor';
import { usarBase } from '@/shared/datos';

import { costumbre } from '../domain/costumbre';
import { leerCiclo } from './filas';

const ENTRENOS_QUE_MIRA = 10;

/** Lo que Gimnasio le da a Hoy: el entreno que toca, a la hora de costumbre (HU-GYM-07, criterio 3). */
export const proveedorDeGimnasio: ProveedorDeBloques = {
  area: 'gimnasio',
  // La sesión llega con la E16; mientras, el bloque se cierra en su pantalla simple.
  rutaDeHerramienta: ({ id }) => `/bloque/${id}`,
  sugerir: async ({ fecha, bloques }) => {
    if (bloques.some(({ area }) => area === 'gimnasio')) return [];
    const dia = (await leerCiclo(fecha)).dias.at(-1);
    if (dia?.fecha !== fecha || !dia.rutinaId || dia.estado !== 'previsto') return [];
    const rutina = await usarBase().base.getOptional<{ nombre: string }>(
      'select nombre from rutina where id = ?',
      [dia.rutinaId],
    );
    if (!rutina) return [];
    const { inicio, minutos } = costumbre(await leerUltimosBloques('gimnasio', ENTRENOS_QUE_MIRA));
    return [
      {
        id: `ciclo-${fecha}`,
        area: 'gimnasio',
        titulo: rutina.nombre,
        minutos,
        ...(inicio !== null && { inicio }),
        motivo: `hoy toca en tu ciclo, paso ${dia.orden} de ${dia.total}.`,
        prioridad: PRIORIDAD.rutina,
        objeto: { tipo: 'rutina', id: dia.rutinaId },
      },
    ];
  },
};
