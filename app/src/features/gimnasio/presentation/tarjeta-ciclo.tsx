import ArrowLeftRight from 'lucide-react-native/icons/arrow-left-right';
import { Text, View } from 'react-native';

import { Boton, BotonIcono, Enlace, Tarjeta, Texto, type Accion } from '@/shared/ui';

import type { CicloDeHoy, Rutina } from '../application/consultas';
import { abreviar, agruparDias, descansoSeguido, type DiaDeCiclo } from '../domain/ciclo';
import { DESCANSO, diasDe, plural, verPaso } from './textos';

const TANDAS_VISIBLES = 4;

type Props = {
  readonly ciclo: CicloDeHoy;
  readonly rutinas: readonly Rutina[];
  readonly alEditar: () => void;
  readonly alCambiarHoy: () => void;
  /** Empezar, seguir o ver el entreno de hoy. */
  readonly entrenar: Accion;
};

/** "Descanso · día 1 de 2" o el nombre de la rutina (HU-GYM-07, criterio 4). */
export function textoDeHoy(
  { pasos }: CicloDeHoy,
  hoy: DiaDeCiclo,
  rutinas: readonly Rutina[],
): string {
  const descanso = hoy.rutinaId === null ? descansoSeguido(pasos, hoy.orden) : null;
  return descanso
    ? `${DESCANSO} · día ${descanso.dia} de ${descanso.de}`
    : verPaso(rutinas, hoy.rutinaId).nombre;
}

function Tira({ ciclo: { pasos, hoy }, rutinas }: Pick<Props, 'ciclo' | 'rutinas'>) {
  return (
    <View
      className="flex-row flex-wrap gap-1"
      accessible
      accessibilityLabel={`Tu ciclo: ${pasos.map((paso) => verPaso(rutinas, paso).nombre).join(', ')}`}
    >
      {pasos.map((paso, i) => {
        const orden = i + 1;
        const { nombre, color } = verPaso(rutinas, paso);
        const actual = orden === hoy?.orden;
        return (
          <View key={orden} className="items-center gap-1">
            <View
              className="rounded-pastilla border-2 p-[2px]"
              style={{ borderColor: actual ? color : 'transparent' }}
            >
              <View
                className="h-8 w-8 items-center justify-center rounded-pastilla border-2"
                style={{ borderColor: color, backgroundColor: actual ? color : undefined }}
              >
                <Text
                  className={`font-negrita text-etiqueta ${actual ? 'text-superficie' : 'text-tinta'}`}
                >
                  {paso ? abreviar(nombre) : 'D'}
                </Text>
              </View>
            </View>
            <Texto variante="etiqueta">{orden}</Texto>
          </View>
        );
      })}
    </View>
  );
}

/** Dónde va el ciclo, qué toca hoy y qué viene (HU-GYM-07). Mockup: Gimnasio › GdRutinas. */
export function TarjetaCiclo({ ciclo, rutinas, alEditar, alCambiarHoy, entrenar }: Props) {
  const { pasos, hoy, proximos } = ciclo;
  return (
    <Tarjeta className="gap-3">
      <View className="flex-row items-center justify-between">
        <Texto variante="etiqueta">TU CICLO · {plural(pasos.length, 'DÍA')}</Texto>
        <Enlace texto="Editar ciclo" alTocar={alEditar} />
      </View>
      <Tira ciclo={ciclo} rutinas={rutinas} />
      {hoy ? (
        <>
          <Texto variante="secundario">
            Próximos:{' '}
            {agruparDias(proximos)
              .slice(0, TANDAS_VISIBLES)
              .map(({ desde, hasta, rutinaId }, i) => (
                <Texto key={desde} variante="secundario">
                  {i > 0 ? ' · ' : ''}
                  <Texto variante="secundario" peso="negrita">
                    {diasDe(desde, hasta)}
                  </Texto>{' '}
                  {verPaso(rutinas, rutinaId).nombre}
                </Texto>
              ))}
          </Texto>
          <View className="flex-row items-center gap-3 rounded-tarjeta bg-gimnasio-suave p-3">
            <View className="flex-1">
              <Texto variante="etiqueta" className="text-gimnasio-texto">
                HOY TOCA · PASO {hoy.orden} DE {pasos.length}
              </Texto>
              <Texto variante="cifra">{textoDeHoy(ciclo, hoy, rutinas)}</Texto>
            </View>
            {hoy.estado === 'hecho' ? (
              <Texto peso="negrita">Hecho</Texto>
            ) : (
              <BotonIcono
                icono={ArrowLeftRight}
                etiqueta="Hacer otra cosa hoy"
                alTocar={alCambiarHoy}
              />
            )}
          </View>
          {hoy.rutinaId === null || hoy.estado === 'hecho' ? null : <Boton {...entrenar} />}
        </>
      ) : (
        <Texto variante="secundario">Falta decir qué te toca hoy: ábrelo en Editar ciclo.</Texto>
      )}
    </Tarjeta>
  );
}
