import Settings from 'lucide-react-native/icons/settings';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Aviso,
  BotonIcono,
  Encabezado,
  Enlace,
  Segmentos,
  Texto,
  Vacio,
  type Accion,
} from '@/shared/ui';

import {
  useCiclo,
  useConfiguracion,
  useRutinas,
  type CicloDeHoy,
  type Rutina,
} from '../application/consultas';
import { useProgreso } from '../application/consultas-progreso';
import { useEntrenoEnCurso } from '../application/consultas-sesion';
import { empezarLoDeHoy } from '../application/sesion';
import type { TipoMeta } from '../domain/metas';
import { HojaCambiar } from './hoja-cambiar';
import { PantallaAsistente } from './pantalla-asistente';
import { PestanaMetas } from './pestana-metas';
import { PestanaProgreso, type RutasDeProgreso } from './pestana-progreso';
import { TarjetaCiclo } from './tarjeta-ciclo';
import { TarjetaFalta } from './tarjeta-falta';
import { TarjetasDeRutina } from './tarjetas-de-rutina';

export const PESTANAS_DE_GIMNASIO = ['rutinas', 'metas', 'progreso'] as const;
export type PestanaDeGimnasio = (typeof PESTANAS_DE_GIMNASIO)[number];
const NOMBRE_PESTANA: Readonly<Record<PestanaDeGimnasio, string>> = {
  rutinas: 'Rutinas',
  metas: 'Metas',
  progreso: 'Progreso',
};
const OPCIONES = PESTANAS_DE_GIMNASIO.map((valor) => ({ valor, texto: NOMBRE_PESTANA[valor] }));

type Props = RutasDeProgreso & {
  readonly pestana: PestanaDeGimnasio;
  readonly alCambiarPestana: (pestana: PestanaDeGimnasio) => void;
  readonly alAbrirRutina: (id: string | null) => void;
  readonly alEditarCiclo: () => void;
  readonly alAbrirAjustes: () => void;
  /** `null`: meta nueva. */
  readonly alAbrirMeta: (id: string | null, tipo?: TipoMeta) => void;
  /** Abre el entreno de un bloque. */
  readonly alEntrenar: (bloqueId: string) => void;
};

function PestanaRutinas({
  ciclo,
  rutinas,
  alAbrirRutina,
  alEditarCiclo,
  entrenar,
}: Pick<Props, 'alAbrirRutina' | 'alEditarCiclo'> & {
  readonly ciclo: CicloDeHoy;
  readonly rutinas: readonly Rutina[];
  readonly entrenar: Accion;
}) {
  const [cambiando, setCambiando] = useState(false);
  return (
    <>
      <TarjetaFalta />
      {ciclo.pasos.length > 0 ? (
        <TarjetaCiclo
          ciclo={ciclo}
          rutinas={rutinas}
          alEditar={alEditarCiclo}
          alCambiarHoy={() => setCambiando(true)}
          entrenar={entrenar}
        />
      ) : rutinas.length > 0 ? (
        <Aviso
          titulo="Arma tu ciclo"
          descripcion="Pon tus rutinas en orden y la app te dice qué toca cada día."
          accion={{ texto: 'Armar', alTocar: alEditarCiclo }}
        />
      ) : null}
      {rutinas.length > 0 ? (
        <>
          <View className="flex-row items-center justify-between">
            <Texto variante="etiqueta">MIS RUTINAS · {rutinas.length}</Texto>
            <Enlace texto="+ Nueva rutina" alTocar={() => alAbrirRutina(null)} />
          </View>
          <TarjetasDeRutina rutinas={rutinas} alAbrir={alAbrirRutina} />
        </>
      ) : (
        <Vacio
          area="gimnasio"
          titulo="Crea tu primera rutina"
          descripcion="Ponle nombre y agrega sus ejercicios. Después armas el ciclo."
          accion={{ texto: 'Nueva rutina', alTocar: () => alAbrirRutina(null) }}
        />
      )}
      {cambiando && ciclo.hoy ? (
        <HojaCambiar
          ciclo={ciclo}
          hoy={ciclo.hoy}
          rutinas={rutinas}
          alCerrar={() => setCambiando(false)}
        />
      ) : null}
    </>
  );
}

/** La pestaña Gimnasio. Mockups: Gimnasio › GdRutinas, GdMetas y GdProgreso. */
export function PantallaGimnasio(props: Props) {
  const { pestana, alCambiarPestana, alAbrirRutina, alAbrirMeta, alEntrenar } = props;
  const configuracion = useConfiguracion();
  const rutinas = useRutinas();
  const ciclo = useCiclo();
  const progreso = useProgreso();
  const enCurso = useEntrenoEnCurso();
  if (!configuracion || !rutinas || !ciclo || !progreso) return null;
  if (!configuracion.asistenteCerrado) {
    return (
      <PantallaAsistente
        alAbrirRutina={alAbrirRutina}
        alCrearMeta={(tipo) => alAbrirMeta(null, tipo)}
      />
    );
  }

  const empezar = async () => {
    const bloqueId = await empezarLoDeHoy();
    if (bloqueId) alEntrenar(bloqueId);
  };
  const entrenar = enCurso
    ? { texto: 'Seguir entrenando', alTocar: () => alEntrenar(enCurso.id) }
    : { texto: 'Empezar', alTocar: () => void empezar() };
  const tocaEntrenar =
    enCurso !== null || (ciclo.hoy?.rutinaId != null && ciclo.hoy.estado !== 'hecho');

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-4 p-4">
        <Encabezado titulo="Gimnasio">
          <BotonIcono
            icono={Settings}
            etiqueta="Ajustes del gimnasio"
            alTocar={props.alAbrirAjustes}
          />
        </Encabezado>
        <Segmentos opciones={OPCIONES} activa={pestana} alCambiar={alCambiarPestana} />
        {pestana === 'rutinas' ? (
          <PestanaRutinas
            ciclo={ciclo}
            rutinas={rutinas}
            alAbrirRutina={alAbrirRutina}
            alEditarCiclo={props.alEditarCiclo}
            entrenar={entrenar}
          />
        ) : null}
        {pestana === 'metas' ? (
          <PestanaMetas
            progreso={progreso}
            alCrear={() => alAbrirMeta(null)}
            alAbrir={(id) => alAbrirMeta(id)}
          />
        ) : null}
        {pestana === 'progreso' ? (
          <PestanaProgreso
            progreso={progreso}
            alEntrenar={tocaEntrenar ? entrenar.alTocar : undefined}
            alAbrirFicha={props.alAbrirFicha}
            alAbrirVolumen={props.alAbrirVolumen}
            alAbrirConstancia={props.alAbrirConstancia}
            alAbrirFisico={props.alAbrirFisico}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
