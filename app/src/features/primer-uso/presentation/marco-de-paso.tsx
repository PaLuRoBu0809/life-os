import type { ReactNode } from 'react';

import { Marco, type Accion } from '@/shared/ui';

import { useRecorrido } from '../application/consultas';
import { numeroDe, type Paso } from '../domain/recorrido';

type Props = {
  readonly paso: Paso;
  readonly titulo: string;
  readonly descripcion: string;
  readonly saltar?: Accion;
  readonly seguir: Accion & { readonly inactivo?: boolean };
  readonly children: ReactNode;
};

export function MarcoDePaso({ paso, saltar, ...resto }: Props) {
  const pasos = useRecorrido()?.pasos;
  return (
    <Marco
      pasos={pasos && { actual: numeroDe(pasos, paso), total: pasos.length + 1 }}
      otra={saltar}
      {...resto}
    />
  );
}
