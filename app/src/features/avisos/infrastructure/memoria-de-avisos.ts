import * as SecureStore from 'expo-secure-store';
import { z } from 'zod';

import { EsquemaDeRecordatorio } from '../application/acciones';
import type { MemoriaDeAvisos } from '../application/puertos';

const CLAVE = 'lifeos.avisos';

const Programado = z.object({
  fecha: z.iso.date(),
  suenan: z.array(z.object({ id: z.string(), minuto: z.int() })),
  aBandeja: z.array(EsquemaDeRecordatorio),
});

/** Es de este teléfono: cada uno suena por su cuenta. */
export const memoriaDeAvisos: MemoriaDeAvisos = {
  leer: async () => {
    const texto = await SecureStore.getItemAsync(CLAVE);
    return texto ? Programado.parse(JSON.parse(texto)) : null;
  },
  guardar: (programado) => SecureStore.setItemAsync(CLAVE, JSON.stringify(programado)),
};
