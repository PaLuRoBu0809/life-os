export const FALLAS_DE_CUENTA = [
  'sin_internet',
  'sin_nube',
  'correo_invalido',
  'codigo_invalido',
  'demasiados_intentos',
  'desconocida',
] as const;

export type FallaDeCuenta = (typeof FALLAS_DE_CUENTA)[number];

/** Lo que lee la persona. Dice qué hacer, sin detalles técnicos. */
export const MENSAJE_DE_FALLA: Readonly<Record<FallaDeCuenta, string>> = {
  sin_internet: 'No hay conexión. Revisa tu internet e intenta otra vez, o sigue sin cuenta.',
  sin_nube: 'Esta versión de la app todavía no puede crear cuentas. Puedes usarla sin cuenta.',
  correo_invalido: 'Revisa el correo: parece incompleto.',
  codigo_invalido: 'El código no coincide o ya venció. Pide uno nuevo si hace falta.',
  demasiados_intentos: 'Pediste varios códigos seguidos. Espera un momento e intenta otra vez.',
  desconocida: 'No se pudo entrar. Intenta otra vez en un momento.',
};
