// Plantilla de RLS para las tablas con dueño (spec 002, criterios 1 y 2): B no ve, no cambia,
// no borra ni crea filas a nombre de A, ni cuelga filas suyas de una fila de A.
import { beforeAll, describe, expect, it } from 'vitest';
import type { ClienteSupabase } from '@/shared/supabase/cliente.ts';
import type { Database } from '@/shared/supabase/tipos.ts';
import { crearClienteDePrueba, crearUsuariosDePrueba, type UsuarioDePrueba } from './rls.ts';

const PERMISO_DENEGADO = '42501';

// Tablas con `id` propio. `perfil` (clave user_id) y `repaso` (clave pregunta_id) tienen su propia prueba.
type NombreDeTabla = Exclude<keyof Database['public']['Tables'], 'perfil' | 'repaso'>;

interface ResultadoDeEscritura {
  readonly error: { readonly code: string } | null;
  readonly count?: number | null;
}

export interface ConfigRlsDeTabla {
  readonly tabla: NombreDeTabla;
  /** Crea una fila de `usuario` (con lo que necesite: área, hábito…) y devuelve su id. */
  crearFila(usuario: UsuarioDePrueba): Promise<string>;
  /** `usuario` intenta insertar una fila válida pero con `user_id` ajeno. */
  insertarConUserId(usuario: UsuarioDePrueba, userIdAjeno: string): PromiseLike<ResultadoDeEscritura>;
  /** `usuario` intenta cambiar un campo de texto de la fila `id` (con count exacto). */
  actualizar(cliente: ClienteSupabase, id: string): PromiseLike<ResultadoDeEscritura>;
  /** Para tablas hijas: `intruso` intenta crear una fila suya colgada de una fila del `dueno`. */
  colgarDeFilaAjena?(intruso: UsuarioDePrueba, dueno: UsuarioDePrueba): Promise<ResultadoDeEscritura>;
}

const contar = async (cliente: ClienteSupabase, tabla: NombreDeTabla, id: string): Promise<number> => {
  const { count } = await cliente.from(tabla).select('id', { count: 'exact', head: true }).eq('id', id).throwOnError();
  return count ?? 0;
};

export function probarRlsDeTabla(config: ConfigRlsDeTabla): void {
  const { tabla } = config;

  describe(`RLS de ${tabla}`, () => {
    let a: UsuarioDePrueba;
    let b: UsuarioDePrueba;
    let idDeA: string;

    beforeAll(async () => {
      ({ a, b } = await crearUsuariosDePrueba());
      idDeA = await config.crearFila(a);
    });

    it('A ve su fila y B no', async () => {
      expect(await contar(a.cliente, tabla, idDeA)).toBe(1);
      expect(await contar(b.cliente, tabla, idDeA)).toBe(0);
    });

    it('B no puede actualizar la fila de A', async () => {
      const { count, error } = await config.actualizar(b.cliente, idDeA);
      expect(error).toBeNull();
      expect(count).toBe(0);
    });

    it('B no puede borrar la fila de A', async () => {
      const { count } = await b.cliente.from(tabla).delete({ count: 'exact' }).eq('id', idDeA).throwOnError();
      expect(count).toBe(0);
      expect(await contar(a.cliente, tabla, idDeA)).toBe(1);
    });

    it('B no puede insertar a nombre de A (criterio 2)', async () => {
      const { error } = await config.insertarConUserId(b, a.userId);
      expect(error?.code).toBe(PERMISO_DENEGADO);
    });

    it('A no puede pasarle su fila a B', async () => {
      const { error } = await a.cliente.from(tabla).update({ user_id: b.userId }).eq('id', idDeA);
      expect(error?.code).toBe(PERMISO_DENEGADO);
    });

    if (config.colgarDeFilaAjena) {
      const colgar = config.colgarDeFilaAjena;
      it('B no puede colgar una fila suya de una fila de A', async () => {
        const { error } = await colgar(b, a);
        expect(error?.code).toBe(PERMISO_DENEGADO);
      });
    }

    it('sin sesión no se ve nada', async () => {
      const { error } = await crearClienteDePrueba().from(tabla).select('id');
      expect(error?.code).toBe(PERMISO_DENEGADO);
    });
  });
}
