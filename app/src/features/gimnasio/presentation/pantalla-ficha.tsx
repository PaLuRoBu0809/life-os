import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatearPlazo } from '@/shared/fechas/fecha-corta';
import { escribirNumero } from '@/shared/numeros/numero';
import { Aviso, COLOR_AREA, Encabezado, Enlace, Grafica, Tarjeta, Texto } from '@/shared/ui';

import { useEjercicios } from '../application/consultas';
import { useHistorialDeEjercicio, useProgreso } from '../application/consultas-progreso';
import { mejorSerie, mejorUnoRm } from '../domain/calculos';
import { NOMBRE_GRUPO } from '../domain/ejercicio';
import { curvaReciente, medirFuerza, SESIONES_PARA_ESTANCARSE } from '../domain/fuerza';
import { CifrasDeSesion } from './cifras-de-sesion';
import { HojaEjercicio } from './hoja-ejercicio';
import { cambioEnKilos, claseDeResultado, detalleDeEjercicio, escribirSerie } from './textos';

const SESIONES_VISIBLES = 10;

type Props = { readonly id: string; readonly alVolver: () => void };

/** Todo de un ejercicio (HU-GYM-23). Mockup: Gimnasio › GdFicha. */
export function PantallaFicha({ id, alVolver }: Props) {
  const progreso = useProgreso();
  const ejercicios = useEjercicios();
  const historial = useHistorialDeEjercicio(id);
  const [todas, setTodas] = useState(false);
  const [editando, setEditando] = useState(false);
  const ejercicio = ejercicios?.find((otro) => otro.id === id);
  if (!progreso || !historial || !ejercicio) return null;

  const { hoy, marcas, metas } = progreso;
  const sesiones = marcas.get(id) ?? [];
  const fuerza = medirFuerza(sesiones, hoy);
  const curva = curvaReciente(sesiones, hoy);
  const meta = metas.find(({ ejercicioId, estado }) => ejercicioId === id && estado !== 'cerrada');
  const mejor = mejorSerie(historial.flatMap(({ series }) => series));
  const { grupo, secundario, rutinas } = ejercicio;
  const deQue = [
    rutinas.length > 0 ? `En: ${rutinas.join(', ')}` : 'En ninguna rutina',
    `Músculo: ${NOMBRE_GRUPO[grupo].toLowerCase()}${secundario ? ` (${NOMBRE_GRUPO[secundario].toLowerCase()} secundario)` : ''}`,
    ...(meta
      ? [`Meta: ${escribirNumero(meta.valor)} kg al ${formatearPlazo(meta.fecha, hoy)}`]
      : []),
  ].join(' · ');
  const visibles = todas ? historial : historial.slice(0, SESIONES_VISIBLES);

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-3 p-4">
        <Encabezado titulo={ejercicio.nombre} alVolver={alVolver} />
        <Texto variante="secundario">{deQue}</Texto>
        <CifrasDeSesion
          cifras={[
            { titulo: '1RM est.', texto: fuerza ? `${escribirNumero(fuerza.actual)} kg` : '—' },
            { titulo: 'Mejor serie', texto: mejor ? escribirSerie(mejor) : '—' },
            { titulo: 'Sesiones', texto: String(historial.length) },
          ]}
        />
        {fuerza && fuerza.sinSubir >= SESIONES_PARA_ESTANCARSE ? (
          <Aviso
            tipo="atencion"
            titulo={`Estancado ${fuerza.sinSubir} sesiones`}
            descripcion="Prueba otro peso, más descanso o más repeticiones."
          />
        ) : null}
        {curva.length > 1 && fuerza && fuerza.cambio !== null ? (
          <Tarjeta className="gap-2">
            <Texto variante="secundario" peso="negrita" className={claseDeResultado(fuerza.cambio)}>
              {cambioEnKilos(fuerza.cambio)} en 3 meses
            </Texto>
            <Grafica
              titulo="1RM · 3 meses"
              unidad="kg"
              puntos={curva}
              color={COLOR_AREA.gimnasio.color}
              alto={160}
            />
          </Tarjeta>
        ) : null}
        <Tarjeta className="gap-2">
          <Texto variante="etiqueta">HISTORIAL</Texto>
          {visibles.length === 0 ? <Texto variante="secundario">Aún no lo has hecho.</Texto> : null}
          {visibles.map(({ sesionId, fecha, series }) => {
            const unoRm = mejorUnoRm(series)?.unoRm;
            return (
              <View
                key={sesionId}
                accessible
                className="flex-row gap-3 border-t border-separador pt-2"
              >
                <Texto variante="secundario" className="w-16">
                  {fecha === hoy ? 'Hoy' : formatearPlazo(fecha, hoy)}
                </Texto>
                <Texto variante="secundario" peso="semi" className="flex-1 text-tinta">
                  {series.map(escribirSerie).join(' · ')}
                </Texto>
                <Texto variante="secundario" peso="negrita">
                  {unoRm === undefined ? '—' : escribirNumero(unoRm)}
                </Texto>
              </View>
            );
          })}
          {!todas && historial.length > SESIONES_VISIBLES ? (
            <Enlace texto={`Ver las ${historial.length}`} alTocar={() => setTodas(true)} />
          ) : null}
        </Tarjeta>
        <Tarjeta className="flex-row items-center justify-between gap-3">
          <Texto variante="secundario" className="flex-1">
            {detalleDeEjercicio(ejercicio)}
          </Texto>
          <Enlace texto="Editar" alTocar={() => setEditando(true)} />
        </Tarjeta>
      </ScrollView>
      {editando ? (
        <HojaEjercicio ejercicio={ejercicio} alCerrar={() => setEditando(false)} />
      ) : null}
    </SafeAreaView>
  );
}
