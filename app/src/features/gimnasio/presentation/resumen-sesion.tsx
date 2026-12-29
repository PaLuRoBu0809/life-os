import Trophy from 'lucide-react-native/icons/trophy';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { sumarDias } from '@/shared/fechas/momento';
import { escribirNumero } from '@/shared/numeros/numero';
import { Boton, COLOR, COLOR_AREA, formatearDuracion, Tarjeta, Texto } from '@/shared/ui';
import { formatearNumero } from '@/shared/ui/grafica-datos';

import { useCiclo, useRutinas } from '../application/consultas';
import type { Sesion } from '../application/consultas-sesion';
import { reabrirSesion } from '../application/sesion';
import { mejorSerie, resultadoDelEjercicio } from '../domain/calculos';
import { buscarRecord, resumirSesion, type EjercicioEnSesion } from '../domain/sesion';
import { cifraDeCambio, CifrasDeSesion } from './cifras-de-sesion';
import { claseDeResultado, conSigno, escribirMarca, verPaso } from './textos';

const MS_MINUTO = 60_000;

function Fila({ uno }: { readonly uno: EjercicioEnSesion }) {
  const { ejercicio, series, objetivo, proximo } = uno;
  const saltado = series.length === 0;
  const proxima = saltado ? objetivo : (proximo ?? mejorSerie(series));
  const resultado = resultadoDelEjercicio(series, objetivo);
  const partes = [
    resultado === null ? '' : conSigno(resultado, '= objetivo'),
    buscarRecord(uno) ? 'récord' : '',
  ].filter(Boolean);
  return (
    <View className="flex-row items-center gap-3 border-t border-separador py-2">
      <View className="flex-1">
        <Texto peso="negrita">{ejercicio.nombre}</Texto>
        {proxima ? <Texto variante="secundario">Próxima: {escribirMarca(proxima)}</Texto> : null}
      </View>
      <Texto
        variante="secundario"
        peso="negrita"
        className={saltado || resultado === null ? '' : claseDeResultado(resultado)}
      >
        {saltado ? 'saltado' : partes.join(' · ') || 'hecho'}
      </Texto>
    </View>
  );
}

type Props = {
  readonly sesion: Sesion;
  /** Día del entreno. */
  readonly fecha: string;
  readonly alVolver: () => void;
};

/** Cómo fue (HU-GYM-16). Mockup: Gimnasio › GdResumen. */
export function ResumenDeLaSesion({ sesion, fecha, alVolver }: Props) {
  const ciclo = useCiclo();
  const rutinas = useRutinas();
  const { ejercicios, inicio, fin } = sesion;
  const { hechos, total, volumen, cambio, objetivos, records } = resumirSesion(ejercicios, false);
  const minutos = fin
    ? Math.max(1, Math.round((Date.parse(fin) - Date.parse(inicio)) / MS_MINUTO))
    : null;
  const manana =
    ciclo?.hoy?.fecha === fecha
      ? ciclo.proximos.find((dia) => dia.fecha === sumarDias(fecha, 1))
      : undefined;

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-3 p-4">
        <View>
          <Texto variante="etiqueta" className="uppercase">
            Sesión terminada{minutos === null ? '' : ` · ${formatearDuracion(minutos)}`}
          </Texto>
          <Texto variante="titulo" accessibilityRole="header">
            {sesion.rutina ?? 'Entreno'}: {hechos} de {total}
          </Texto>
        </View>
        <CifrasDeSesion
          cifras={[
            { titulo: 'Volumen', texto: `${formatearNumero(volumen)} kg` },
            cifraDeCambio(cambio),
            {
              titulo: 'Objetivos',
              texto: objetivos.de > 0 ? `${objetivos.cumplidos} de ${objetivos.de}` : '—',
            },
          ]}
        />
        {records.map(({ ejercicioId, nombre, unoRm, antes }) => (
          <Tarjeta key={ejercicioId} className="flex-row items-center gap-3 bg-gimnasio-suave">
            <View
              className="h-9 w-9 items-center justify-center rounded-chip"
              style={{ backgroundColor: COLOR_AREA.gimnasio.color }}
            >
              <Trophy size={18} color={COLOR.superficie} strokeWidth={2.2} />
            </View>
            <View className="flex-1">
              <Texto peso="negrita" className="text-gimnasio-texto">
                Récord · {nombre}
              </Texto>
              <Texto variante="secundario" className="text-gimnasio-texto">
                1RM {escribirNumero(unoRm)} kg · antes {escribirNumero(antes)}
              </Texto>
            </View>
          </Tarjeta>
        ))}
        <Tarjeta>
          <Texto variante="etiqueta" className="pb-2">
            POR EJERCICIO
          </Texto>
          {ejercicios.map((uno) => (
            <Fila key={uno.ejercicio.id} uno={uno} />
          ))}
        </Tarjeta>
        {manana && rutinas ? (
          <Texto variante="secundario">
            El ciclo avanza: mañana toca{' '}
            <Texto variante="secundario" peso="negrita">
              {verPaso(rutinas, manana.rutinaId).nombre}
            </Texto>
            .
          </Texto>
        ) : null}
      </ScrollView>
      <View className="flex-row gap-3 p-4">
        <View className="flex-1">
          <Boton
            tipo="secundario"
            texto="Corregir"
            alTocar={() => void reabrirSesion(sesion.bloqueId)}
          />
        </View>
        <View className="flex-[2]">
          <Boton texto="Volver a Hoy" alTocar={alVolver} />
        </View>
      </View>
    </SafeAreaView>
  );
}
