import type { Database } from '../supabase/tipos';
import { TABLAS, type Fila, type NombreDeTabla } from './esquema';

type Iguales<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Nube = Database['public']['Tables'];
/** No compila si una tabla local y la de Postgres tienen columnas distintas. */
const MISMAS_COLUMNAS: { [T in NombreDeTabla]: Iguales<keyof Fila<T>, keyof Nube[T]['Row']> } = {
  perfil: true,
  area_config: true,
  config_avisos: true,
  dia: true,
  bloque: true,
  aviso: true,
};

it('cada tabla local existe en Postgres con las mismas columnas', () => {
  expect(Object.keys(MISMAS_COLUMNAS).sort()).toEqual([...TABLAS].sort());
});
