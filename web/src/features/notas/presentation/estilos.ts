import type { Enlace } from '../domain/nota.ts';

export const claseEtiqueta = 'block text-[13px] font-medium text-tinta-suave';
export const claseCampo = 'min-h-11 w-full rounded-xl border border-borde bg-fondo px-3 text-[16px] text-tinta';
export const claseBotonPrincipal = 'min-h-12 w-full rounded-xl bg-verde px-5 font-semibold text-white disabled:opacity-50';
export const claseBotonSecundario = 'min-h-11 rounded-xl border border-borde bg-superficie px-4 font-medium text-tinta';

/** Nombre y camino del elemento enlazado; lo resuelve la app (la feature de notas no conoce las demás). */
export type DescribirEnlace = (enlace: Enlace) => { readonly texto: string; readonly camino: string | null } | null;
