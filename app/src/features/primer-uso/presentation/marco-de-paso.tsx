import type { ReactNode } from 'react';

import { Marco, type Accion } from '@/shared/ui';

import { numeroDe, TOTAL_PASOS, type Paso } from '../domain/recorrido';

type Props = {
  readonly paso: Paso;
  readonly titulo: string;
  readonly descripcion: string;
  readonly saltar?: Accion;
  readonly seguir: Accion;
  readonly children: ReactNode;
};

export function MarcoDePaso({ paso, saltar, ...resto }: Props) {
  return <Marco pasos={{ actual: numeroDe(paso), total: TOTAL_PASOS }} otra={saltar} {...resto} />;
}
