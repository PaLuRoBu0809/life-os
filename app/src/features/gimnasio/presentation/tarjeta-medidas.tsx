import { View } from 'react-native';

import { minutoDelDia } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';
import { Boton, Enlace, Tarjeta, Texto } from '@/shared/ui';

import { useProgreso } from '../application/consultas-progreso';
import { recordarMedidas } from '../application/metas';
import { queTocaMedir } from '../domain/cuerpo';

const MEDIODIA = 12 * 60;

/** En Hoy, la mañana en que toca medirse (HU-GYM-24, criterio 6). Quien nunca se ha medido no la ve. */
export function TarjetaMedidas({ alRegistrar }: { readonly alRegistrar: () => void }) {
  const progreso = useProgreso();
  const deManana = minutoDelDia(useAhora()) < MEDIODIA;
  if (!progreso?.recordarMedidas || !deManana || progreso.medidas.length === 0) return null;
  const { peso, contorno } = queTocaMedir(progreso.medidas, progreso.hoy);
  if (!peso && !contorno) return null;
  const que = [peso ? 'tu peso' : '', contorno ? 'cintura y cuello' : ''].filter(Boolean);
  return (
    <Tarjeta className="gap-2">
      <Texto variante="etiqueta" className="text-gimnasio-texto">
        GIMNASIO
      </Texto>
      <Texto peso="negrita">Hoy toca medir {que.join(', ')}</Texto>
      <Texto variante="secundario">En ayunas y al despertar, para comparar siempre igual.</Texto>
      <View className="flex-row items-center gap-3">
        <View className="flex-1">
          <Boton tipo="secundario" texto="Registrar medidas" alTocar={alRegistrar} />
        </View>
        <Enlace texto="No recordarme" alTocar={() => void recordarMedidas(false)} />
      </View>
    </Tarjeta>
  );
}
