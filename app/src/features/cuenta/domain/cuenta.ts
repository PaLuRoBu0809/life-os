/** La cuenta con la que se respaldan los datos. */
export type Cuenta = {
  readonly id: string;
  readonly nombre: string;
  readonly correo: string | null;
};

/** Qué eligió la persona en la portada (HU-AJU-18). */
export type EstadoDeCuenta =
  | { readonly tipo: 'cargando' }
  | { readonly tipo: 'sin_decidir' }
  | { readonly tipo: 'sin_cuenta' }
  | { readonly tipo: 'con_cuenta'; readonly cuenta: Cuenta };

export const LARGO_CODIGO = 6;

/** Deja solo los números: el código se puede pegar con espacios o guiones. */
export const limpiarCodigo = (texto: string): string =>
  texto.replace(/\D/g, '').slice(0, LARGO_CODIGO);

/** "Hola, Ana". Sin nombre saluda igual, sin coma suelta. */
export function saludar(nombre: string | null): string {
  const limpio = nombre?.trim();
  return limpio ? `Hola, ${limpio}` : 'Hola';
}
