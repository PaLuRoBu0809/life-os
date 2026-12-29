import Settings from 'lucide-react-native/icons/settings';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Aviso, BotonIcono, Encabezado, Enlace, Texto, Vacio } from '@/shared/ui';

import { useCiclo, useConfiguracion, useRutinas } from '../application/consultas';
import { useEntrenoEnCurso } from '../application/consultas-sesion';
import { empezarLoDeHoy } from '../application/sesion';
import { HojaCambiar } from './hoja-cambiar';
import { PantallaAsistente } from './pantalla-asistente';
import { TarjetaCiclo } from './tarjeta-ciclo';
import { TarjetaFalta } from './tarjeta-falta';
import { TarjetasDeRutina } from './tarjetas-de-rutina';

type Props = {
  readonly alAbrirRutina: (id: string | null) => void;
  readonly alEditarCiclo: () => void;
  readonly alAbrirAjustes: () => void;
  /** Abre el entreno de un bloque. */
  readonly alEntrenar: (bloqueId: string) => void;
};

/** La pestaña Gimnasio (HU-GYM-01, 03 y 07). Mockup: Gimnasio › GdRutinas. */
export function PantallaGimnasio(props: Props) {
  const { alAbrirRutina, alEditarCiclo, alAbrirAjustes, alEntrenar } = props;
  const configuracion = useConfiguracion();
  const rutinas = useRutinas();
  const ciclo = useCiclo();
  const enCurso = useEntrenoEnCurso();
  const [cambiando, setCambiando] = useState(false);
  if (!configuracion || !rutinas || !ciclo) return null;
  if (!configuracion.asistenteCerrado) return <PantallaAsistente alAbrirRutina={alAbrirRutina} />;

  const empezar = async () => {
    const bloqueId = await empezarLoDeHoy();
    if (bloqueId) alEntrenar(bloqueId);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-4 p-4">
        <Encabezado titulo="Gimnasio">
          <BotonIcono icono={Settings} etiqueta="Ajustes del gimnasio" alTocar={alAbrirAjustes} />
        </Encabezado>
        <TarjetaFalta />
        {ciclo.pasos.length > 0 ? (
          <TarjetaCiclo
            ciclo={ciclo}
            rutinas={rutinas}
            alEditar={alEditarCiclo}
            alCambiarHoy={() => setCambiando(true)}
            entrenar={
              enCurso
                ? { texto: 'Seguir entrenando', alTocar: () => alEntrenar(enCurso.id) }
                : { texto: 'Empezar', alTocar: () => void empezar() }
            }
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
      </ScrollView>
      {cambiando && ciclo.hoy ? (
        <HojaCambiar
          ciclo={ciclo}
          hoy={ciclo.hoy}
          rutinas={rutinas}
          alCerrar={() => setCambiando(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}
