import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatearFechaCorta } from '@/shared/fechas/fecha-corta';
import { COLOR, COLOR_ESTADO, Encabezado, Tarjeta, Texto, Vacio } from '@/shared/ui';

import { useRutinas, type Rutina } from '../application/consultas';
import { useProgreso } from '../application/consultas-progreso';
import {
  CICLOS_VISIBLES,
  colorDelDia,
  type CicloHecho,
  type ColorDeDia,
  type ComoFueEntreno,
} from '../domain/ciclos';
import { CifrasDeSesion } from './cifras-de-sesion';
import { plural } from './textos';

const { a_tiempo: BIEN, en_riesgo: FALTA } = COLOR_ESTADO;
const PINTURA: Readonly<
  Record<ColorDeDia, { readonly fondo: string; readonly borde: string; readonly nombre: string }>
> = {
  hecho: { fondo: BIEN.color, borde: BIEN.color, nombre: 'hecho' },
  recuperado: { fondo: BIEN.suave, borde: BIEN.color, nombre: 'recuperado otro día' },
  faltado: { fondo: FALTA.suave, borde: FALTA.color, nombre: 'no hecho' },
  descanso: { fondo: COLOR.relleno, borde: COLOR.relleno, nombre: 'descanso' },
  pendiente: { fondo: COLOR.superficie, borde: COLOR.borde, nombre: 'por hacer' },
};
const LEYENDA = Object.values(PINTURA);

function Cuadro({ cual }: { readonly cual: ColorDeDia }) {
  const { fondo, borde } = PINTURA[cual];
  return (
    <View
      className="h-7 flex-1 rounded-chip border-2"
      style={{ backgroundColor: fondo, borderColor: borde }}
    />
  );
}

const DE_ENTRENO: Readonly<Record<ComoFueEntreno, ColorDeDia>> = {
  hecho: 'hecho',
  recuperado: 'recuperado',
  faltado: 'faltado',
  pendiente: 'pendiente',
};

const nombrar = (rutinas: readonly Rutina[], id: string): string =>
  rutinas.find((rutina) => rutina.id === id)?.nombre ?? 'una rutina borrada';

/** "completo", "1 recuperado" o "faltó Brazo". */
function comoFue(
  { entrenos, recuperados, completo, terminado }: CicloHecho,
  rutinas: readonly Rutina[],
): string {
  const faltaron = entrenos
    .filter((entreno) => entreno.comoFue === 'faltado')
    .map(({ rutinaId }) => nombrar(rutinas, rutinaId));
  if (faltaron.length > 0) return `faltó ${faltaron.join(', ')}`;
  if (!terminado) return 'en curso';
  if (recuperados > 0) return plural(recuperados, 'recuperado');
  return completo ? 'completo' : 'empezado a la mitad';
}

function FilaDeCiclo({ ciclo, rutinas }: { ciclo: CicloHecho; rutinas: readonly Rutina[] }) {
  const { vuelta, entrenos, cumplidos } = ciclo;
  return (
    <View
      accessible
      accessibilityLabel={`Ciclo ${vuelta}: ${cumplidos} de ${entrenos.length} entrenos, ${comoFue(ciclo, rutinas)}`}
      className="flex-row items-center gap-3 border-t border-separador py-2"
    >
      <Texto variante="secundario" peso="negrita" className="w-8">
        C{vuelta}
      </Texto>
      <View className="flex-1 flex-row gap-1">
        {entrenos.map((entreno, i) => {
          const { fondo, borde } = PINTURA[DE_ENTRENO[entreno.comoFue]];
          return (
            <View
              key={i}
              className="h-3 flex-1 rounded-chip border"
              style={{ backgroundColor: fondo, borderColor: borde }}
            />
          );
        })}
      </View>
      <Texto variante="secundario" peso="negrita" className="text-tinta">
        {cumplidos}/{entrenos.length}
      </Texto>
      <Texto variante="secundario" className="w-28 text-right">
        {comoFue(ciclo, rutinas)}
      </Texto>
    </View>
  );
}

type Props = { readonly alVolver: () => void; readonly alArmarCiclo: () => void };

/** El ciclo actual, los últimos y el mapa de días (HU-GYM-23, criterio 5). Mockup: Gimnasio › GdConstancia. */
export function PantallaConstancia({ alVolver, alArmarCiclo }: Props) {
  const progreso = useProgreso();
  const rutinas = useRutinas();
  if (!progreso || !rutinas) return null;
  const { ciclos, dias, hoy } = progreso;
  const actual = ciclos.at(-1);
  const ultimos = ciclos.filter(({ terminado }) => terminado).slice(-CICLOS_VISIBLES);
  const entrenos = ultimos.reduce((suma, ciclo) => suma + ciclo.entrenos.length, 0);
  const cumplidos = ultimos.reduce((suma, ciclo) => suma + ciclo.cumplidos, 0);
  const recuperados = ultimos.reduce((suma, ciclo) => suma + ciclo.recuperados, 0);
  const diaDeHoy = actual?.dias.find(({ fecha }) => fecha === hoy);
  const visibles = ciclos.slice(-CICLOS_VISIBLES);
  const cuantosDias = visibles
    .flatMap((ciclo) => ciclo.dias)
    .filter(({ fecha }) => fecha <= hoy).length;

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-3 p-4">
        <Encabezado titulo="Constancia" alVolver={alVolver} />
        {actual ? (
          <>
            {entrenos > 0 ? (
              <CifrasDeSesion
                cifras={[
                  {
                    titulo: `Entrenos · ${cumplidos} de ${entrenos}`,
                    texto: `${Math.round((cumplidos / entrenos) * 100)} %`,
                  },
                  {
                    titulo: 'Ciclos completos',
                    texto: `${ultimos.filter(({ completo }) => completo).length} de ${ultimos.length}`,
                  },
                  { titulo: 'Recuperados', texto: String(recuperados) },
                ]}
              />
            ) : null}
            <Tarjeta className="gap-2">
              <View className="flex-row justify-between gap-3">
                <Texto variante="etiqueta">
                  CICLO ACTUAL
                  {diaDeHoy ? ` · DÍA ${diaDeHoy.orden} DE ${diaDeHoy.total}` : ''}
                </Texto>
                <Texto variante="secundario" peso="negrita">
                  {actual.cumplidos} de {plural(actual.entrenos.length, 'entreno')}
                </Texto>
              </View>
              <Texto variante="secundario">
                {actual.entrenos
                  .map(
                    ({ rutinaId, comoFue: como }) =>
                      `${nombrar(rutinas, rutinaId)}: ${PINTURA[DE_ENTRENO[como]].nombre}`,
                  )
                  .join(' · ')}
              </Texto>
            </Tarjeta>
            {ultimos.length > 0 ? (
              <Tarjeta>
                <Texto variante="etiqueta" className="pb-2">
                  {ultimos.length === 1 ? 'ÚLTIMO CICLO' : `ÚLTIMOS ${ultimos.length} CICLOS`}
                </Texto>
                {[...ultimos].reverse().map((ciclo) => (
                  <FilaDeCiclo key={ciclo.vuelta} ciclo={ciclo} rutinas={rutinas} />
                ))}
              </Tarjeta>
            ) : null}
            <Tarjeta className="gap-2">
              <View className="flex-row justify-between gap-3">
                <Texto variante="etiqueta">
                  {cuantosDias === 1 ? 'PRIMER DÍA' : `ÚLTIMOS ${cuantosDias} DÍAS`}
                </Texto>
                <Texto variante="etiqueta">cada fila = 1 ciclo</Texto>
              </View>
              {visibles.map((ciclo) => (
                <View
                  key={ciclo.vuelta}
                  accessible
                  accessibilityLabel={ciclo.dias
                    .map(
                      (dia) =>
                        `${formatearFechaCorta(dia.fecha)}, ${PINTURA[colorDelDia(dia, dias, hoy)].nombre}`,
                    )
                    .join('; ')}
                  className="flex-row gap-1"
                >
                  {ciclo.dias.map((dia) => (
                    <Cuadro key={dia.fecha} cual={colorDelDia(dia, dias, hoy)} />
                  ))}
                </View>
              ))}
              <View
                className="flex-row flex-wrap gap-x-4 gap-y-1 pt-1"
                importantForAccessibility="no-hide-descendants"
              >
                {LEYENDA.map(({ nombre, fondo, borde }) => (
                  <View key={nombre} className="flex-row items-center gap-2">
                    <View
                      className="h-3 w-3 rounded-chip border"
                      style={{ backgroundColor: fondo, borderColor: borde }}
                    />
                    <Texto variante="etiqueta">{nombre}</Texto>
                  </View>
                ))}
              </View>
            </Tarjeta>
            <Texto variante="secundario">
              Una falta resta una sola vez. Correr el ciclo o recuperarla en un descanso la cuenta
              como hecha.
            </Texto>
          </>
        ) : (
          <Vacio
            area="gimnasio"
            titulo="Aún no hay ciclo"
            descripcion="Pon tus rutinas y descansos en orden para ver tu constancia."
            accion={{ texto: 'Armar mi ciclo', alTocar: alArmarCiclo }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
