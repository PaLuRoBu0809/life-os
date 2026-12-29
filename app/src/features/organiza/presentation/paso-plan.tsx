import { useState, type ReactNode } from 'react';

import { HojaAjustar, moverBloque, pasarAManana, type Dia } from '@/features/hoy';
import { tituloDe, type BloqueDelDia } from '@/shared/bloques/proveedor';
import { Boton, formatearDuracion, Marco, Tarjeta, Texto } from '@/shared/ui';

import { sugerirAligerar } from '../domain/plan';
import { FilaDePlan } from './fila-de-plan';
import { DE_CUATRO } from './textos';

function EnergiaBaja({
  bloques,
  alDecidir,
}: {
  readonly bloques: readonly BloqueDelDia[];
  readonly alDecidir: () => void;
}) {
  const sugerencia = sugerirAligerar(bloques);
  if (!sugerencia) return null;
  const { acortar, pasar } = sugerencia;
  return (
    <Tarjeta className="gap-3">
      <Texto peso="negrita">Llegas con energía baja</Texto>
      <Texto variante="secundario">
        Te sugiero aligerar un bloque. No cambio nada sin que lo aceptes.
      </Texto>
      {acortar ? (
        <Boton
          tipo="secundario"
          texto={`Acortar ${tituloDe(acortar.bloque)} a ${formatearDuracion(acortar.a.fin - acortar.a.inicio)}`}
          alTocar={() => void moverBloque(acortar.bloque.id, acortar.a).then(alDecidir)}
        />
      ) : null}
      <Boton
        tipo="secundario"
        texto={`Pasar ${tituloDe(pasar)} a mañana`}
        alTocar={() => void pasarAManana(pasar.id).then(alDecidir)}
      />
      <Boton tipo="contorno" texto="Dejar el plan" alTocar={alDecidir} />
    </Tarjeta>
  );
}

type Props = {
  readonly dia: Dia;
  /** Los que faltan por hacer. */
  readonly bloques: readonly BloqueDelDia[];
  readonly alVolver: () => void;
  readonly alSeguir: () => void;
  readonly alQuitar?: (bloque: BloqueDelDia) => boolean;
  readonly children?: ReactNode;
};

/** HU-HOY-03. Mockups: Hoy › HdPlan y HdEnergiaBaja. */
export function PasoPlan({ dia, bloques, alVolver, alSeguir, alQuitar, children }: Props) {
  const [decidido, setDecidido] = useState(false);
  const [ajustando, setAjustando] = useState<BloqueDelDia | null>(null);
  return (
    <Marco
      pasos={DE_CUATRO(2)}
      antetitulo="Organiza tu día"
      titulo="Tu plan de hoy"
      descripcion={
        bloques.length > 0
          ? 'Toca un bloque para moverlo, acortarlo o quitarlo.'
          : 'Aún no hay bloques. En el siguiente paso puedes llenar tus ratos libres.'
      }
      otra={{ texto: 'Atrás', alTocar: alVolver }}
      seguir={{ texto: 'Siguiente: huecos', alTocar: alSeguir }}
    >
      {children}
      {dia.energia === 'baja' && !decidido ? (
        <EnergiaBaja bloques={bloques} alDecidir={() => setDecidido(true)} />
      ) : null}
      {bloques.length > 0 ? (
        <Tarjeta>
          {bloques.map((bloque) => (
            <FilaDePlan
              key={bloque.id}
              bloque={bloque}
              etiqueta="Ajustar"
              alTocar={() => setAjustando(bloque)}
            />
          ))}
        </Tarjeta>
      ) : null}
      {ajustando ? (
        <HojaAjustar bloque={ajustando} alQuitar={alQuitar} alCerrar={() => setAjustando(null)} />
      ) : null}
    </Marco>
  );
}
