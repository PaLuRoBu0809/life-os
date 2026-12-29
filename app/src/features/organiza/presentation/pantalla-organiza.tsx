import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler } from 'react-native';

import {
  comenzarDia,
  estaAbierto,
  huecosLibres,
  tiempoUtil,
  useBloquesDelDia,
  useDia,
} from '@/features/hoy';
import type { BloqueDelDia } from '@/shared/bloques/proveedor';
import { fechaLocal, minutoDelDia } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';

import { posponerOrganiza } from '../application/consultas';
import { proponerFoco } from '../domain/plan';
import { PasoFoco } from './paso-foco';
import { PasoHuecos } from './paso-huecos';
import { PasoLlegada } from './paso-llegada';
import { PasoPlan } from './paso-plan';
import { ResumenDelPlan } from './resumen-del-plan';
import { VersionCorta } from './version-corta';

const PASOS = ['llegada', 'plan', 'huecos', 'foco', 'resumen'] as const;

type Props = {
  readonly alTerminar: () => void;
  /** Una sección se encarga de quitar su bloque: `true` si lo hizo. */
  readonly alQuitar?: (bloque: BloqueDelDia) => boolean;
  /** Lo que otra sección pregunta al ver el plan. */
  readonly children?: ReactNode;
};

/** El recorrido de la mañana, o su versión corta (HU-HOY-01 a 06). */
export function PantallaOrganiza({ alTerminar, alQuitar, children }: Props) {
  const momento = useAhora();
  const fecha = fechaLocal(momento);
  const ahora = minutoDelDia(momento);
  const dia = useDia(fecha);
  const bloques = useBloquesDelDia(fecha);
  const [indice, setIndice] = useState(0);
  const [elegido, setElegido] = useState<string | null>(null);
  // La versión se decide al abrir: cruzar las 12:00 a mitad del recorrido no lo cambia.
  const [inicio] = useState(ahora);

  useEffect(() => {
    const boton = BackHandler.addEventListener('hardwareBackPress', () => {
      if (indice === 0) return false;
      setIndice(indice - 1);
      return true;
    });
    return () => boton.remove();
  }, [indice]);

  if (!dia || !bloques) return null;

  const abiertos = bloques.filter(({ estado }) => estaAbierto(estado));
  const porHacer = abiertos.filter(({ fin }) => fin > ahora);
  // Si el elegido se quitó o se pasó a otro día, vuelve a la propuesta.
  const foco =
    porHacer.find(({ id }) => id === (elegido ?? dia.focoId)) ??
    proponerFoco(porHacer) ??
    undefined;

  const comenzar = async () => {
    await comenzarDia(fecha, foco?.id ?? null);
    alTerminar();
  };
  const posponer = () => {
    posponerOrganiza(fecha);
    alTerminar();
  };
  const alVolver = () => setIndice(indice - 1);
  const alSeguir = () => setIndice(indice + 1);

  if (inicio >= dia.limiteOrganiza) {
    return (
      <VersionCorta
        dia={dia}
        ahora={ahora}
        bloques={porHacer}
        sinHacer={abiertos.filter(({ fin }) => fin <= ahora)}
        focoId={foco?.id ?? null}
        alElegirFoco={setElegido}
        alPosponer={posponer}
        alComenzar={() => void comenzar()}
      >
        {children}
      </VersionCorta>
    );
  }

  switch (PASOS[indice]) {
    case 'plan':
      return (
        <PasoPlan
          dia={dia}
          bloques={porHacer}
          alQuitar={alQuitar}
          alVolver={alVolver}
          alSeguir={alSeguir}
        >
          {children}
        </PasoPlan>
      );
    case 'huecos':
      return (
        <PasoHuecos
          dia={dia}
          bloques={bloques}
          huecos={huecosLibres(bloques, tiempoUtil(dia.despertar, dia.cierre, ahora))}
          alVolver={alVolver}
          alSeguir={alSeguir}
        />
      );
    case 'foco':
      return (
        <PasoFoco
          bloques={porHacer}
          focoId={foco?.id ?? null}
          alElegir={setElegido}
          alVolver={alVolver}
          alSeguir={alSeguir}
        />
      );
    case 'resumen':
      return (
        <ResumenDelPlan
          fecha={fecha}
          ahora={ahora}
          bloques={porHacer}
          foco={foco}
          alVolver={alVolver}
          alComenzar={() => void comenzar()}
        />
      );
    default:
      return <PasoLlegada dia={dia} alPosponer={posponer} alSeguir={alSeguir} />;
  }
}
