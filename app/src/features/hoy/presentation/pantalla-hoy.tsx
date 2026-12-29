import CircleUser from 'lucide-react-native/icons/circle-user';
import { useRef, useState, type ReactNode } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAreasActivas } from '@/features/ajustes';
import { NOMBRE_AREA } from '@/shared/areas/areas';
import type { BloqueEnLinea, Tramo } from '@/shared/bloques/bloque';
import type { BloqueDelDia } from '@/shared/bloques/proveedor';
import { formatearFechaLarga } from '@/shared/fechas/fecha-corta';
import { fechaLocal, minutoDelDia } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';
import {
  BotonIcono,
  COLOR_AREA,
  Encabezado,
  LineaDeTiempo,
  minutosADp,
  Tarjeta,
  Texto,
} from '@/shared/ui';

import { moverBloque } from '../application/acciones';
import { useBloquesDelDia, useDia } from '../application/consultas';
import { estaAbierto, tiempoUtil, ventanaDelDia } from '../domain/dia';
import { buscarCruces, huecosLibres } from '../domain/huecos';
import { AvisoCruce } from './aviso-cruce';
import { HojaHueco } from './hoja-hueco';

/** Cuánto se ve por encima de la hora actual al abrir. */
const AIRE_SOBRE_AHORA = 120;

const tituloDe = ({ titulo, area }: BloqueDelDia): string => titulo ?? NOMBRE_AREA[area];

const enLinea = (bloque: BloqueDelDia, focoId: string | null): BloqueEnLinea => ({
  id: bloque.id,
  inicio: bloque.inicio,
  fin: bloque.fin,
  area: bloque.area,
  estado: bloque.estado,
  titulo: tituloDe(bloque),
  detalle: bloque.resumen ?? (bloque.titulo ? NOMBRE_AREA[bloque.area] : undefined),
  foco: bloque.id === focoId,
});

function ResumenDelDia({ bloques }: { readonly bloques: readonly BloqueDelDia[] }) {
  const hechos = bloques.filter(({ estado }) => estado === 'hecho' || estado === 'parcial').length;
  return (
    <Tarjeta className="flex-row items-center justify-between">
      <Texto variante="secundario">
        <Texto variante="secundario" peso="negrita" className="text-tinta">
          {hechos} de {bloques.length}
        </Texto>{' '}
        {bloques.length === 1 ? 'bloque hecho' : 'bloques hechos'}
      </Texto>
      <View className="flex-row gap-2" importantForAccessibility="no-hide-descendants">
        {bloques.map(({ id, area, estado }) => (
          <View
            key={id}
            className="h-[9px] w-[9px] rounded-pastilla border-2"
            style={{
              borderColor: COLOR_AREA[area].color,
              backgroundColor: estado === 'hecho' ? COLOR_AREA[area].color : undefined,
            }}
          />
        ))}
      </View>
    </Tarjeta>
  );
}

type Props = {
  readonly alAbrirBloque: (bloque: BloqueDelDia) => void;
  readonly alAbrirPerfil: () => void;
  /** Tarjetas que ponen otras secciones encima de la línea. */
  readonly children?: ReactNode;
};

/** El día en vivo (HU-HOY-07, 09 y 11). Mockup: Hoy › HdHoy. */
export function PantallaHoy({ alAbrirBloque, alAbrirPerfil, children }: Props) {
  const momento = useAhora();
  const fecha = fechaLocal(momento);
  const ahora = minutoDelDia(momento);
  const bloques = useBloquesDelDia(fecha);
  const dia = useDia(fecha);
  const areas = useAreasActivas();
  const [hueco, setHueco] = useState<Tramo | null>(null);
  /** Cruces que la persona decidió dejar así, mientras la app siga abierta. */
  const [dejados, setDejados] = useState<readonly string[]>([]);
  const lista = useRef<ScrollViewInstance>(null);
  const yaBajo = useRef(false);

  if (!bloques || !dia || !areas) return null;

  const util = tiempoUtil(dia.despertar, dia.cierre, ahora);
  const ventana = ventanaDelDia(dia.despertar, bloques, ahora);
  const cruce = buscarCruces(
    bloques.map((bloque) => ({ ...bloque, movible: bloque.estado === 'planeado' })),
    util,
  )
    .filter(({ entre }) => entre.some(({ estado }) => estaAbierto(estado)))
    .map((actual) => ({ ...actual, clave: actual.entre.map(({ id }) => id).join() }))
    .find(({ clave }) => !dejados.includes(clave));
  const propuesta = cruce?.propuesta;

  const irAAhora = (arriba: number) => {
    if (yaBajo.current) return;
    yaBajo.current = true;
    const y = arriba + minutosADp(ahora - ventana.inicio) - AIRE_SOBRE_AHORA;
    lista.current?.scrollTo({ y: Math.max(0, y), animated: false });
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-fondo">
      <ScrollView ref={lista} contentContainerClassName="gap-4 p-4">
        <Encabezado titulo="Hoy" antetitulo={formatearFechaLarga(fecha)}>
          <BotonIcono icono={CircleUser} etiqueta="Perfil" alTocar={alAbrirPerfil} />
        </Encabezado>
        {children}
        {cruce ? (
          <AvisoCruce
            titulos={[tituloDe(cruce.entre[0]), tituloDe(cruce.entre[1])]}
            propuesta={propuesta ? { titulo: tituloDe(propuesta.bloque), a: propuesta.a } : null}
            alMover={() => propuesta && void moverBloque(propuesta.bloque.id, propuesta.a)}
            alDejar={() => setDejados([...dejados, cruce.clave])}
          />
        ) : null}
        {bloques.length > 0 ? (
          <ResumenDelDia bloques={bloques} />
        ) : (
          <Texto variante="secundario">
            Aún no tienes bloques. Toca un rato libre para crear uno.
          </Texto>
        )}
        <View onLayout={({ nativeEvent }) => irAAhora(nativeEvent.layout.y)}>
          <LineaDeTiempo
            ventana={ventana}
            bloques={bloques.map((bloque) => enLinea(bloque, dia.focoId))}
            huecos={huecosLibres(bloques, util)}
            ahora={ahora}
            alTocarBloque={(id) => {
              const tocado = bloques.find((bloque) => bloque.id === id);
              if (tocado) alAbrirBloque(tocado);
            }}
            alTocarHueco={setHueco}
          />
        </View>
      </ScrollView>
      {hueco ? (
        <HojaHueco fecha={fecha} hueco={hueco} areas={areas} alCerrar={() => setHueco(null)} />
      ) : null}
    </SafeAreaView>
  );
}
