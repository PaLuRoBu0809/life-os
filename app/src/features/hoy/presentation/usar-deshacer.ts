import { useEffect, useState } from 'react';

const MS_VISIBLE = 8000;

type Deshacer = { readonly texto: string; readonly alDeshacer: () => Promise<void> };

/** Lo último que se hizo, mientras todavía se puede deshacer (DR-06). */
export function useDeshacer() {
  const [ultimo, setUltimo] = useState<Deshacer | null>(null);
  useEffect(() => {
    if (!ultimo) return;
    const espera = setTimeout(() => setUltimo(null), MS_VISIBLE);
    return () => clearTimeout(espera);
  }, [ultimo]);
  return {
    ultimo,
    ofrecer: setUltimo,
    deshacer: async () => {
      setUltimo(null);
      await ultimo?.alDeshacer();
    },
  };
}
