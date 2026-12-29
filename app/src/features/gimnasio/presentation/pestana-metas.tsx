import { Fragment, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { formatearPlazo } from '@/shared/fechas/fecha-corta';
import { escribirNumero } from '@/shared/numeros/numero';
import {
  BarraProgreso,
  Boton,
  Chip,
  COLOR_AREA,
  Enlace,
  HojaInferior,
  Tarjeta,
  Texto,
  Vacio,
} from '@/shared/ui';

import type { MetaMedida, Progreso } from '../application/consultas-progreso';
import { tendenciaDelCuerpo } from '../domain/cuerpo';
import { sumarFuerza } from '../domain/fuerza';
import { NOMBRE_TIPO_META, type TipoMeta } from '../domain/metas';
import { ElegirTotal } from './elegir-total';
import { cambioEnKilos, claseDeResultado } from './textos';
import { CLASE_DE_NOTA, escribirValor, notaDeMeta } from './textos-de-meta';

const COLOR_META: Readonly<Record<TipoMeta, string>> = {
  fuerza: COLOR_AREA.gimnasio.color,
  constancia: COLOR_AREA.proyectos.color,
  fisico: COLOR_AREA.lectura.color,
};

type PropsMeta = {
  readonly meta: MetaMedida;
  readonly hoy: string;
  readonly alAbrir: (id: string) => void;
  /** Una línea más, debajo de cómo va. */
  readonly children?: ReactNode;
};

function FilaDeMeta({ meta, hoy, alAbrir, children }: PropsMeta) {
  const { id, tipo, estado, nombre, actual, valor, fecha, medicion } = meta;
  const pausada = estado === 'pausada';
  const nota = notaDeMeta(meta, hoy);
  const titulo = nombre ?? escribirValor(tipo, valor);
  const plazo = formatearPlazo(fecha, hoy);
  const cuanto = actual === null ? '—' : escribirNumero(actual);
  // En fuerza la barra es lo que se levanta contra la meta; en el peso, lo recorrido desde el inicio.
  const parte = tipo === 'fisico' ? (medicion?.avance ?? 0) : (actual ?? 0) / valor;
  const como = pausada ? 'en pausa' : nota.texto;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${titulo}: ${cuanto} de ${escribirValor(tipo, valor)} al ${plazo}. ${como}. Editar`}
      onPress={() => alAbrir(id)}
      className="gap-2 active:opacity-70"
    >
      <View className="flex-row items-end justify-between gap-3">
        <Texto peso="negrita" className="flex-1">
          {titulo}
        </Texto>
        <Texto className="text-tinta-suave">
          <Texto peso="negrita">{cuanto}</Texto> / {escribirNumero(valor)}
          {tipo === 'constancia' ? '' : ' kg'} · {plazo}
        </Texto>
      </View>
      <BarraProgreso
        valor={parte}
        color={COLOR_META[tipo]}
        etiqueta={`${titulo}: ${cuanto} de ${escribirValor(tipo, valor)}`}
      />
      {pausada ? (
        <Chip texto="En pausa" />
      ) : (
        <Texto variante="secundario" peso="semi" className={CLASE_DE_NOTA[nota.tono]}>
          {nota.texto}
        </Texto>
      )}
      {children}
    </Pressable>
  );
}

const Separador = () => <View className="h-px bg-separador" />;

type Props = {
  readonly progreso: Progreso;
  readonly alCrear: () => void;
  readonly alAbrir: (id: string) => void;
};

/** Cada meta con su avance (HU-GYM-19 a 22). Mockup: Gimnasio › GdMetas. */
export function PestanaMetas({ progreso, alCrear, alAbrir }: Props) {
  const { metas, marcas, hoy, medidas, estatura, ciclos } = progreso;
  const [eligiendo, setEligiendo] = useState(false);
  const [verCerradas, setVerCerradas] = useState(false);
  const abiertas = metas.filter(({ estado }) => estado !== 'cerrada');
  const cerradas = metas.filter(({ estado }) => estado === 'cerrada');
  const de = (tipo: TipoMeta) => abiertas.filter((meta) => meta.tipo === tipo);
  const fuerza = de('fuerza');
  const enTotal = fuerza.filter((meta) => meta.enTotal && meta.actual !== null);
  const total = sumarFuerza(
    enTotal.map(({ ejercicioId }) => marcas.get(ejercicioId ?? '') ?? []),
    hoy,
  );
  const cuerpo = tendenciaDelCuerpo(medidas, estatura, hoy);
  const ciclo = ciclos.find(({ dias }) => dias.some(({ fecha }) => fecha === hoy));
  const faltas = ciclo?.entrenos.filter(({ comoFue }) => comoFue === 'faltado').length ?? 0;
  const fila = (meta: MetaMedida, extra?: ReactNode) => (
    <FilaDeMeta meta={meta} hoy={hoy} alAbrir={alAbrir}>
      {extra}
    </FilaDeMeta>
  );

  return (
    <>
      {abiertas.length === 0 ? (
        <Vacio
          area="gimnasio"
          titulo="Ponte una meta"
          descripcion="Un peso que quieras levantar, cuántos ciclos completar o tu peso. Tú pones el número y la fecha."
          accion={{ texto: 'Nueva meta', alTocar: alCrear }}
        />
      ) : null}
      {fuerza.length > 0 ? (
        <Tarjeta className="gap-3">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1">
              <Texto variante="etiqueta">
                FUERZA
                {total
                  ? ` · TOTAL DE ${enTotal.length} ${enTotal.length === 1 ? 'EJERCICIO' : 'EJERCICIOS'}`
                  : ''}
              </Texto>
              {total ? (
                <Texto variante="titulo">
                  {escribirNumero(total.actual)} kg{' '}
                  {total.cambio === null ? null : (
                    <Texto
                      variante="secundario"
                      peso="negrita"
                      className={claseDeResultado(total.cambio)}
                    >
                      {cambioEnKilos(total.cambio)} en 3 meses
                    </Texto>
                  )}
                </Texto>
              ) : null}
            </View>
            <Enlace texto="Elegir ejercicios" alTocar={() => setEligiendo(true)} />
          </View>
          {fuerza.map((meta) => (
            <Fragment key={meta.id}>
              <Separador />
              {fila(meta)}
            </Fragment>
          ))}
        </Tarjeta>
      ) : null}
      {de('constancia').map((meta) => (
        <Tarjeta key={meta.id} className="gap-2">
          <Texto variante="etiqueta">CONSTANCIA</Texto>
          {fila(
            meta,
            ciclo ? (
              <Texto variante="secundario">
                Ciclo actual: {ciclo.cumplidos} de {ciclo.entrenos.length} entrenos
                {faltas === 0 ? ' · sin faltas' : ''}
              </Texto>
            ) : null,
          )}
        </Tarjeta>
      ))}
      {de('fisico').map((meta) => (
        <Tarjeta key={meta.id} className="gap-2">
          <Texto variante="etiqueta">
            FÍSICO · {meta.valor < (meta.valorInicial ?? 0) ? 'BAJAR' : 'SUBIR'}
          </Texto>
          {fila(
            meta,
            cuerpo ? (
              <Texto variante="secundario">
                3 meses: magra {cambioEnKilos(cuerpo.magra)} · grasa {cambioEnKilos(cuerpo.grasa)}
              </Texto>
            ) : null,
          )}
        </Tarjeta>
      ))}
      {abiertas.length > 0 ? (
        <Boton tipo="contorno" texto="+ Nueva meta" alTocar={alCrear} />
      ) : null}
      {cerradas.length > 0 ? (
        <Enlace
          texto={verCerradas ? 'Ocultar cerradas' : `Ver cerradas (${cerradas.length})`}
          alTocar={() => setVerCerradas(!verCerradas)}
        />
      ) : null}
      {verCerradas ? (
        <Tarjeta className="gap-1">
          {cerradas.map(({ id, tipo, nombre, valor, fecha }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              onPress={() => alAbrir(id)}
              className="min-h-[44px] flex-row items-center justify-between gap-3 active:opacity-70"
            >
              <Texto className="flex-1">{nombre ?? NOMBRE_TIPO_META[tipo]}</Texto>
              <Texto variante="secundario">
                {escribirValor(tipo, valor)} · {formatearPlazo(fecha, hoy)}
              </Texto>
            </Pressable>
          ))}
        </Tarjeta>
      ) : null}
      <HojaInferior
        visible={eligiendo}
        titulo="Total de fuerza"
        alCerrar={() => setEligiendo(false)}
      >
        <ElegirTotal metas={fuerza} />
      </HojaInferior>
    </>
  );
}
