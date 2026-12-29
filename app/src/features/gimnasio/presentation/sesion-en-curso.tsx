import Check from 'lucide-react-native/icons/check';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSegundosDesde } from '@/shared/fechas/usar-segundos';
import { escribirNumero } from '@/shared/numeros/numero';
import { Boton, COLOR, COLOR_AREA, Dialogo, Encabezado, Tarjeta, Texto } from '@/shared/ui';
import { formatearNumero } from '@/shared/ui/grafica-datos';

import { useEjercicios, useEjerciciosDeRutina } from '../application/consultas';
import type { Sesion } from '../application/consultas-sesion';
import { agregarSoloPorHoy, descartarSesion, terminarSesion } from '../application/sesion';
import { mejorUnoRm, resultadoDelEjercicio } from '../domain/calculos';
import {
  compararConRutina,
  elQueSigue,
  estaHecho,
  resumirSesion,
  type EjercicioEnSesion,
} from '../domain/sesion';
import { AgregarEjercicio } from './agregar-ejercicio';
import { cifraDeCambio, CifrasDeSesion } from './cifras-de-sesion';
import { HojaTerminar } from './hoja-terminar';
import { claseDeResultado, conSigno, escribirMarca, escribirSerie } from './textos';

const HORA = 3600;
const dos = (numero: number) => String(numero).padStart(2, '0');
/** "32:14" o "1:05:09". */
const enReloj = (segundos: number): string => {
  const horas = Math.floor(segundos / HORA);
  const resto = `${dos(Math.floor((segundos % HORA) / 60))}:${dos(segundos % 60)}`;
  return horas > 0 ? `${horas}:${resto}` : resto;
};

function Reloj({ desde }: { readonly desde: string }) {
  return (
    <View className="rounded-pastilla bg-gimnasio-suave px-3 py-1">
      <Texto variante="secundario" peso="negrita" className="text-gimnasio-texto">
        En curso · {enReloj(useSegundosDesde(desde))}
      </Texto>
    </View>
  );
}

function Resultado({ uno, sigue }: { readonly uno: EjercicioEnSesion; readonly sigue: boolean }) {
  const { series, objetivo, marca } = uno;
  if (sigue) {
    return (
      <Texto variante="secundario" peso="negrita" className="text-gimnasio-texto">
        sigue
      </Texto>
    );
  }
  if (!estaHecho(uno)) return null;
  const unoRm = mejorUnoRm(series)?.unoRm;
  if (unoRm !== undefined && marca !== null && unoRm > marca) {
    return (
      <Texto variante="secundario" peso="negrita" className="text-a_tiempo-texto">
        1RM {escribirNumero(unoRm)} · +{escribirNumero(Math.round((unoRm - marca) * 10) / 10)}
      </Texto>
    );
  }
  const resultado = resultadoDelEjercicio(series, objetivo);
  return resultado === null ? null : (
    <Texto variante="secundario" peso="negrita" className={claseDeResultado(resultado)}>
      {conSigno(resultado, '= objetivo')}
    </Texto>
  );
}

function Fila(props: { uno: EjercicioEnSesion; sigue: boolean; alAbrir: () => void }) {
  const { uno, sigue, alAbrir } = props;
  const { ejercicio, series, objetivo } = uno;
  const hecho = estaHecho(uno);
  const detalle =
    series.length > 0
      ? series.map(escribirSerie).join(' · ')
      : objetivo
        ? `Objetivo ${escribirMarca(objetivo)}`
        : 'Sin objetivo';
  const estado = hecho ? 'hecho' : sigue ? 'el que sigue' : 'pendiente';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${ejercicio.nombre}, ${estado}. ${detalle}`}
      onPress={alAbrir}
      className={`min-h-[56px] flex-row items-center gap-3 rounded-tarjeta px-2 py-2 active:opacity-70 ${sigue ? 'bg-gimnasio-suave' : ''}`}
    >
      <View
        className={`h-7 w-7 items-center justify-center border-2 ${hecho ? 'rounded-pastilla' : 'rounded-chip'}`}
        style={{
          borderColor: hecho || sigue ? COLOR_AREA.gimnasio.color : COLOR.inactivo,
          backgroundColor: hecho ? COLOR_AREA.gimnasio.color : undefined,
        }}
      >
        {hecho ? <Check size={14} color={COLOR.superficie} strokeWidth={3} /> : null}
      </View>
      <View className="flex-1">
        <Texto peso="negrita">{ejercicio.nombre}</Texto>
        <Texto variante="secundario">{detalle}</Texto>
      </View>
      <Resultado uno={uno} sigue={sigue} />
    </Pressable>
  );
}

type Props = {
  readonly sesion: Sesion;
  readonly alVolver: () => void;
  readonly alAbrirEjercicio: (id: string) => void;
};

/** La sesión mientras se entrena (HU-GYM-10). Mockup: Gimnasio › GdSesion. */
export function SesionEnCurso({ sesion, alVolver, alAbrirEjercicio }: Props) {
  const catalogo = useEjercicios();
  const plantilla = useEjerciciosDeRutina(sesion.rutinaId ?? '');
  const [hoja, setHoja] = useState<'agregar' | 'terminar' | 'salir' | null>(null);
  if (!catalogo || !plantilla) return null;

  const { ejercicios, bloqueId } = sesion;
  const rutina = sesion.rutina ?? 'Entreno';
  const { hechos, total, volumen, cambio } = resumirSesion(ejercicios, true);
  const sigue = elQueSigue(ejercicios);
  const ids = ejercicios.map(({ ejercicio }) => ejercicio.id);
  const nombres = (cuales: readonly string[]) =>
    catalogo.filter(({ id }) => cuales.includes(id)).map(({ nombre }) => nombre);
  const cambios = compararConRutina(
    ids,
    plantilla.map(({ ejercicio }) => ejercicio.id),
  );
  const [agregados, quitados] = [nombres(cambios.agregados), nombres(cambios.quitados)];
  const sinHacer = ejercicios
    .filter(({ series }) => series.length === 0)
    .map(({ ejercicio }) => ejercicio.nombre);

  const terminar = (enLaRutina: boolean) => {
    setHoja(null);
    void terminarSesion(bloqueId, { enLaRutina });
  };
  const pedirTerminar = () => {
    if (sinHacer.length === ejercicios.length) setHoja('salir');
    else if (agregados.length + quitados.length + sinHacer.length > 0) setHoja('terminar');
    else terminar(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-3 p-4">
        <Encabezado titulo={rutina} alVolver={alVolver}>
          <Reloj desde={sesion.inicio} />
        </Encabezado>
        <CifrasDeSesion
          cifras={[
            { titulo: 'Ejercicios', texto: `${hechos} de ${total}` },
            { titulo: 'Volumen', texto: `${formatearNumero(volumen)} kg` },
            cifraDeCambio(cambio),
          ]}
        />
        <Tarjeta className="gap-1 p-2">
          {ejercicios.map((uno) => (
            <Fila
              key={uno.ejercicio.id}
              uno={uno}
              sigue={uno === sigue}
              alAbrir={() => alAbrirEjercicio(uno.ejercicio.id)}
            />
          ))}
          <Boton
            tipo="contorno"
            texto="+ Agregar solo por hoy"
            alTocar={() => setHoja('agregar')}
          />
        </Tarjeta>
        <Texto variante="secundario">R = RIR, repeticiones que quedaron en reserva.</Texto>
      </ScrollView>
      <View className="flex-row gap-3 p-4">
        {sigue ? (
          <View className="flex-[2]">
            <Boton
              texto={`Seguir: ${sigue.ejercicio.nombre}`}
              alTocar={() => alAbrirEjercicio(sigue.ejercicio.id)}
            />
          </View>
        ) : null}
        <View className="flex-1">
          <Boton
            tipo={sigue ? 'secundario' : 'principal'}
            texto="Terminar"
            alTocar={pedirTerminar}
          />
        </View>
      </View>
      {hoja === 'agregar' ? (
        <AgregarEjercicio
          ejercicios={catalogo}
          puestos={ids}
          alAgregar={(id, series) =>
            void agregarSoloPorHoy(bloqueId, id, series).then(() => setHoja(null))
          }
          alCerrar={() => setHoja(null)}
        />
      ) : null}
      {hoja === 'terminar' ? (
        <HojaTerminar
          rutina={rutina}
          agregados={agregados}
          quitados={quitados}
          sinHacer={sinHacer}
          alTerminar={terminar}
          alCerrar={() => setHoja(null)}
        />
      ) : null}
      <Dialogo
        visible={hoja === 'salir'}
        titulo="Aún no registras ninguna serie"
        descripcion="Si sales, el entreno vuelve a quedar planeado."
        textoAccion="Salir"
        alConfirmar={() => void descartarSesion(bloqueId).then(alVolver)}
        alCancelar={() => setHoja(null)}
      />
    </SafeAreaView>
  );
}
