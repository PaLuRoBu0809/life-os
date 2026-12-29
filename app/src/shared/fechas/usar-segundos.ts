import { useEffect, useState } from 'react';

import { ahoraMismo } from './usar-ahora';

/** Segundos desde un momento, al día cada segundo. Se calcula de la hora: sobrevive a cerrar la app. */
export function useSegundosDesde(desde: string): number {
  const [ahora, setAhora] = useState(() => ahoraMismo().getTime());
  useEffect(() => {
    const reloj = setInterval(() => setAhora(ahoraMismo().getTime()), 1000);
    return () => clearInterval(reloj);
  }, []);
  return Math.max(0, Math.floor((ahora - Date.parse(desde)) / 1000));
}
