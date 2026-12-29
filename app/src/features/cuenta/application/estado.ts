import { create } from 'zustand';

import type { EstadoDeCuenta } from '../domain/cuenta';

export const useEstadoDeCuenta = create<EstadoDeCuenta>()(() => ({ tipo: 'cargando' }));

export const cambiarEstado = (estado: EstadoDeCuenta): void =>
  useEstadoDeCuenta.setState(estado, true);
