import { useState } from 'react';
import { View } from 'react-native';

import {
  cambiarHorario,
  MENSAJE_DE_HORARIO,
  useHorario,
  type FallaAlGuardarHorario,
  type Horario,
  type Horas,
} from '@/features/ajustes';
import { formatearMinuto } from '@/shared/fechas/hora';
import { CampoHora, Interruptor, Tarjeta, Texto } from '@/shared/ui';

import { responderPaso } from '../application/acciones';
import type { Paso } from '../domain/recorrido';
import { MarcoDePaso } from './marco-de-paso';

type PropsHoras = {
  readonly titulo: string;
  readonly horas: Horas;
  readonly error: string | null;
  readonly ayuda?: string;
  readonly alCambiar: (horas: Horas) => void;
};

function TarjetaDeHoras({ titulo, horas, error, ayuda, alCambiar }: PropsHoras) {
  return (
    <Tarjeta className="gap-3">
      <Texto variante="etiqueta" className="uppercase">
        {titulo}
      </Texto>
      <View className="flex-row gap-3">
        <CampoHora
          etiqueta="Me despierto"
          valor={horas.despertar}
          conError={error !== null}
          alCambiar={(despertar) => alCambiar({ ...horas, despertar })}
        />
        <CampoHora
          etiqueta="Cierro el día"
          valor={horas.cierre}
          conError={error !== null}
          alCambiar={(cierre) => alCambiar({ ...horas, cierre })}
        />
      </View>
      {error ? (
        <Texto variante="secundario" accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
      {ayuda ? <Texto variante="secundario">{ayuda}</Texto> : null}
    </Tarjeta>
  );
}

/** HU-AJU-03. Mockup: Primer uso › JdHorario. */
export function PantallaHorario({ alSeguir }: { readonly alSeguir: (paso: Paso | null) => void }) {
  const guardado = useHorario();
  /** `null`: aún no toca nada y se ve lo guardado. */
  const [escrito, setEscrito] = useState<Horario | null>(null);
  const [falla, setFalla] = useState<FallaAlGuardarHorario | null>(null);
  const horario = escrito ?? guardado;
  if (!horario) return null;

  const cambiar = (cambios: Partial<Horario>) => {
    setFalla(null);
    setEscrito({ ...horario, ...cambios });
  };
  const errorDe = (parte: FallaAlGuardarHorario['parte']) =>
    falla?.parte === parte ? MENSAJE_DE_HORARIO[falla.falla] : null;
  const seguir = async () => {
    const fallo = await cambiarHorario(horario);
    if (fallo) return setFalla(fallo);
    alSeguir(await responderPaso('horario', 'hecho'));
  };

  const { entreSemana, finDeSemana } = horario;
  return (
    <MarcoDePaso
      paso="horario"
      titulo="Tu horario"
      descripcion="Hoy empieza a tu hora de despertar y se cierra a tu hora de cierre."
      saltar={{
        texto: 'Saltar',
        alTocar: () => void responderPaso('horario', 'saltado').then(alSeguir),
      }}
      seguir={{ texto: 'Seguir', alTocar: () => void seguir() }}
    >
      <TarjetaDeHoras
        titulo={finDeSemana ? 'Lunes a viernes' : 'Todos los días'}
        horas={entreSemana}
        error={errorDe('entreSemana')}
        ayuda={`${formatearMinuto(21 * 60)} es la hora sugerida de cierre; cámbiala si quieres.`}
        alCambiar={(horas) => cambiar({ entreSemana: horas })}
      />
      <Interruptor
        titulo="Distinto el fin de semana"
        descripcion="Otras horas para sábado y domingo"
        activo={finDeSemana !== null}
        alCambiar={(activo) => cambiar({ finDeSemana: activo ? entreSemana : null })}
      />
      {finDeSemana ? (
        <TarjetaDeHoras
          titulo="Sábado y domingo"
          horas={finDeSemana}
          error={errorDe('finDeSemana')}
          alCambiar={(horas) => cambiar({ finDeSemana: horas })}
        />
      ) : null}
    </MarcoDePaso>
  );
}
