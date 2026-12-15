// Datos del tipo Personalizado en check_in.datos (P-10): { valores: { [metricaId]: valor } }.
// Aquí solo la forma; validar cada valor contra la `forma` de su métrica es de R1.5 (spec 003).
import { z } from 'zod';

export const LARGO_MAXIMO_TEXTO = 500;
export const MAXIMO_OPCIONES = 20;

export const esquemaValorDeMetrica = z.union([
  z.number().finite(),
  z.boolean(),
  z.string().max(LARGO_MAXIMO_TEXTO),
  z.array(z.string().max(LARGO_MAXIMO_TEXTO)).max(MAXIMO_OPCIONES),
]);

export const esquemaDatosPersonalizado = z.object({
  valores: z.record(z.uuid(), esquemaValorDeMetrica),
});

export type DatosPersonalizado = z.infer<typeof esquemaDatosPersonalizado>;
