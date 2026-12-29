import { useBaseAbierta, type Base } from './base';
import { SIN_CUENTA } from './ids';
import { pasarACuenta } from './pasar-a-cuenta';

type Opciones = {
  readonly abrir: (archivo: string) => Base;
  /** Empieza a sincronizar. No espera a la red. */
  readonly conectar: (base: Base, dueno: string) => void;
};

export type SesionDeDatos = {
  /** Abre los datos de una cuenta, o los del teléfono con `null`. */
  readonly usar: (cuentaId: string | null) => Promise<void>;
  readonly cerrar: () => Promise<void>;
};

const archivoDe = (dueno: string): string =>
  dueno === SIN_CUENTA ? 'lifeos-sin-cuenta.db' : `lifeos-${dueno}.db`;

/** Cuántas filas distintas faltan por subir. */
export const SQL_PENDIENTES =
  "select count(distinct json_extract(data, '$.type') || json_extract(data, '$.id')) as cantidad from ps_crud";

/** Un archivo por cuenta: los datos de dos personas nunca se mezclan en el mismo teléfono. */
export function crearSesionDeDatos({ abrir, conectar }: Opciones): SesionDeDatos {
  const abrirLista = async (dueno: string): Promise<Base> => {
    const base = abrir(archivoDe(dueno));
    await base.init();
    return base;
  };

  const cerrarActual = async (): Promise<void> => {
    const { abierta } = useBaseAbierta.getState();
    if (!abierta) return;
    useBaseAbierta.setState({ abierta: null });
    const { base, dueno } = abierta;
    await base.disconnect();
    // Al salir no quedan datos en el teléfono, salvo que falte subir algo: se conservan para no perderlos.
    if (dueno !== SIN_CUENTA) {
      const { cantidad } = await base.get<{ cantidad: number }>(SQL_PENDIENTES);
      if (cantidad === 0) await base.disconnectAndClear();
    }
    await base.close();
  };

  const abrirPara = async (cuentaId: string | null): Promise<void> => {
    const dueno = cuentaId ?? SIN_CUENTA;
    if (useBaseAbierta.getState().abierta?.dueno === dueno) return;
    await cerrarActual();
    const base = await abrirLista(dueno);
    if (dueno === SIN_CUENTA) {
      // Sin cuenta nada se sube: la cola solo crecería. Al crear la cuenta se copian las filas.
      await base.execute('delete from ps_crud');
    } else {
      const suelta = await abrirLista(SIN_CUENTA);
      await pasarACuenta(suelta, base, dueno);
      await suelta.close();
      conectar(base, dueno);
    }
    useBaseAbierta.setState({ abierta: { base, dueno } });
  };

  // De a uno: entrar y salir casi a la vez no puede dejar dos bases abiertas.
  let turno: Promise<void> = Promise.resolve();
  const enTurno = (tarea: () => Promise<void>): Promise<void> => {
    const siguiente = turno.then(tarea);
    turno = siguiente.catch(() => undefined);
    return siguiente;
  };

  return {
    usar: (cuentaId) => enTurno(() => abrirPara(cuentaId)),
    cerrar: () => enTurno(cerrarActual),
  };
}
