import { usarBase } from './base';
import { columnasDe, type Cambios, type NombreDeTabla } from './esquema';

/** Un cambio nuevo siempre es posterior al anterior, aunque el reloj del teléfono se atrase. */
export function marcarHora(anterior: string | null, ahora = Date.now()): string {
  const previa = anterior ? Date.parse(anterior) : Number.NaN;
  return new Date(Number.isNaN(previa) ? ahora : Math.max(ahora, previa + 1)).toISOString();
}

/**
 * La única forma de escribir en el teléfono. Crea la fila o cambia solo las columnas recibidas.
 * Lo que no se conoce se deja sin escribir: así no pisa en la nube un valor que aún no ha bajado.
 * `ahora` es para lo que la app guarda sola: con una hora anterior, pierde contra lo que hizo la persona.
 */
export async function guardarFila<T extends NombreDeTabla>(
  tabla: T,
  id: string,
  cambios: Cambios<T>,
  ahora?: number,
): Promise<void> {
  const { base, dueno } = usarBase();
  const validas = columnasDe(tabla);
  const columnas = Object.keys(cambios);
  const extrana = columnas.find((columna) => !validas.includes(columna));
  if (extrana) throw new Error(`La tabla ${tabla} no tiene la columna ${extrana}.`);
  const valores = Object.values(cambios);

  await base.writeTransaction(async (tx) => {
    const actual = await tx.getOptional<{ actualizado_en: string | null }>(
      `select actualizado_en from ${tabla} where id = ?`,
      [id],
    );
    const hora = marcarHora(actual?.actualizado_en ?? null, ahora);
    if (actual) {
      const asignar = [...columnas, 'actualizado_en'].map((columna) => `${columna} = ?`).join(', ');
      await tx.execute(`update ${tabla} set ${asignar} where id = ?`, [...valores, hora, id]);
      return;
    }
    const todas = ['id', 'user_id', 'creado_en', 'actualizado_en', ...columnas];
    await tx.execute(
      `insert into ${tabla} (${todas.join(', ')}) values (${todas.map(() => '?').join(', ')})`,
      [id, dueno, hora, hora, ...valores],
    );
  });
}

async function marcarBorrado(tabla: NombreDeTabla, id: string, borrar: boolean): Promise<void> {
  const { base } = usarBase();
  await base.writeTransaction(async (tx) => {
    const actual = await tx.getOptional<{ actualizado_en: string | null }>(
      `select actualizado_en from ${tabla} where id = ? and borrado_en is ${borrar ? '' : 'not '}null`,
      [id],
    );
    if (!actual) return;
    const hora = marcarHora(actual.actualizado_en);
    await tx.execute(`update ${tabla} set borrado_en = ?, actualizado_en = ? where id = ?`, [
      borrar ? hora : null,
      hora,
      id,
    ]);
  });
}

/** Borra para la persona, pero deja la fila: así el borrado también llega a la nube y a sus otros teléfonos. */
export const borrarFila = (tabla: NombreDeTabla, id: string): Promise<void> =>
  marcarBorrado(tabla, id, true);

/** Deshace `borrarFila`. Sin borrar, no hace nada. */
export const restaurarFila = (tabla: NombreDeTabla, id: string): Promise<void> =>
  marcarBorrado(tabla, id, false);
