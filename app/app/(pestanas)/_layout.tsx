import { Redirect, router, Tabs, type Href } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useRecordatorioTocado } from '@/features/avisos';
import { useEstadoDeCuenta } from '@/features/cuenta';
import { useGimnasioEnMarcha } from '@/features/gimnasio';
import { leerBloque, useDiaEnMarcha } from '@/features/hoy';
import { BuscandoDatos, porResponder, useRecorrido } from '@/features/primer-uso';
import { rutaDeBloque } from '@/shared/bloques/proveedor';
import { usePrimeraBajada } from '@/shared/datos';
import { BarraInferior, PESTANAS, type Pestana } from '@/shared/ui';

const RUTA: Readonly<Record<Pestana, string>> = {
  hoy: 'index',
  gimnasio: 'gimnasio',
  proyectos: 'proyectos',
  aprendizaje: 'aprendizaje',
  lectura: 'lectura',
};

function Barra({ activa, alCambiar }: { activa: string; alCambiar: (ruta: string) => void }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View className="bg-fondo px-3 pt-2" style={{ paddingBottom: bottom + 8 }}>
      <BarraInferior
        activa={PESTANAS.find((pestana) => RUTA[pestana] === activa) ?? 'hoy'}
        alCambiar={(pestana) => alCambiar(RUTA[pestana])}
      />
    </View>
  );
}

async function abrirBloque(id: string): Promise<void> {
  const bloque = await leerBloque(id);
  if (bloque) router.push(rutaDeBloque(bloque) as Href);
}

/** Lo que corre mientras la app está abierta. No dibuja nada. */
function EnMarcha() {
  useDiaEnMarcha();
  useGimnasioEnMarcha();
  useRecordatorioTocado((id) => void abrirBloque(id));
  return null;
}

/** Antes de mostrar una sección: con o sin cuenta, y el primer uso respondido. */
export default function LayoutPestanas() {
  const { tipo } = useEstadoDeCuenta();
  const primerUso = useRecorrido();
  const yaBajo = usePrimeraBajada();
  const [sinEsperar, setSinEsperar] = useState(false);

  if (tipo === 'cargando') return null;
  if (tipo === 'sin_decidir') return <Redirect href="/primer-uso" />;
  if (!primerUso) return null;
  if (tipo === 'con_cuenta' && !primerUso.hayPerfil && !yaBajo && !sinEsperar) {
    return <BuscandoDatos alSeguir={() => setSinEsperar(true)} />;
  }
  const paso = porResponder(primerUso.recorrido, primerUso.pasos);
  if (!primerUso.recorrido.cerrado && paso) return <Redirect href={`/primer-uso/${paso}`} />;

  return (
    <>
      <EnMarcha />
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={({ state, navigateToTab }) => (
          <Barra
            activa={state.routes[state.index]?.name ?? 'index'}
            alCambiar={(ruta) => {
              const destino = state.routes.find(({ name }) => name === ruta);
              if (destino) navigateToTab(destino.key);
            }}
          />
        )}
      >
        {PESTANAS.map((pestana) => (
          <Tabs.Screen key={pestana} name={RUTA[pestana]} />
        ))}
      </Tabs>
    </>
  );
}
