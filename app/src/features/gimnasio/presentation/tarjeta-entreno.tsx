import Check from 'lucide-react-native/icons/check';
import { Pressable, View } from 'react-native';

import type { BloqueDelDia } from '@/shared/bloques/proveedor';
import { Boton, COLOR_AREA, Tarjeta, Texto } from '@/shared/ui';

import { useEntrenoEnCurso, useSesion } from '../application/consultas-sesion';
import { elQueSigue, estaHecho, resumirSesion } from '../domain/sesion';
import { plural } from './textos';

type Props = {
  readonly alAbrirEjercicio: (bloqueId: string, ejercicioId: string) => void;
  readonly alAbrirSesion: (bloqueId: string) => void;
};

function EnCurso({ bloque, ...props }: Props & { readonly bloque: BloqueDelDia }) {
  const sesion = useSesion(bloque.id);
  if (!sesion) return null;
  const { ejercicios } = sesion;
  const { hechos, total, records } = resumirSesion(ejercicios, true);
  const sigue = elQueSigue(ejercicios);
  return (
    <Tarjeta className="gap-3 bg-gimnasio-suave">
      <View>
        <Texto variante="etiqueta" className="text-gimnasio-texto">
          AHORA
        </Texto>
        <Texto variante="cifra">{sesion.rutina ?? 'Entreno'}</Texto>
        <Texto variante="secundario">
          {hechos} de {total}
          {records.length > 0 ? ` · ${plural(records.length, 'récord')}` : ''}
        </Texto>
      </View>
      <View className="flex-row flex-wrap gap-2">
        {ejercicios.map((uno) => {
          const { id, nombre } = uno.ejercicio;
          const hecho = estaHecho(uno);
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`${nombre}${hecho ? ', hecho' : ''}. Registrar`}
              onPress={() => props.alAbrirEjercicio(bloque.id, id)}
              className="min-h-[44px] flex-row items-center gap-1 rounded-pastilla bg-superficie px-3 active:opacity-70"
            >
              {hecho ? <Check size={14} color={COLOR_AREA.gimnasio.color} strokeWidth={3} /> : null}
              <Texto variante="secundario" peso="semi" className="text-tinta">
                {nombre}
              </Texto>
            </Pressable>
          );
        })}
      </View>
      {sigue ? (
        <Boton
          texto="Registrar"
          etiqueta={`Registrar ${sigue.ejercicio.nombre}`}
          alTocar={() => props.alAbrirEjercicio(bloque.id, sigue.ejercicio.id)}
        />
      ) : (
        <Boton texto="Terminar entreno" alTocar={() => props.alAbrirSesion(bloque.id)} />
      )}
    </Tarjeta>
  );
}

/** En Hoy, mientras se entrena: directo a registrar (HU-GYM-25, criterio 2). */
export function TarjetaEntreno(props: Props) {
  const bloque = useEntrenoEnCurso();
  return bloque ? <EnCurso bloque={bloque} {...props} /> : null;
}
