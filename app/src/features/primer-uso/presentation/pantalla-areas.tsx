import { useState } from 'react';
import { View } from 'react-native';

import { elegirAreas, useAreasActivas } from '@/features/ajustes';
import { AREAS_CON_BLOQUES, NOMBRE_AREA, type AreaConBloques } from '@/shared/areas/areas';
import { COLOR_AREA, ICONO_AREA, Interruptor, Texto } from '@/shared/ui';

import { responderPaso } from '../application/acciones';
import type { Paso } from '../domain/recorrido';
import { MarcoDePaso } from './marco-de-paso';

const QUE_HACE: Readonly<Record<AreaConBloques, string>> = {
  gimnasio: 'Ciclo de rutinas, series y progresión',
  proyectos: 'Tablero, OKR y horas profundas',
  aprendizaje: 'Habilidades, rutas de temas y repasos',
  lectura: 'Páginas al día, notas e ideas',
};

function IconoDeArea({ area }: { readonly area: AreaConBloques }) {
  const Icono = ICONO_AREA[area];
  const { suave, texto } = COLOR_AREA[area];
  return (
    <View
      className="h-9 w-9 items-center justify-center rounded-chip"
      style={{ backgroundColor: suave }}
    >
      <Icono size={18} color={texto} strokeWidth={2.2} />
    </View>
  );
}

/** HU-AJU-02. Mockup: Primer uso › JdAreas. */
export function PantallaAreas({ alSeguir }: { readonly alSeguir: (paso: Paso | null) => void }) {
  const guardadas = useAreasActivas();
  /** `null`: aún no toca nada y se ve lo guardado. */
  const [elegidas, setElegidas] = useState<readonly AreaConBloques[] | null>(null);
  const activas = elegidas ?? guardadas ?? [];

  const cambiar = (area: AreaConBloques, activa: boolean) =>
    setElegidas(activa ? [...activas, area] : activas.filter((otra) => otra !== area));
  const seguir = async () => {
    await elegirAreas(activas);
    alSeguir(await responderPaso('areas', 'hecho'));
  };

  if (!guardadas) return null;
  return (
    <MarcoDePaso
      paso="areas"
      titulo="¿Qué quieres organizar?"
      descripcion="Todas empiezan apagadas. Activa las que usas; las demás las prendes cuando quieras en Ajustes."
      saltar={{
        texto: 'Saltar',
        alTocar: () => void responderPaso('areas', 'saltado').then(alSeguir),
      }}
      seguir={{ texto: 'Seguir', alTocar: () => void seguir() }}
    >
      {AREAS_CON_BLOQUES.map((area) => (
        <Interruptor
          key={area}
          titulo={NOMBRE_AREA[area]}
          descripcion={QUE_HACE[area]}
          activo={activas.includes(area)}
          alCambiar={(activa) => cambiar(area, activa)}
          icono={<IconoDeArea area={area} />}
        />
      ))}
      {activas.length === 0 ? (
        <Texto variante="secundario" accessibilityLiveRegion="polite">
          Ninguna activa: Hoy quedará solo con Google Calendar y notas.
        </Texto>
      ) : null}
    </MarcoDePaso>
  );
}
