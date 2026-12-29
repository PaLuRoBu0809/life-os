import { useState } from 'react';
import { View } from 'react-native';

import { useDia } from '@/features/hoy';
import { formatearFechaLarga } from '@/shared/fechas/fecha-corta';
import { fechaLocal, sumarDias } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';
import { Boton, HojaInferior, Opcion, Texto } from '@/shared/ui';

import { resolverFalta } from '../application/acciones';
import { useCiclo, useRutinas, type Rutina } from '../application/consultas';
import { recorrerCiclo, type DiaDeCiclo, type Paso } from '../domain/ciclo';
import {
  OPCIONES_DE_FALTA,
  planearFalta,
  porDecidir,
  sugerirParaFalta,
  type CualFalta,
  type Falta,
  type MotivoDeSugerida,
  type OpcionDeFalta,
} from '../domain/faltas';
import { diasDe, verPaso } from './textos';

const DIAS_EN_EL_DETALLE = 4;

const MOTIVO: Readonly<Record<MotivoDeSugerida, string>> = {
  varias: 'Sugerida porque pasaron varios entrenos: sigues donde quedaste, sin recuperarlo todo.',
  energia: 'Sugerida porque hoy llegas con energía baja.',
  descanso: 'Sugerida porque después venía un descanso: no se mueve el resto de la semana.',
  entreno: 'Sugerida porque después venía otro entreno: así no pierdes ninguno.',
};

/** "Ayer", "El jueves 17". */
export function cuandoFue(fecha: string, hoy: string): string {
  if (fecha === sumarDias(hoy, -1)) return 'Ayer';
  return `El ${formatearFechaLarga(fecha).split(' de ')[0]?.toLowerCase()}`;
}

export const tituloDeFalta = (
  faltas: readonly Falta[],
  rutinas: readonly Rutina[],
  hoy: string,
): string => {
  const ultima = faltas.at(-1);
  if (!ultima) return '';
  return faltas.length === 1
    ? `${cuandoFue(ultima.fecha, hoy)} no hiciste ${verPaso(rutinas, ultima.rutinaId).nombre}`
    : `Quedaron ${faltas.length} entrenos sin hacer`;
};

/** Lo que falta decidir. `null` mientras lee o si no hay nada. */
export function usePorDecidir(cual: CualFalta) {
  const hoy = fechaLocal(useAhora());
  const ciclo = useCiclo();
  const rutinas = useRutinas();
  if (!ciclo || !rutinas) return null;
  const decidir = porDecidir(cual, ciclo.pasos, ciclo.dias, hoy);
  return decidir && { ...decidir, hoy, rutinas, pasos: ciclo.pasos };
}

const verDias = (dias: readonly DiaDeCiclo[], rutinas: readonly Rutina[]): string =>
  dias
    .slice(0, DIAS_EN_EL_DETALLE)
    .map(({ fecha, rutinaId }) => `${diasDe(fecha, fecha)} ${verPaso(rutinas, rutinaId).nombre}`)
    .join(' · ');

/** Cómo quedan los próximos días con una opción. `null`: no se puede. */
function proyectar(
  opcion: OpcionDeFalta,
  pasos: readonly Paso[],
  faltas: readonly Falta[],
  siguientes: readonly DiaDeCiclo[],
): readonly DiaDeCiclo[] | null {
  const plan = planearFalta(opcion, pasos, faltas, siguientes);
  const hasta = siguientes.at(-1)?.fecha;
  if (!plan || !hasta) return null;
  return plan.fijados.length > 0
    ? recorrerCiclo(pasos, plan.fijados, hasta, sumarDias)
    : siguientes;
}

type Props = {
  readonly cual: CualFalta;
  readonly textoConfirmar: string;
  readonly alCerrar: () => void;
};

/** Cómo seguir con el ciclo (HU-GYM-17, HU-HOY-10.3). Mockup: Gimnasio › GdFaltaste. */
export function HojaFalta({ cual, textoConfirmar, alCerrar }: Props) {
  const decidir = usePorDecidir(cual);
  const dia = useDia(fechaLocal(useAhora()));
  const [elegida, setElegida] = useState<OpcionDeFalta | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [siguiente] = decidir?.siguientes ?? [];
  const [primera] = decidir?.faltas ?? [];
  if (!decidir || !dia || !siguiente || !primera) return null;

  const { faltas, siguientes, rutinas, pasos, hoy } = decidir;
  const sugerida = sugerirParaFalta(faltas, siguiente, dia.energia === 'baja');
  const actual = elegida ?? sugerida.opcion;
  const cuando = cual === 'hoy' ? 'mañana' : 'hoy';
  const varias = faltas.length > 1;
  const nombre = verPaso(rutinas, primera.rutinaId).nombre;
  const TITULO: Readonly<Record<OpcionDeFalta, string>> = {
    correr: varias ? `Retomar ${cuando} desde ${nombre}` : `Hacerla ${cuando} y correr todo un día`,
    recuperar: `Hacerla ${cuando} en lugar de un descanso`,
    saltar: varias ? 'Saltarlas y seguir con el ciclo' : 'Saltarla y seguir con el ciclo',
  };
  const confirmar = async () => {
    setGuardando(true);
    await resolverFalta(cual, actual).finally(() => setGuardando(false));
    alCerrar();
  };

  return (
    <HojaInferior
      visible
      titulo={cual === 'hoy' ? `Hoy no harás ${nombre}` : tituloDeFalta(faltas, rutinas, hoy)}
      alCerrar={alCerrar}
    >
      <Texto variante="secundario">¿Cómo seguimos con el ciclo?</Texto>
      <View accessibilityRole="radiogroup" className="gap-3">
        {OPCIONES_DE_FALTA.map((opcion) => {
          const dias = proyectar(opcion, pasos, faltas, siguientes);
          if (!dias) return null;
          const marca = opcion === sugerida.opcion ? 'Sugerida · ' : '';
          return (
            <Opcion
              key={opcion}
              titulo={TITULO[opcion]}
              detalle={`${marca}${verDias(dias, rutinas)}`}
              elegida={actual === opcion}
              alElegir={() => setElegida(opcion)}
            />
          );
        })}
      </View>
      {actual === sugerida.opcion ? (
        <Texto variante="secundario">{MOTIVO[sugerida.motivo]}</Texto>
      ) : null}
      <Boton texto={textoConfirmar} ocupado={guardando} alTocar={() => void confirmar()} />
    </HojaInferior>
  );
}
