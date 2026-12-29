import { Redirect, router } from 'expo-router';
import { useState } from 'react';

import { usePerfil } from '@/features/ajustes';
import { ProbarRecordatorio } from '@/features/avisos';
import { PantallaInicio, useEstadoDeCuenta } from '@/features/cuenta';
import { LineaDeHoy } from '@/features/hoy';
import {
  BuscandoDatos,
  porResponder,
  TarjetaPendientes,
  useRecorrido,
} from '@/features/primer-uso';
import { usePrimeraBajada } from '@/shared/datos';
import { irAPaso } from '@/shared/rutas/ir-a-paso';

export default function RutaInicial() {
  const estado = useEstadoDeCuenta();
  const perfil = usePerfil();
  const primerUso = useRecorrido();
  const yaBajo = usePrimeraBajada();
  const [sinEsperar, setSinEsperar] = useState(false);

  if (estado.tipo === 'cargando') return null;
  if (estado.tipo === 'sin_decidir') return <Redirect href="/primer-uso" />;
  if (!primerUso) return null;
  if (estado.tipo === 'con_cuenta' && !primerUso.hayPerfil && !yaBajo && !sinEsperar) {
    return <BuscandoDatos alSeguir={() => setSinEsperar(true)} />;
  }
  const paso = porResponder(primerUso.recorrido);
  if (!primerUso.recorrido.cerrado && paso) return <Redirect href={`/primer-uso/${paso}`} />;

  return (
    <PantallaInicio
      estado={estado}
      nombre={perfil?.nombre ?? null}
      alCrearCuenta={() => router.push('/cuenta')}
      alEditarPerfil={() => router.push('/perfil')}
    >
      <TarjetaPendientes alTerminar={irAPaso} />
      <ProbarRecordatorio />
      <LineaDeHoy />
    </PantallaInicio>
  );
}
