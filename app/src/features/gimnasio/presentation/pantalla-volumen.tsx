import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { escribirNumero } from '@/shared/numeros/numero';
import { COLOR_AREA, COLOR_ESTADO, Encabezado, Tarjeta, Texto, Vacio } from '@/shared/ui';

import { useConfiguracion, useRutinas } from '../application/consultas';
import {
  useGruposTrabajados,
  useProgreso,
  useVolumen,
  type Progreso,
} from '../application/consultas-progreso';
import { calcularCambio } from '../domain/calculos';
import { NOMBRE_GRUPO } from '../domain/ejercicio';
import { contarPorGrupo, ejerciciosConMasVolumen, volumenPorRutina } from '../domain/volumen';
import { BarraConValor } from './barra-con-valor';
import { BarrasDeCiclo } from './barras-de-ciclo';
import { cambioDeVolumen, claseDeResultado, conSigno, escribirVolumen, verPaso } from './textos';

function Detalle({ progreso }: { readonly progreso: Progreso }) {
  const ciclos = useVolumen(progreso);
  const rutinas = useRutinas();
  const trabajados = useGruposTrabajados();
  const configuracion = useConfiguracion();
  const [elegido, setElegido] = useState<number | null>(null);
  if (!ciclos || !rutinas || !trabajados || !configuracion) return null;

  const conSeries = ciclos.filter(({ series }) => series.length > 0);
  const inicial = conSeries.findLast(({ ciclo }) => ciclo.terminado) ?? conSeries.at(-1);
  const uno = conSeries.find(({ ciclo }) => ciclo.vuelta === elegido) ?? inicial;
  if (!uno) {
    return (
      <Vacio
        area="gimnasio"
        titulo="Aún no hay volumen"
        descripcion="Aparece cuando registras series en un ciclo."
      />
    );
  }
  const { ciclo, series, volumen, cambio } = uno;
  const { umbral } = configuracion;
  const anterior = ciclos.find((otro) => otro.ciclo.vuelta === ciclo.vuelta - 1);
  const antes = volumenPorRutina(anterior?.series ?? []);
  const porRutina = volumenPorRutina(series);
  // A medio ciclo todos irían cortos: solo se marca cuando termina.
  const grupos = contarPorGrupo(series, umbral, trabajados)
    .map((grupo) => ({ ...grupo, bajo: grupo.bajo && ciclo.terminado }))
    .sort((a, b) => b.series - a.series);
  const maximoDeRutina = Math.max(1, ...porRutina.map((rutina) => rutina.volumen));
  const maximoDeGrupo = Math.max(1, ...grupos.map((grupo) => grupo.series));
  const nombreDeRutina = (id: string | null) =>
    rutinas.some((rutina) => rutina.id === id) ? verPaso(rutinas, id).nombre : 'Otra';

  return (
    <>
      <Tarjeta className="gap-3">
        <View className="flex-row items-center justify-between gap-3">
          <Texto variante="cifra">
            Ciclo {ciclo.vuelta} · {escribirVolumen(volumen)}
          </Texto>
          {ciclo.terminado ? (
            cambio === null ? null : (
              <Texto variante="secundario" peso="negrita" className={claseDeResultado(cambio)}>
                {cambioDeVolumen(cambio)}
              </Texto>
            )
          ) : (
            <Texto variante="secundario">en curso</Texto>
          )}
        </View>
        <BarrasDeCiclo ciclos={conSeries} elegido={ciclo.vuelta} alElegir={setElegido} />
      </Tarjeta>
      <Tarjeta className="gap-2">
        <Texto variante="etiqueta">POR RUTINA</Texto>
        {porRutina.map(({ rutinaId, veces, volumen: suyo }) => {
          const previo = antes.find((otra) => otra.rutinaId === rutinaId)?.volumen ?? 0;
          const suCambio = ciclo.terminado ? calcularCambio(suyo, previo) : null;
          const nombre = nombreDeRutina(rutinaId);
          return (
            <BarraConValor
              key={rutinaId ?? 'otra'}
              nombre={veces > 1 ? `${nombre} ×${veces}` : nombre}
              parte={suyo / maximoDeRutina}
              color={verPaso(rutinas, rutinaId).color}
              texto={escribirVolumen(suyo)}
              nota={
                suCambio === null
                  ? undefined
                  : `${conSigno(suCambio, 'igual')}${suCambio === 0 ? '' : ' %'}`
              }
              etiqueta={`${nombre}: ${escribirVolumen(suyo)}`}
            />
          );
        })}
      </Tarjeta>
      <Tarjeta className="gap-2">
        <View className="flex-row justify-between gap-3">
          <Texto variante="etiqueta">SERIES EFECTIVAS POR MÚSCULO</Texto>
          <Texto variante="etiqueta">RIR ≤ {umbral}</Texto>
        </View>
        {grupos.map(({ grupo, series: cuantas, bajo }) => (
          <BarraConValor
            key={grupo}
            nombre={NOMBRE_GRUPO[grupo]}
            parte={cuantas / maximoDeGrupo}
            color={bajo ? COLOR_ESTADO.en_riesgo.color : COLOR_AREA.proyectos.color}
            texto={escribirNumero(cuantas)}
            aviso={bajo ? 'bajo' : undefined}
            etiqueta={`${NOMBRE_GRUPO[grupo]}: ${escribirNumero(cuantas)} series efectivas${bajo ? ', bajo' : ''}`}
          />
        ))}
        <Texto variante="secundario">
          El grupo secundario suma media serie. «Bajo» es menos de la mitad del promedio de los
          demás.
        </Texto>
      </Tarjeta>
      <Tarjeta className="gap-2">
        <Texto variante="etiqueta">MÁS VOLUMEN DEL CICLO</Texto>
        {ejerciciosConMasVolumen(series).map(({ ejercicioId, nombre, volumen: suyo }, i) => (
          <View key={ejercicioId} className="flex-row justify-between gap-3">
            <Texto className="flex-1">
              <Texto peso="negrita">{i + 1}</Texto> {nombre}
            </Texto>
            <Texto variante="secundario">{escribirVolumen(suyo)}</Texto>
          </View>
        ))}
      </Tarjeta>
    </>
  );
}

/** Cuánto se levantó en cada ciclo y con qué músculos (HU-GYM-27). Mockup: Gimnasio › GdVolumen. */
export function PantallaVolumen({ alVolver }: { readonly alVolver: () => void }) {
  const progreso = useProgreso();
  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-3 p-4">
        <Encabezado titulo="Volumen" alVolver={alVolver} />
        {progreso ? <Detalle progreso={progreso} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}
