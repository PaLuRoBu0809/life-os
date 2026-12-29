import { useState } from 'react';
import { View } from 'react-native';

import { pedirPermisoDeAvisos, useReglasDeAvisos } from '@/features/avisos';
import type { Area } from '@/shared/areas/areas';
import { formatearMinuto } from '@/shared/fechas/hora';
import { Aviso, TarjetaArea, Texto } from '@/shared/ui';

import { responderPaso } from '../application/acciones';
import type { Paso } from '../domain/recorrido';
import { MarcoDePaso } from './marco-de-paso';

type QueSuena = { readonly area: Area; readonly titulo: string; readonly detalle: string };

const queSuena = (anticipacion: number): readonly QueSuena[] => [
  { area: 'proyectos', titulo: 'Antes de cada bloque', detalle: `${anticipacion} minutos antes` },
  { area: 'aprendizaje', titulo: 'Repasos del día', detalle: 'Una vez, en la mañana' },
  { area: 'lectura', titulo: 'Lectura', detalle: 'Si en la tarde no llegas al objetivo' },
];

/** HU-AJU-05. Mockup: Primer uso › JdAvisos. El permiso lo pregunta Android (JdPermiso). */
export function PantallaAvisos({ alSeguir }: { readonly alSeguir: (paso: Paso | null) => void }) {
  const { limite, silencioDesde, silencioHasta, anticipacion } = useReglasDeAvisos();
  const [negado, setNegado] = useState(false);

  const terminar = async (como: 'hecho' | 'saltado') =>
    alSeguir(await responderPaso('avisos', como));
  const permitir = async () => {
    if (await pedirPermisoDeAvisos()) return terminar('hecho');
    setNegado(true);
  };

  return (
    <MarcoDePaso
      paso="avisos"
      titulo="Solo suena lo que te sirve"
      descripcion="Antes de pedir el permiso, esto es lo que va a sonar:"
      saltar={negado ? undefined : { texto: 'Ahora no', alTocar: () => void terminar('saltado') }}
      seguir={
        negado
          ? { texto: 'Listo', alTocar: () => void terminar('hecho') }
          : { texto: 'Permitir avisos', alTocar: () => void permitir() }
      }
    >
      <View className="gap-2">
        {queSuena(anticipacion).map(({ area, titulo, detalle }) => (
          <TarjetaArea key={titulo} area={area} titulo={titulo}>
            <Texto variante="secundario">{detalle}</Texto>
          </TarjetaArea>
        ))}
      </View>
      <Aviso
        titulo={`Máximo ${limite} al día`}
        descripcion={`Nada entre ${formatearMinuto(silencioDesde)} y ${formatearMinuto(silencioHasta)}. Logros y resúmenes van a la bandeja sin sonar.`}
      />
      {negado ? (
        <Aviso
          tipo="atencion"
          titulo="Los avisos no van a sonar"
          descripcion="Quedarán en tu bandeja. Para que suenen, actívalos en los ajustes de Android › Life OS › Notificaciones."
        />
      ) : (
        <Texto variante="secundario">Todo esto se podrá cambiar en Ajustes › Avisos.</Texto>
      )}
    </MarcoDePaso>
  );
}
