import Check from 'lucide-react-native/icons/check';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { formatearPlazo } from '@/shared/fechas/fecha-corta';
import { escribirNumero } from '@/shared/numeros/numero';
import {
  Boton,
  Chip,
  ChipFiltro,
  COLOR,
  COLOR_AREA,
  COLOR_ESTADO,
  Enlace,
  Grafica,
  Tarjeta,
  Texto,
} from '@/shared/ui';

import { useEjercicios } from '../application/consultas';
import { useVolumen, type Progreso } from '../application/consultas-progreso';
import { CICLOS_VISIBLES } from '../domain/ciclos';
import { composicionEn, pesoEn } from '../domain/cuerpo';
import {
  curvaReciente,
  medirFuerza,
  recordsDelMes,
  SESIONES_PARA_ESTANCARSE,
  SESIONES_PARA_RITMO,
  sumarFuerza,
} from '../domain/fuerza';
import { BarrasDeCiclo } from './barras-de-ciclo';
import { cambioDeVolumen, cambioEnKilos, claseDeResultado, escribirVolumen } from './textos';

type Paso = { readonly texto: string; readonly hecho: boolean; readonly cuanto: string };

/** Qué falta para ver cada cosa. Mockup: Gimnasio › GdVacio. */
function AunNo({ pasos, alEntrenar }: { pasos: readonly Paso[]; alEntrenar?: () => void }) {
  return (
    <>
      <Tarjeta className="gap-3">
        <Texto variante="cifra" className="text-center">
          Tu progreso aparecerá aquí
        </Texto>
        <Texto variante="secundario" className="text-center">
          Entrena 3 sesiones para ver la curva de fuerza y 1 ciclo completo para ver tu volumen y
          constancia.
        </Texto>
        {pasos.map(({ texto, hecho, cuanto }) => (
          <View
            key={texto}
            accessible
            accessibilityLabel={`${texto}: ${cuanto}`}
            className="flex-row items-center gap-3 border-t border-separador pt-3"
          >
            <View
              className="h-6 w-6 items-center justify-center rounded-pastilla border-2"
              style={{
                borderColor: hecho ? COLOR_ESTADO.a_tiempo.color : COLOR.borde,
                backgroundColor: hecho ? COLOR_ESTADO.a_tiempo.color : undefined,
              }}
            >
              {hecho ? <Check size={14} color={COLOR.superficie} strokeWidth={3} /> : null}
            </View>
            <Texto className="flex-1">{texto}</Texto>
            <Texto variante="secundario" peso="negrita">
              {cuanto}
            </Texto>
          </View>
        ))}
      </Tarjeta>
      {alEntrenar ? <Boton texto="Ir a la sesión de hoy" alTocar={alEntrenar} /> : null}
    </>
  );
}

const TOTAL = 'total';

type PropsFuerza = { readonly progreso: Progreso; readonly alAbrirFicha: (id: string) => void };

function TarjetaFuerza({ progreso: { metas, marcas, hoy }, alAbrirFicha }: PropsFuerza) {
  const ejercicios = useEjercicios();
  const [elegido, setElegido] = useState<string | null>(null);
  if (!ejercicios) return null;
  const enTotal = metas.filter(
    ({ tipo, estado, enTotal: suma, ejercicioId }) =>
      tipo === 'fuerza' && estado !== 'cerrada' && suma && marcas.has(ejercicioId ?? ''),
  );
  const total = sumarFuerza(
    enTotal.map(({ ejercicioId }) => marcas.get(ejercicioId ?? '') ?? []),
    hoy,
  );
  const conMarca = ejercicios.filter(({ id }) => marcas.has(id));
  const cual = elegido ?? (total ? TOTAL : conMarca[0]?.id);
  if (!cual) return null;
  const sesiones = marcas.get(cual) ?? [];
  const uno = cual === TOTAL ? null : medirFuerza(sesiones, hoy);
  const medida = uno ? { ...uno, curva: curvaReciente(sesiones, hoy) } : total;
  if (!medida) return null;
  const nombre = conMarca.find(({ id }) => id === cual)?.nombre ?? 'Total de fuerza';
  return (
    <Tarjeta className="gap-3">
      <Texto variante="etiqueta">FUERZA · 1RM ESTIMADO CON RIR</Texto>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
      >
        {total ? (
          <ChipFiltro texto="Total" activo={cual === TOTAL} alTocar={() => setElegido(TOTAL)} />
        ) : null}
        {conMarca.map((ejercicio) => (
          <ChipFiltro
            key={ejercicio.id}
            texto={ejercicio.nombre}
            activo={cual === ejercicio.id}
            alTocar={() => setElegido(ejercicio.id)}
          />
        ))}
      </ScrollView>
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1">
          <Texto variante="titulo">{escribirNumero(medida.actual)} kg</Texto>
          {medida.cambio === null ? (
            <Texto variante="secundario">Con otra sesión verás cómo cambia</Texto>
          ) : (
            <Texto variante="secundario" className={claseDeResultado(medida.cambio)}>
              {cambioEnKilos(medida.cambio)} en 3 meses
            </Texto>
          )}
          {cual === TOTAL ? (
            <Texto variante="secundario">
              {enTotal.map(({ nombre: ejercicio }) => ejercicio).join(' + ')}
            </Texto>
          ) : null}
        </View>
        {uno && uno.sinSubir >= SESIONES_PARA_ESTANCARSE ? (
          <Chip tono="en_riesgo" texto={`Estancado ${uno.sinSubir} sesiones`} />
        ) : null}
      </View>
      {medida.curva.length > 1 ? (
        <Grafica
          titulo={nombre}
          unidad="kg"
          puntos={medida.curva}
          color={COLOR_AREA.gimnasio.color}
          alto={150}
        />
      ) : null}
      {cual === TOTAL ? null : (
        <Enlace texto="Ver ficha del ejercicio" alTocar={() => alAbrirFicha(cual)} />
      )}
    </Tarjeta>
  );
}

function RecordsDelMes({ progreso: { marcas, hoy } }: { readonly progreso: Progreso }) {
  const ejercicios = useEjercicios();
  const records = recordsDelMes(marcas, hoy);
  if (!ejercicios || records.length === 0) return null;
  return (
    <Tarjeta className="gap-2">
      <Texto variante="etiqueta">RÉCORDS DEL MES · {records.length}</Texto>
      {records.map(({ ejercicioId, fecha, valor }) => (
        <View key={ejercicioId} className="flex-row justify-between gap-3">
          <Texto className="flex-1">
            {ejercicios.find(({ id }) => id === ejercicioId)?.nombre ?? 'Ejercicio borrado'}
          </Texto>
          <Texto variante="secundario">
            <Texto variante="secundario" peso="negrita" className="text-a_tiempo-texto">
              {escribirNumero(valor)} kg
            </Texto>{' '}
            · {formatearPlazo(fecha, hoy)}
          </Texto>
        </View>
      ))}
    </Tarjeta>
  );
}

export type RutasDeProgreso = {
  readonly alAbrirFicha: (ejercicioId: string) => void;
  readonly alAbrirVolumen: () => void;
  readonly alAbrirConstancia: () => void;
  readonly alAbrirFisico: () => void;
};

type Props = RutasDeProgreso & {
  readonly progreso: Progreso;
  /** Lo que toca hoy, si toca algo. */
  readonly alEntrenar?: () => void;
};

/** ¿Más fuerte?, ¿lo suficiente?, ¿qué cambia? (HU-GYM-23). Mockups: Gimnasio › GdProgreso y GdVacio. */
export function PestanaProgreso({ progreso, alEntrenar, ...rutas }: Props) {
  const { hoy, marcas, medidas, estatura, ciclos, pasos } = progreso;
  const volumen = useVolumen(progreso);
  if (!volumen) return null;
  const sesiones = Math.max(0, ...[...marcas.values()].map(({ length }) => length));
  const entrenados = ciclos.filter(({ cumplidos }) => cumplidos > 0);
  const terminados = entrenados.filter(({ terminado }) => terminado).slice(-CICLOS_VISIBLES);
  const peso = pesoEn(medidas, hoy);
  const cuerpo = composicionEn(medidas, estatura, hoy);
  const conVolumen = volumen.filter((uno) => uno.volumen > 0);
  const ultimo = conVolumen.findLast(({ ciclo }) => ciclo.terminado) ?? conVolumen.at(-1);
  const entrenos = terminados.reduce((suma, ciclo) => suma + ciclo.entrenos.length, 0);
  const cumplidos = terminados.reduce((suma, ciclo) => suma + ciclo.cumplidos, 0);
  const hoyEnCiclo = progreso.dias.find(({ fecha }) => fecha === hoy);
  const listo = pasos.length > 0;

  const fisico = (
    <Tarjeta className="flex-1 gap-1" alTocar={rutas.alAbrirFisico} etiqueta="Físico y medidas">
      <Texto variante="etiqueta">FÍSICO</Texto>
      <Texto variante="cifra">{peso === null ? 'Medir' : `${escribirNumero(peso)} kg`}</Texto>
      <Texto variante="secundario">
        {cuerpo
          ? `${escribirNumero(cuerpo.grasa)} % grasa · magra ${escribirNumero(cuerpo.masaMagra)}`
          : 'Peso, cintura y cuello'}
      </Texto>
    </Tarjeta>
  );

  if (sesiones < SESIONES_PARA_RITMO && terminados.length === 0) {
    const pasosQueFaltan = [
      { texto: 'Configurar rutinas y ciclo', hecho: listo, cuanto: listo ? 'listo' : 'falta' },
      { texto: 'Primera sesión', hecho: sesiones > 0, cuanto: `${Math.min(1, sesiones)} de 1` },
      {
        texto: 'Curva de fuerza',
        hecho: false,
        cuanto: `${sesiones} de ${SESIONES_PARA_RITMO} sesiones`,
      },
      {
        texto: 'Volumen y constancia',
        hecho: false,
        cuanto: hoyEnCiclo ? `día ${hoyEnCiclo.orden} de ${hoyEnCiclo.total}` : 'sin ciclo',
      },
    ];
    return (
      <>
        <AunNo pasos={pasosQueFaltan} alEntrenar={alEntrenar} />
        <View className="flex-row">{fisico}</View>
      </>
    );
  }
  return (
    <>
      <TarjetaFuerza progreso={progreso} alAbrirFicha={rutas.alAbrirFicha} />
      {ultimo ? (
        <Tarjeta
          className="gap-2"
          alTocar={rutas.alAbrirVolumen}
          etiqueta={`Volumen por ciclo. Ciclo ${ultimo.ciclo.vuelta}: ${escribirVolumen(ultimo.volumen)}. Ver detalle`}
        >
          <Texto variante="etiqueta">VOLUMEN POR CICLO</Texto>
          <BarrasDeCiclo ciclos={conVolumen} elegido={ultimo.ciclo.vuelta} />
          <Texto variante="secundario" peso="negrita">
            Ciclo {ultimo.ciclo.vuelta}: {escribirVolumen(ultimo.volumen)}
            {ultimo.cambio === null ? '' : ` · ${cambioDeVolumen(ultimo.cambio)}`} · ver detalle ›
          </Texto>
        </Tarjeta>
      ) : null}
      <View className="flex-row gap-3">
        <Tarjeta
          className="flex-1 gap-1"
          alTocar={rutas.alAbrirConstancia}
          etiqueta={`Constancia: ${cumplidos} de ${entrenos} entrenos. Ver detalle`}
        >
          <Texto variante="etiqueta">CONSTANCIA</Texto>
          <Texto variante="cifra">
            {cumplidos}/{entrenos}
          </Texto>
          <Texto variante="secundario">
            {terminados.length > 0
              ? `entrenos en ${terminados.length} ${terminados.length === 1 ? 'ciclo' : 'ciclos'} · ${Math.round((cumplidos / entrenos) * 100)} %`
              : 'Al terminar tu primer ciclo'}
          </Texto>
        </Tarjeta>
        {fisico}
      </View>
      <RecordsDelMes progreso={progreso} />
    </>
  );
}
