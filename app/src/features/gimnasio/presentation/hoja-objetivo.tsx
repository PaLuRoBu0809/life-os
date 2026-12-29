import { View } from 'react-native';

import { Boton, HojaInferior, Texto } from '@/shared/ui';

import { terminarEjercicio } from '../application/sesion';
import { proponerObjetivo, resultadoDelEjercicio, type Marca } from '../domain/calculos';
import type { EjercicioEnSesion } from '../domain/sesion';
import { CamposDeMarca, useCamposDeMarca } from './campos-marca';
import { escribirMarca, escribirSerie } from './textos';

const VERBO = { subir: 'Sube a', mantener: 'Mantén', bajar: 'Baja a' } as const;

function porQue({ series, objetivo }: EjercicioEnSesion): string {
  const resultado = resultadoDelEjercicio(series, objetivo);
  if (resultado === null) return 'aún no tenías objetivo.';
  if (resultado > 0) return 'superaste el objetivo.';
  return resultado === 0 ? 'igualaste el objetivo.' : 'hoy quedaste por debajo del objetivo.';
}

type Props = {
  readonly bloqueId: string;
  readonly actual: EjercicioEnSesion;
  /** Nombre del ejercicio que sigue. */
  readonly siguiente: string | null;
  readonly alSeguir: () => void;
  readonly alCerrar: () => void;
};

/** Qué intentar la próxima vez (HU-GYM-14). Mockup: Gimnasio › GdObjetivo. */
export function HojaObjetivo({ bloqueId, actual, siguiente, alSeguir, alCerrar }: Props) {
  const { ejercicio, series, objetivo, proximo } = actual;
  const propuesta = proponerObjetivo(series, objetivo, ejercicio.incremento);
  const { marca, campos } = useCamposDeMarca(proximo ?? propuesta);
  const terminar = (dejado: Marca | null) =>
    void terminarEjercicio(bloqueId, ejercicio.id, dejado).then(alSeguir);

  return (
    <HojaInferior
      visible
      titulo={`${ejercicio.nombre}: ¿qué intentas la próxima vez?`}
      alCerrar={alCerrar}
    >
      {propuesta ? (
        <View className="rounded-tarjeta bg-fondo p-4">
          <Texto variante="secundario">
            <Texto variante="secundario" peso="negrita">
              Propuesta:
            </Texto>{' '}
            {porQue(actual)} {VERBO[propuesta.tipo]} {escribirMarca(propuesta)}.
          </Texto>
        </View>
      ) : null}
      <CamposDeMarca campos={campos} incremento={ejercicio.incremento} />
      <Texto variante="secundario">
        Hoy: {series.map(escribirSerie).join(' · ')}. Si lo dejas vacío, la próxima vez se precarga
        lo de hoy.
      </Texto>
      <Boton
        texto={siguiente ? `Guardar y seguir: ${siguiente}` : 'Guardar objetivo'}
        inactivo={!marca}
        alTocar={() => terminar(marca)}
      />
      <Boton tipo="secundario" texto="Dejarlo vacío" alTocar={() => terminar(null)} />
    </HojaInferior>
  );
}
