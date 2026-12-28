import * as SecureStore from 'expo-secure-store';
import { z } from 'zod';

import type { AlmacenDeCuenta } from '../application/puertos';

const CLAVE = 'lifeos.cuenta';

const Recuerdo = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('sin_cuenta') }),
  z.object({
    tipo: z.literal('con_cuenta'),
    cuenta: z.object({ id: z.uuid(), nombre: z.string(), correo: z.string().nullable() }),
  }),
]);

export const almacenSeguro: AlmacenDeCuenta = {
  leer: async () => {
    const texto = await SecureStore.getItemAsync(CLAVE);
    return texto ? Recuerdo.parse(JSON.parse(texto)) : null;
  },
  guardar: (recuerdo) => SecureStore.setItemAsync(CLAVE, JSON.stringify(recuerdo)),
  borrar: () => SecureStore.deleteItemAsync(CLAVE),
};
