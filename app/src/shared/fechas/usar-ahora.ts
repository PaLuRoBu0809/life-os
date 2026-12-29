import { useEffect, useState } from 'react';

const CADA = 30_000;

/** La hora del teléfono, al día mientras la pantalla está abierta. */
export function useAhora(): Date {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const reloj = setInterval(() => setAhora(new Date()), CADA);
    return () => clearInterval(reloj);
  }, []);
  return ahora;
}
