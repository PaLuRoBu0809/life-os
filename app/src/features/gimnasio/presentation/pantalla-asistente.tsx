import { useState } from 'react';
import { View } from 'react-native';

import { fechaLocal } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';
import { Aviso, Boton, Marco, Texto } from '@/shared/ui';

import { cerrarAsistente, guardarCiclo } from '../application/acciones';
import { useCiclo, useRutinas, type CicloDeHoy, type Rutina } from '../application/consultas';
import { NOMBRE_PASO, PASOS_DEL_ASISTENTE, type PasoDelAsistente } from '../domain/asistente';
import { EditorDeCiclo, enEdicion } from './editor-de-ciclo';
import { ElegirPaso } from './elegir-paso';
import { PantallaDatos } from './pantalla-datos';
import { TarjetasDeRutina } from './tarjetas-de-rutina';

type PropsPaso = {
  readonly alSaltar: () => void;
  readonly alSeguir: () => void;
};

const marcoDe = (paso: PasoDelAsistente) => {
  const actual = PASOS_DEL_ASISTENTE.indexOf(paso) + 1;
  return {
    pasos: { actual, total: PASOS_DEL_ASISTENTE.length },
    antetitulo: 'Configurar gimnasio',
  };
};
const SALTAR = 'Saltar';

function PasoCiclo({
  ciclo,
  rutinas,
  alSaltar,
  alSeguir,
}: PropsPaso & { readonly ciclo: CicloDeHoy; readonly rutinas: readonly Rutina[] }) {
  const [pasos, setPasos] = useState(() => ciclo.pasos.map(enEdicion));
  const seguir = async () => {
    await guardarCiclo({ pasos: pasos.map(({ paso }) => paso), empiezaEn: null });
    alSeguir();
  };
  return (
    <Marco
      {...marcoDe('ciclo')}
      titulo="Tu ciclo"
      descripcion="Pon tus rutinas y descansos en orden. Se repite solo y la misma rutina puede ir varias veces."
      otra={{ texto: SALTAR, alTocar: alSaltar }}
      seguir={{
        texto: 'Siguiente: hoy',
        alTocar: () => void seguir(),
        inactivo: pasos.length === 0,
      }}
    >
      <EditorDeCiclo
        rutinas={rutinas}
        pasos={pasos}
        alCambiar={(nuevos) => setPasos([...nuevos])}
      />
    </Marco>
  );
}

function PasoInicio({
  ciclo,
  rutinas,
  alSaltar,
  alSeguir,
}: PropsPaso & { readonly ciclo: CicloDeHoy; readonly rutinas: readonly Rutina[] }) {
  const hoy = fechaLocal(useAhora());
  const [elegido, setElegido] = useState(ciclo.hoy?.orden ?? null);
  const seguir = async () => {
    if (elegido === null) return;
    await guardarCiclo({ pasos: [...ciclo.pasos], empiezaEn: elegido });
    alSeguir();
  };
  return (
    <Marco
      {...marcoDe('inicio')}
      titulo="¿Qué te toca hoy?"
      descripcion={
        ciclo.pasos.length > 0
          ? 'Elige en qué paso de tu ciclo estás. Desde ahí la app proyecta los próximos días.'
          : 'Primero arma tu ciclo. Puedes saltar este paso y hacerlo después en Gimnasio.'
      }
      otra={{ texto: SALTAR, alTocar: alSaltar }}
      seguir={{
        texto: 'Siguiente: metas',
        alTocar: () => void seguir(),
        inactivo: elegido === null,
      }}
    >
      <ElegirPaso
        rutinas={rutinas}
        pasos={ciclo.pasos}
        elegido={elegido}
        hoy={hoy}
        alElegir={setElegido}
      />
    </Marco>
  );
}

type Props = {
  /** `null`: rutina nueva. */
  readonly alAbrirRutina: (id: string | null) => void;
};

/** Los 5 pasos de la primera vez (HU-GYM-01). Mockups: Gimnasio › GdConfig, GdConfig4 y GdConfig5. */
export function PantallaAsistente({ alAbrirRutina }: Props) {
  const [paso, setPaso] = useState<PasoDelAsistente>('datos');
  const rutinas = useRutinas();
  const ciclo = useCiclo();
  if (!rutinas || !ciclo) return null;

  const numero = PASOS_DEL_ASISTENTE.indexOf(paso);
  const avanzar = () => setPaso(PASOS_DEL_ASISTENTE[numero + 1] ?? paso);
  const comunes = { alSaltar: avanzar, alSeguir: avanzar };

  switch (paso) {
    case 'datos':
      return (
        <PantallaDatos
          {...marcoDe(paso)}
          otra={{ texto: SALTAR, alTocar: avanzar }}
          textoSeguir={`Siguiente: ${NOMBRE_PASO.rutinas}`}
          alSeguir={avanzar}
        />
      );
    case 'rutinas':
      return (
        <Marco
          {...marcoDe(paso)}
          titulo="Tus rutinas"
          descripcion="Crea las que haces. Puedes agregar sus ejercicios ahora o después."
          otra={{ texto: SALTAR, alTocar: avanzar }}
          seguir={{
            texto: `Siguiente: ${NOMBRE_PASO.ciclo}`,
            alTocar: avanzar,
            inactivo: rutinas.length === 0,
          }}
        >
          <TarjetasDeRutina rutinas={rutinas} alAbrir={alAbrirRutina} />
          <Boton tipo="contorno" texto="+ Nueva rutina" alTocar={() => alAbrirRutina(null)} />
        </Marco>
      );
    case 'ciclo':
      return <PasoCiclo ciclo={ciclo} rutinas={rutinas} {...comunes} />;
    case 'inicio':
      return <PasoInicio ciclo={ciclo} rutinas={rutinas} {...comunes} />;
    case 'metas':
      return (
        <Marco
          {...marcoDe(paso)}
          titulo="Tus primeras metas"
          descripcion="Las metas de fuerza se afinan con tu historial: necesitan 3 sesiones de cada ejercicio."
          otra={{ texto: 'Atrás', alTocar: () => setPaso('inicio') }}
          seguir={{ texto: 'Terminar configuración', alTocar: () => void cerrarAsistente() }}
        >
          <Aviso
            titulo="Todavía no hay metas que sugerir"
            descripcion="Este paso queda pendiente en Gimnasio › Ajustes."
          />
          <View>
            <Texto variante="secundario">Ya puedes ver qué toca hoy y organizar tu día.</Texto>
          </View>
        </Marco>
      );
  }
}
