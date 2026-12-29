import { useEffect, useState } from 'react';

import { useBaseAbierta } from './base';
import { SIN_CUENTA } from './ids';
import { SQL_PENDIENTES } from './sesion-de-datos';

/** Filas de una consulta, al día cada vez que cambian sus tablas. `null` mientras lee por primera vez. */
export function useFilas<F>(
  sql: string,
  parametros: readonly (string | number)[] = [],
  tablas?: readonly string[],
): readonly F[] | null {
  const abierta = useBaseAbierta((estado) => estado.abierta);
  const [filas, setFilas] = useState<readonly F[] | null>(null);
  const clave = JSON.stringify([parametros, tablas]);

  useEffect(() => {
    if (!abierta) return;
    const control = new AbortController();
    const [valores, solo] = JSON.parse(clave) as [(string | number)[], string[] | null];
    abierta.base.watch(
      sql,
      valores,
      {
        onResult: ({ array }) =>
          !control.signal.aborted && setFilas(array as readonly unknown[] as readonly F[]),
      },
      { signal: control.signal, ...(solo && { tables: solo }) },
    );
    return () => {
      control.abort();
      setFilas(null);
    };
  }, [abierta, sql, clave]);

  return filas;
}

export type Respaldo = {
  readonly conCuenta: boolean;
  readonly pendientes: number;
  readonly ultimo: Date | null;
};

/** Qué falta por subir y cuándo fue el último respaldo (HU-AJU-18, criterio 2; HU-AJU-19). */
export function useRespaldo(): Respaldo {
  const abierta = useBaseAbierta((estado) => estado.abierta);
  const cola = useFilas<{ cantidad: number }>(SQL_PENDIENTES, [], ['ps_crud']);
  const [ultimo, setUltimo] = useState<Date | null>(null);

  useEffect(() => {
    if (!abierta) return;
    const { base } = abierta;
    const leer = () => setUltimo(base.currentStatus.lastSyncedAt ?? null);
    leer();
    return base.registerListener({ statusChanged: leer });
  }, [abierta]);

  const conCuenta = abierta !== null && abierta.dueno !== SIN_CUENTA;
  return { conCuenta, pendientes: conCuenta ? (cola?.[0]?.cantidad ?? 0) : 0, ultimo };
}

/** ¿Ya bajó de la nube todo lo de esta cuenta alguna vez? Sin cuenta no hay nada que esperar. */
export function usePrimeraBajada(): boolean {
  const abierta = useBaseAbierta((estado) => estado.abierta);
  const [bajo, setBajo] = useState(false);

  useEffect(() => {
    if (!abierta) return;
    const { base, dueno } = abierta;
    const leer = () => setBajo(dueno === SIN_CUENTA || base.currentStatus.hasSynced === true);
    leer();
    return base.registerListener({ statusChanged: leer });
  }, [abierta]);

  return bajo;
}
