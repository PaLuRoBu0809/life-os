import type { Base } from './base';
import { columnasDe, TABLAS } from './esquema';
import { idParaDueno } from './ids';

type FilaLocal = { readonly id: string } & Readonly<Record<string, string | number | null>>;

/**
 * Pasa a la cuenta lo registrado sin ella (HU-AJU-18, criterio 3). Se puede repetir: si la app se cierra a la
 * mitad, la siguiente vez termina sin duplicar.
 */
export async function pasarACuenta(origen: Base, destino: Base, dueno: string): Promise<void> {
  const filas: { tabla: (typeof TABLAS)[number]; fila: FilaLocal }[] = [];
  for (const tabla of TABLAS) {
    const leidas = await origen.getAll<FilaLocal>(`select * from ${tabla}`);
    filas.push(...leidas.map((fila) => ({ tabla, fila })));
  }
  if (filas.length === 0) return;

  const dias = new Map(
    filas
      .filter(({ tabla }) => tabla === 'dia')
      .map(({ tabla, fila }) => [fila.id, idParaDueno(tabla, fila, dueno)]),
  );

  await destino.writeTransaction(async (tx) => {
    for (const { tabla, fila } of filas) {
      const id = idParaDueno(tabla, fila, dueno);
      const nueva: Record<string, string | number | null> = { ...fila, id, user_id: dueno };
      if (tabla === 'bloque') nueva.dia_id = dias.get(String(fila.dia_id)) ?? fila.dia_id ?? null;

      const columnas = columnasDe(tabla).filter((columna) => nueva[columna] != null);
      const valores = columnas.map((columna) => nueva[columna]);
      const actual = await tx.getOptional<{ actualizado_en: string | null }>(
        `select actualizado_en from ${tabla} where id = ?`,
        [id],
      );
      if (!actual) {
        await tx.execute(
          `insert into ${tabla} (id, ${columnas.join(', ')}) values (?, ${columnas.map(() => '?').join(', ')})`,
          [id, ...valores],
        );
      } else if (
        Date.parse(String(nueva.actualizado_en)) > Date.parse(actual.actualizado_en ?? '')
      ) {
        const asignar = columnas.map((columna) => `${columna} = ?`).join(', ');
        await tx.execute(`update ${tabla} set ${asignar} where id = ?`, [...valores, id]);
      }
    }
  });
  await origen.disconnectAndClear();
}
