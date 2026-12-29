import { leerUltimosBloques } from '@/features/hoy';
import { PRIORIDAD, type ProveedorDeBloques } from '@/shared/bloques/proveedor';
import { usarBase } from '@/shared/datos';

import { costumbre } from '../domain/costumbre';
import { ENTRENOS_QUE_MIRA, leerCiclo } from './filas';

/** Lo que Gimnasio le da a Hoy: el entreno que toca, a la hora de costumbre (HU-GYM-07, criterio 3). */
export const proveedorDeGimnasio: ProveedorDeBloques = {
  area: 'gimnasio',
  rutaDeHerramienta: ({ id }) => `/gimnasio/sesion/${id}`,
  registraEnSuHerramienta: true,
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
        motivo: dia.recupera
          ? 'recuperas la que no hiciste.'
          : `hoy toca en tu ciclo, paso ${dia.orden} de ${dia.total}.`,
        prioridad: PRIORIDAD.rutina,
        objeto: { tipo: 'rutina', id: dia.rutinaId },
      },
    ];
  },
};
