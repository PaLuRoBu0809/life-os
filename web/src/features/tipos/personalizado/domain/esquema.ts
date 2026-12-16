// Datos del tipo Personalizado en check_in.datos (P-10): { valores: { [metricaId]: valor } }.
// Esta es solo la forma general; `construirEsquemaDeDatos` (metrica.ts) valida cada valor contra su métrica.
import { z } from 'zod';

export const LARGO_MAXIMO_TEXTO = 500;
export const MAXIMO_OPCIONES = 20;

export const esquemaValorDeMetrica = z.union([
  z.number().finite(),
  z.boolean(),
  z.string().max(LARGO_MAXIMO_TEXTO),
  z.array(z.string().max(LARGO_MAXIMO_TEXTO)).max(MAXIMO_OPCIONES),
]);

export type ValorDeMetrica = z.infer<typeof esquemaValorDeMetrica>;

export const esquemaDatosPersonalizado = z.object({
  valores: z.record(z.uuid(), esquemaValorDeMetrica),
});

export type DatosPersonalizado = z.infer<typeof esquemaDatosPersonalizado>;
