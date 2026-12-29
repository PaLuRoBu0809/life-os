import CircleUser from 'lucide-react-native/icons/circle-user';
import { useRef, useState, type ReactNode } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { create } from 'zustand';

import { useAreasActivas } from '@/features/ajustes';
import { NOMBRE_AREA } from '@/shared/areas/areas';
import type { BloqueEnLinea, Tramo } from '@/shared/bloques/bloque';
import { tituloDe, type BloqueDelDia } from '@/shared/bloques/proveedor';
import { formatearFechaLarga } from '@/shared/fechas/fecha-corta';
import { formatearMinuto } from '@/shared/fechas/hora';
import { fechaLocal, minutoDelDia } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';
import {
  Aviso,
  BotonFlotante,
  BotonIcono,
  COLOR_AREA,
  Encabezado,
  LineaDeTiempo,
  minutosADp,
  Tarjeta,
  TarjetaDeshacer,
  Texto,
} from '@/shared/ui';

import { devolverBloque, moverBloque, pasarAOtroDia, quitarBloque } from '../application/acciones';
import { useBloquesDelDia, useDia } from '../application/consultas';
import { estaAbierto, tiempoUtil, ventanaDelDia } from '../domain/dia';
import { buscarCruces, huecosLibres } from '../domain/huecos';
import { contar } from '../domain/resumen';
import { AvisoCruce } from './aviso-cruce';
import { esValido } from './campos-tramo';
import { Descansa } from './descansa';
import { HojaHueco } from './hoja-hueco';
import { HojaOtroDia } from './hoja-otro-dia';
import { HojaRegistro } from './hoja-registro';
import { PanelMover } from './panel-mover';
import { ResumenDeLaNoche } from './resumen-noche';
import { useDeshacer } from './usar-deshacer';

/** Cuánto se ve por encima de la hora actual al abrir. */
const AIRE_SOBRE_AHORA = 120;

const enLinea = (bloque: BloqueDelDia, focoId: string | null, detalle?: string): BloqueEnLinea => ({
  id: bloque.id,
  inicio: bloque.inicio,
  fin: bloque.fin,
  area: bloque.area,
  estado: bloque.estado,
  titulo: tituloDe(bloque),
  detalle: detalle ?? bloque.resumen ?? (bloque.titulo ? NOMBRE_AREA[bloque.area] : undefined),
  foco: bloque.id === focoId,
  movible: bloque.estado === 'planeado',
});

/** Qué cierre del día ya se vio. Vive mientras la app siga abierta; un cierre nuevo se vuelve a mostrar. */
const useNoche = create<{ readonly vista: string | null }>(() => ({ vista: null }));
const darPorVista = (cierre: string | null) => useNoche.setState({ vista: cierre });

function ResumenDelDia({ bloques }: { readonly bloques: readonly BloqueDelDia[] }) {
  const { planeados, hechos, parciales } = contar(bloques);
  return (
    <Tarjeta className="flex-row items-center justify-between">
      {planeados > 0 ? (
        <Texto variante="secundario">
          <Texto variante="secundario" peso="negrita" className="text-tinta">
            {hechos + parciales} de {planeados}
          </Texto>{' '}
          {planeados === 1 ? 'bloque hecho' : 'bloques hechos'}
        </Texto>
      ) : (
        <Texto variante="secundario">Sin bloques planeados</Texto>
      )}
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
  /** Una sección se encarga de quitar su bloque: `true` si lo hizo (HU-HOY-10, criterio 3). */
  readonly alQuitar?: (bloque: BloqueDelDia) => boolean;
  /** Lo que una sección quiere decir de su bloque mientras no se cierra (HU-GYM-25). */
  readonly detalleDe?: (bloque: BloqueDelDia) => string | undefined;
  /** Tarjetas que ponen otras secciones encima de la línea. */
  readonly children?: ReactNode;
};

type Movimiento = {
  readonly bloque: BloqueDelDia;
  readonly tramo: Tramo;
  readonly puesto: Tramo | null;
};

/** El día en vivo (HU-HOY-07 y 09 a 12). Mockups: Hoy › HdHoy y HdMover. */
export function PantallaHoy({
  alAbrirBloque,
  alAbrirPerfil,
  alQuitar,
  detalleDe,
  children,
}: Props) {
  const momento = useAhora();
  const fecha = fechaLocal(momento);
  const ahora = minutoDelDia(momento);
  const bloques = useBloquesDelDia(fecha);
  const dia = useDia(fecha);
  const areas = useAreasActivas();
  const [hueco, setHueco] = useState<Tramo | null>(null);
  /** Cruces que la persona decidió dejar así, mientras la app siga abierta. */
  const [dejados, setDejados] = useState<readonly string[]>([]);
  const [movimiento, setMovimiento] = useState<Movimiento | null>(null);
  const [hoja, setHoja] = useState<'otro_dia' | 'registro' | null>(null);
  const { ultimo, ofrecer, deshacer } = useDeshacer();
  const [descansa, setDescansa] = useState(false);
  const vista = useNoche((estado) => estado.vista);
  const lista = useRef<ScrollViewInstance>(null);
  const yaBajo = useRef(false);

  if (!bloques || !dia || !areas) return null;

  const registro =
    hoja === 'registro' ? (
      <HojaRegistro
        fecha={fecha}
        ahora={ahora}
        areas={areas}
        alAbrirBloque={alAbrirBloque}
        alCerrar={() => setHoja(null)}
      />
    ) : null;

  const cerrado = dia.estado === 'cerrado';
  // Si está moviendo o creando algo, primero termina.
  if (cerrado && vista !== dia.cerradoEn && !movimiento && !hueco) {
    const salir = () => {
      darPorVista(dia.cerradoEn);
      setDescansa(false);
    };
    if (descansa) return <Descansa bloques={bloques} focoId={dia.focoId} alCerrar={salir} />;
    return (
      <>
        <ResumenDeLaNoche
          fecha={fecha}
          bloques={bloques}
          focoId={dia.focoId}
          alAbrirBloque={alAbrirBloque}
          alRegistrar={() => setHoja('registro')}
          alVerElDia={salir}
          alSeguir={() => setDescansa(true)}
        />
        {registro}
      </>
    );
  }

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

  const tomar = (id: string) => {
    const bloque = bloques.find((candidato) => candidato.id === id);
    if (!bloque || movimiento?.bloque.id === id) return;
    const { inicio, fin } = bloque;
    setMovimiento({ bloque, tramo: { inicio, fin }, puesto: null });
  };

  const terminar = async () => {
    if (!movimiento || !esValido(movimiento.tramo)) return;
    const { bloque, tramo } = movimiento;
    if (tramo.inicio !== bloque.inicio || tramo.fin !== bloque.fin) {
      await moverBloque(bloque.id, tramo);
      const antes = { inicio: bloque.inicio, fin: bloque.fin };
      ofrecer({
        texto:
          tramo.inicio === antes.inicio
            ? `Ahora termina a las ${formatearMinuto(tramo.fin)}`
            : `Bloque movido a las ${formatearMinuto(tramo.inicio)}`,
        alDeshacer: () => moverBloque(bloque.id, antes),
      });
    }
    setMovimiento(null);
  };

  const pasar = async ({ id }: BloqueDelDia, otraFecha: string, tramo: Tramo) => {
    const creado = await pasarAOtroDia(id, otraFecha, tramo);
    setHoja(null);
    setMovimiento(null);
    if (creado) {
      ofrecer({
        texto: `Pasado al ${formatearFechaLarga(otraFecha).toLowerCase()}`,
        alDeshacer: () => devolverBloque(id, creado),
      });
    }
  };

  const quitar = async (bloque: BloqueDelDia) => {
    const { id } = bloque;
    if (alQuitar?.(bloque)) {
      setHoja(null);
      setMovimiento(null);
      return;
    }
    await quitarBloque(id);
    setHoja(null);
    setMovimiento(null);
    ofrecer({ texto: 'Quitado de hoy', alDeshacer: () => devolverBloque(id) });
  };

  const irAAhora = (arriba: number) => {
    if (yaBajo.current) return;
    yaBajo.current = true;
    const y = arriba + minutosADp(ahora - ventana.inicio) - AIRE_SOBRE_AHORA;
    lista.current?.scrollTo({ y: Math.max(0, y), animated: false });
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-fondo">
      <ScrollView ref={lista} contentContainerClassName="gap-4 p-4 pb-24">
        <Encabezado titulo="Hoy" antetitulo={formatearFechaLarga(fecha)}>
          <BotonIcono icono={CircleUser} etiqueta="Perfil" alTocar={alAbrirPerfil} />
        </Encabezado>
        {movimiento ? (
          <Tarjeta>
            <Texto variante="secundario">
              Mantén presionado y arrastra para mover. Tira del borde de abajo para cambiar la
              duración.
            </Texto>
          </Tarjeta>
        ) : (
          <>
            {cerrado ? (
              <Aviso
                titulo="Tu día está cerrado"
                accion={{ texto: 'Ver el resumen', alTocar: () => darPorVista(null) }}
              />
            ) : null}
            {children}
          </>
        )}
        {cruce && !movimiento ? (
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
            bloques={bloques.map((bloque) => enLinea(bloque, dia.focoId, detalleDe?.(bloque)))}
            huecos={huecosLibres(bloques, util)}
            ahora={ahora}
            alTocarBloque={(id) => {
              const tocado = bloques.find((bloque) => bloque.id === id);
              if (tocado) alAbrirBloque(tocado);
            }}
            alTocarHueco={setHueco}
            mover={{
              id: movimiento?.bloque.id ?? null,
              puesto: movimiento?.puesto ?? null,
              alTomar: tomar,
              alCambiar: (tramo) => setMovimiento((actual) => actual && { ...actual, tramo }),
            }}
          />
        </View>
      </ScrollView>
      {movimiento ? (
        <PanelMover
          titulo={tituloDe(movimiento.bloque)}
          tramo={movimiento.tramo}
          alCambiar={(tramo) => setMovimiento({ ...movimiento, tramo, puesto: tramo })}
          alPasar={() => setHoja('otro_dia')}
          alTerminar={() => void terminar()}
        />
      ) : (
        <View
          pointerEvents="box-none"
          className="absolute bottom-3 left-4 right-4 flex-row items-end justify-end gap-3"
        >
          <View className="flex-1">
            {ultimo ? (
              <TarjetaDeshacer texto={ultimo.texto} alDeshacer={() => void deshacer()} />
            ) : null}
          </View>
          <BotonFlotante etiqueta="Registrar algo que hice" alTocar={() => setHoja('registro')} />
        </View>
      )}
      {movimiento && hoja === 'otro_dia' ? (
        <HojaOtroDia
          titulo={tituloDe(movimiento.bloque)}
          fecha={fecha}
          tramo={esValido(movimiento.tramo) ? movimiento.tramo : movimiento.bloque}
          alPasar={(otraFecha, tramo) => void pasar(movimiento.bloque, otraFecha, tramo)}
          alQuitar={() => void quitar(movimiento.bloque)}
          alCerrar={() => setHoja(null)}
        />
      ) : null}
      {registro}
      {hueco ? (
        <HojaHueco fecha={fecha} hueco={hueco} areas={areas} alCerrar={() => setHueco(null)} />
      ) : null}
    </SafeAreaView>
  );
}
