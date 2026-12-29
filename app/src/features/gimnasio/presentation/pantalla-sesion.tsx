import { SafeAreaView } from 'react-native-safe-area-context';

import { useBloque } from '@/features/hoy';
import { Vacio } from '@/shared/ui';

import { useSesion } from '../application/consultas-sesion';
import { ResumenDeLaSesion } from './resumen-sesion';
import { SesionEnCurso } from './sesion-en-curso';
import { SesionPrevia } from './sesion-previa';

type Props = {
  readonly bloqueId: string;
  readonly alVolver: () => void;
  readonly alAbrirEjercicio: (id: string) => void;
  readonly alCrearRutina: () => void;
};

/** El entreno de un bloque: antes, durante o después (HU-GYM-10 y 16). */
export function PantallaSesion({ bloqueId, alVolver, alAbrirEjercicio, alCrearRutina }: Props) {
  const bloque = useBloque(bloqueId);
  const sesion = useSesion(bloqueId);
  if (bloque === undefined || sesion === undefined) return null;
  if (!bloque) {
    return (
      <SafeAreaView className="flex-1 justify-center bg-fondo p-4">
        <Vacio
          area="gimnasio"
          titulo="Este entreno ya no está"
          descripcion="Puede que lo hayas quitado desde otro teléfono."
          accion={{ texto: 'Volver a Hoy', alTocar: alVolver }}
        />
      </SafeAreaView>
    );
  }
  const conSeries = sesion?.ejercicios.some(({ series }) => series.length > 0) ?? false;
  const cerrado = bloque.estado === 'hecho' || bloque.estado === 'parcial';
  if (sesion && conSeries && cerrado) {
    return <ResumenDeLaSesion sesion={sesion} fecha={bloque.fecha} alVolver={alVolver} />;
  }
  // Uno que pasó la medianoche sin cerrarse, pero con series, se puede terminar.
  if (sesion && (conSeries || bloque.estado === 'en_curso')) {
    return (
      <SesionEnCurso sesion={sesion} alVolver={alVolver} alAbrirEjercicio={alAbrirEjercicio} />
    );
  }
  return <SesionPrevia bloque={bloque} alVolver={alVolver} alCrearRutina={alCrearRutina} />;
}
