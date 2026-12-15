// Último nombre conocido, para saludar sin conexión (spec 001 › "Sin conexión al abrir").
// Se borra al cerrar sesión: no queda ningún dato en el dispositivo (HU-01).
const CLAVE = 'lifeos.ultimo-nombre';

export const leerNombreGuardado = (): string | null => window.localStorage.getItem(CLAVE);
export const guardarNombre = (nombre: string): void => window.localStorage.setItem(CLAVE, nombre);
export const borrarNombreGuardado = (): void => window.localStorage.removeItem(CLAVE);
