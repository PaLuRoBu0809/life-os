import { useEffect, useState } from 'react';

const CADA = 30_000;

/** La hora exacta en que ocurre algo. Aparte para poder fijarla en las pruebas. */
export const ahoraMismo = (): Date => new Date();

/** La hora del teléfono, al día mientras la pantalla está abierta. */
export function useAhora(): Date {
  const [ahora, setAhora] = useState(ahoraMismo);
  useEffect(() => {
    const reloj = setInterval(() => setAhora(ahoraMismo()), CADA);
    return () => clearInterval(reloj);
  }, []);
  return ahora;
}
