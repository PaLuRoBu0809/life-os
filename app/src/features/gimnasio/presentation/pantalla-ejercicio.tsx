import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fechaLocal } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';
import { escribirNumero } from '@/shared/numeros/numero';
import { Boton, Encabezado, Enlace, Tarjeta, Texto } from '@/shared/ui';

import { useSesion } from '../application/consultas-sesion';
import { guardarSerie, quitarSoloPorHoy } from '../application/sesion';
import { mejorSerie, mejorUnoRm, type Marca } from '../domain/calculos';
import { elQueSigue, precargar, type EjercicioEnSesion } from '../domain/sesion';
import { CamposDeMarca, useCamposDeMarca } from './campos-marca';
import { Descansando } from './descansando';
import { HojaObjetivo } from './hoja-objetivo';
import { HojaSerie } from './hoja-serie';
import { TablaDeSeries } from './tabla-de-series';
import { conSigno, escribirMarca, haceCuanto } from './textos';

function Antes({
  titulo,
  texto,
  resaltado = false,
}: {
  titulo: string;
  texto: string;
  resaltado?: boolean;
}) {
  return (
    <Tarjeta className={`flex-1 gap-1 ${resaltado ? 'bg-gimnasio-suave' : ''}`}>
      <Texto variante="etiqueta" className={resaltado ? 'text-gimnasio-texto' : ''}>
        {titulo}
      </Texto>
      <Texto peso="negrita" className={resaltado ? 'text-gimnasio-texto' : ''}>
        {texto}
      </Texto>
    </Tarjeta>
  );
}

function NuevaSerie({ bloqueId, actual }: { bloqueId: string; actual: EjercicioEnSesion }) {
  const { ejercicio, series } = actual;
  const { marca, campos } = useCamposDeMarca(precargar(actual));
  const [guardando, setGuardando] = useState(false);
  const guardar = async (completa: Marca) => {
    setGuardando(true);
    // Al guardarse, la lista crece y este formulario empieza de nuevo.
    await guardarSerie(bloqueId, ejercicio.id, completa).catch(() => setGuardando(false));
  };
  return (
    <View className="gap-3 rounded-tarjeta border-2 border-gimnasio-color bg-superficie p-3">
      <Texto variante="secundario" peso="negrita" className="text-gimnasio-texto">
        Serie {series.length + 1} · salto de {escribirNumero(ejercicio.incremento)} kg
      </Texto>
      <CamposDeMarca campos={campos} incremento={ejercicio.incremento} />
      <Boton
        texto="Guardar serie"
        inactivo={!marca}
        ocupado={guardando}
        alTocar={() => marca && void guardar(marca)}
      />
      {marca ? null : (
        <Texto variante="secundario" className="text-center">
          Completa peso, reps y RIR para guardar. Peso 0 es tu peso corporal.
        </Texto>
      )}
    </View>
  );
}

type Props = {
  /** El bloque del entreno. */
  readonly bloqueId: string;
  readonly ejercicioId: string;
  readonly alVolver: () => void;
  readonly alSeguir: (ejercicioId: string) => void;
};

/** Registrar un ejercicio (HU-GYM-11 a 15). Mockups: Gimnasio › GdRegistro y GdPrimera. */
export function PantallaEjercicio({ bloqueId, ejercicioId, alVolver, alSeguir }: Props) {
  const sesion = useSesion(bloqueId);
  const hoy = fechaLocal(useAhora());
  const [corrigiendo, setCorrigiendo] = useState<number | null>(null);
  const [terminando, setTerminando] = useState(false);
  const indice =
    sesion?.ejercicios.findIndex(({ ejercicio }) => ejercicio.id === ejercicioId) ?? -1;
  const actual = sesion?.ejercicios[indice];
  if (!sesion || !actual) return null;

  const { ejercicio, series, objetivo, anterior } = actual;
  const antes = mejorSerie(anterior?.series ?? []);
  const mejor = mejorUnoRm(series);
  const unoRmAnterior = mejorUnoRm(anterior?.series ?? [])?.unoRm;
  const siguiente = elQueSigue(sesion.ejercicios, ejercicioId);
  // El descanso sigue contando aunque se pase a otro ejercicio.
  const ultima = sesion.ejercicios
    .flatMap(({ ejercicio: suyo, series: suyas }) =>
      suyas.map(({ hechaEn }) => ({ hechaEn, objetivo: suyo.descanso })),
    )
    .sort((a, b) => a.hechaEn.localeCompare(b.hechaEn))
    .at(-1);
  const elegida = corrigiendo === null ? undefined : series[corrigiendo - 1];

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-3 p-4">
        <Encabezado titulo={ejercicio.nombre} alVolver={alVolver}>
          <Texto variante="secundario">
            {indice + 1} de {sesion.ejercicios.length}
          </Texto>
        </Encabezado>
        <View className="flex-row gap-2">
          <Antes
            titulo={anterior ? `Anterior (${haceCuanto(anterior.fecha, hoy)})` : 'Anterior'}
            texto={antes ? escribirMarca(antes) : 'Primera vez'}
          />
          <Antes
            titulo="Tu objetivo de hoy"
            texto={objetivo ? escribirMarca(objetivo) : 'Sin objetivo'}
            resaltado={objetivo !== null}
          />
        </View>
        {series.length > 0 ? (
          <TablaDeSeries
            series={series}
            objetivo={objetivo}
            mejor={mejor?.numero ?? null}
            alTocar={setCorrigiendo}
          />
        ) : anterior ? null : (
          <Tarjeta className="gap-1">
            <Texto peso="negrita">Registra tu primera serie</Texto>
            <Texto variante="secundario">
              Elige un peso cómodo. Al terminar dejas tu objetivo para la próxima vez.
            </Texto>
          </Tarjeta>
        )}
        {mejor ? (
          <View className="flex-row justify-between rounded-tarjeta bg-a_tiempo-suave px-4 py-2">
            <Texto variante="secundario">1RM estimado hoy · serie {mejor.numero}</Texto>
            <Texto variante="secundario" peso="negrita" className="text-a_tiempo-texto">
              {escribirNumero(mejor.unoRm)} kg
              {unoRmAnterior === undefined
                ? ''
                : ` (${conSigno(Math.round((mejor.unoRm - unoRmAnterior) * 10) / 10, 'igual')} vs la última)`}
            </Texto>
          </View>
        ) : null}
        {ultima ? <Descansando desde={ultima.hechaEn} objetivo={ultima.objetivo} /> : null}
        <NuevaSerie key={series.length} bloqueId={bloqueId} actual={actual} />
        {series.length === 0 ? (
          <Enlace
            texto="Quitarlo solo por hoy"
            alTocar={() => void quitarSoloPorHoy(bloqueId, ejercicioId).then(alVolver)}
          />
        ) : null}
      </ScrollView>
      <View className="p-4">
        <Boton
          tipo="secundario"
          texto="Terminar ejercicio"
          inactivo={series.length === 0}
          alTocar={() => setTerminando(true)}
        />
      </View>
      {elegida && corrigiendo !== null ? (
        <HojaSerie
          bloqueId={bloqueId}
          ejercicio={ejercicio}
          numero={corrigiendo}
          serie={elegida}
          alCerrar={() => setCorrigiendo(null)}
        />
      ) : null}
      {terminando ? (
        <HojaObjetivo
          bloqueId={bloqueId}
          actual={actual}
          siguiente={siguiente?.ejercicio.nombre ?? null}
          alCerrar={() => setTerminando(false)}
          alSeguir={() => {
            setTerminando(false);
            if (siguiente) alSeguir(siguiente.ejercicio.id);
            else alVolver();
          }}
        />
      ) : null}
    </SafeAreaView>
  );
}
