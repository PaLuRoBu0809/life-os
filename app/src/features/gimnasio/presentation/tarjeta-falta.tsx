import { useState } from 'react';

import { Aviso } from '@/shared/ui';

import { useCiclo } from '../application/consultas';
import { vanDosFaltasSeguidas } from '../domain/faltas';
import { HojaFalta, tituloDeFalta, usePorDecidir } from './hoja-falta';

/** El entreno que no se hizo y aún no se decide qué hacer con él (HU-GYM-17). */
export function TarjetaFalta({
  textoConfirmar = 'Confirmar',
}: {
  readonly textoConfirmar?: string;
}) {
  const decidir = usePorDecidir('antes');
  const [abierta, setAbierta] = useState(false);
  if (!decidir) return null;
  return (
    <>
      <Aviso
        tipo="atencion"
        titulo={tituloDeFalta(decidir.faltas, decidir.rutinas, decidir.hoy)}
        descripcion="Tú decides cómo sigue el ciclo."
        accion={{ texto: 'Decidir', alTocar: () => setAbierta(true) }}
      />
      {abierta ? (
        <HojaFalta
          cual="antes"
          textoConfirmar={textoConfirmar}
          alCerrar={() => setAbierta(false)}
        />
      ) : null}
    </>
  );
}

/** Al organizar el día la pregunta se abre sola una vez; cerrarla deja la tarjeta. */
export function PreguntaDeFalta() {
  const [cerrada, setCerrada] = useState(false);
  if (cerrada) return <TarjetaFalta />;
  return (
    <HojaFalta
      cual="antes"
      textoConfirmar="Confirmar y organizar el día"
      alCerrar={() => setCerrada(true)}
    />
  );
}

/** HU-GYM-18, criterio 3. Sin reproche: una sesión corta también cuenta. */
export function AvisoDosFaltas() {
  const ciclo = useCiclo();
  if (!ciclo?.hoy || !vanDosFaltasSeguidas(ciclo.dias, ciclo.hoy.fecha)) return null;
  return (
    <Aviso
      titulo="No falles dos veces seguidas"
      descripcion="Hoy es buen día para volver. Una sesión corta también cuenta."
    />
  );
}
