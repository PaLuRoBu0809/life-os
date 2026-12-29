import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatearFechaCorta } from '@/shared/fechas/fecha-corta';
import { escribirNumero, leerNumero } from '@/shared/numeros/numero';
import {
  Boton,
  Campo,
  Chip,
  COLOR_AREA,
  Encabezado,
  Enlace,
  Grafica,
  Tarjeta,
  Texto,
} from '@/shared/ui';

import { guardarDatos } from '../application/acciones';
import { useProgreso } from '../application/consultas-progreso';
import {
  cambioDePeso,
  composicionEn,
  curvaDePeso,
  pesoEn,
  tendenciaDelCuerpo,
} from '../domain/cuerpo';
import { revisarMedida } from '../domain/fisico';
import { ritmoNecesario } from '../domain/metas';
import { cambioEnKilos, conSigno } from './textos';

const CAMPOS = [
  { medida: 'peso', etiqueta: 'Peso (kg)', ejemplo: 'Ej. 74' },
  { medida: 'cintura', etiqueta: 'Cintura (cm)', ejemplo: 'Ej. 81' },
  { medida: 'cuello', etiqueta: 'Cuello (cm)', ejemplo: 'Ej. 38' },
] as const;
type CualMedida = (typeof CAMPOS)[number]['medida'];

function RegistrarHoy({ yaHoy }: { readonly yaHoy: string | null }) {
  const [textos, setTextos] = useState<Readonly<Partial<Record<CualMedida, string>>>>({});
  const [ocupado, setOcupado] = useState(false);
  const leidas = CAMPOS.map(({ medida, ...campo }) => {
    const texto = textos[medida] ?? '';
    const valor = leerNumero(texto);
    const error =
      texto.trim() === ''
        ? null
        : valor === null
          ? 'Escribe solo un número.'
          : revisarMedida(medida, valor);
    return { medida, ...campo, texto, valor, error };
  });
  const escritas = leidas.filter(({ valor }) => valor !== null);
  const listo = escritas.length > 0 && leidas.every(({ error }) => error === null);
  const guardar = async () => {
    setOcupado(true);
    await guardarDatos(
      Object.fromEntries(escritas.map(({ medida, valor }) => [medida, valor])),
    ).finally(() => setOcupado(false));
    setTextos({});
  };
  return (
    <Tarjeta className="gap-3">
      <Texto variante="etiqueta">REGISTRAR HOY</Texto>
      <View className="flex-row gap-3">
        {leidas.map(({ medida, etiqueta, ejemplo, texto, error }) => (
          <View key={medida} className="flex-1">
            <Campo
              etiqueta={etiqueta}
              placeholder={ejemplo}
              keyboardType="decimal-pad"
              maxLength={6}
              value={texto}
              error={error}
              onChangeText={(nuevo) => setTextos({ ...textos, [medida]: nuevo })}
            />
          </View>
        ))}
      </View>
      <Texto variante="secundario">
        Mide siempre igual: en ayunas y al despertar. La cintura, a la altura del ombligo; el
        cuello, bajo la nuez.
      </Texto>
      {yaHoy ? (
        <Texto variante="secundario">Hoy registraste {yaHoy}. Guardar otra vez lo cambia.</Texto>
      ) : null}
      <Boton
        texto="Guardar medidas"
        inactivo={!listo}
        ocupado={ocupado}
        alTocar={() => void guardar()}
      />
    </Tarjeta>
  );
}

type Props = { readonly alVolver: () => void; readonly alPonerEstatura: () => void };

/** Qué parte del peso cambia (HU-GYM-24). Mockup: Gimnasio › GdFisico. */
export function PantallaFisico({ alVolver, alPonerEstatura }: Props) {
  const progreso = useProgreso();
  if (!progreso) return null;
  const { hoy, medidas, estatura, metas } = progreso;
  const peso = pesoEn(medidas, hoy);
  const cambio = cambioDePeso(medidas, hoy);
  const curva = curvaDePeso(medidas, hoy);
  const cuerpo = composicionEn(medidas, estatura, hoy);
  const tendencia = tendenciaDelCuerpo(medidas, estatura, hoy);
  const meta = metas.find(({ tipo, estado }) => tipo === 'fisico' && estado === 'activa');
  const porMes =
    meta && peso !== null && meta.fecha > hoy
      ? ritmoNecesario(peso, meta.valor, hoy, meta.fecha)
      : null;
  const ultimaVez = medidas.findLast((medida) => medida.peso !== null)?.fecha;
  const deHoy = medidas.find(({ fecha }) => fecha === hoy);
  const yaHoy = deHoy
    ? CAMPOS.flatMap(({ medida, etiqueta }) =>
        deHoy[medida] === null
          ? []
          : [`${etiqueta.split(' ')[0]?.toLowerCase()} ${escribirNumero(deHoy[medida])}`],
      ).join(', ')
    : null;

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-3 p-4">
        <Encabezado titulo="Físico" alVolver={alVolver}>
          {meta ? <Chip tono="a_tiempo" texto={`Meta: ${escribirNumero(meta.valor)} kg`} /> : null}
        </Encabezado>
        {peso === null ? null : (
          <Tarjeta className="gap-2">
            <Texto variante="etiqueta">PESO · PROMEDIO SEMANAL</Texto>
            <Texto variante="titulo">{escribirNumero(peso)} kg</Texto>
            <Texto variante="secundario">
              {[
                cambio === null ? null : `${cambioEnKilos(cambio)} en 3 meses`,
                porMes === null ? null : `te toca ${cambioEnKilos(porMes)} al mes`,
                ultimaVez && ultimaVez !== hoy
                  ? `última vez el ${formatearFechaCorta(ultimaVez)}`
                  : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </Texto>
            {curva.length > 1 ? (
              <Grafica
                titulo="Peso por semana"
                unidad="kg"
                puntos={curva}
                color={COLOR_AREA.lectura.color}
                alto={140}
              />
            ) : null}
          </Tarjeta>
        )}
        {cuerpo ? (
          <Tarjeta className="gap-2">
            <Texto variante="etiqueta">COMPOSICIÓN ESTIMADA · MÉTODO MARINA EE. UU.</Texto>
            <View
              className="h-5 flex-row overflow-hidden rounded-chip"
              importantForAccessibility="no-hide-descendants"
            >
              <View
                style={{
                  flex: cuerpo.masaMagra,
                  backgroundColor: COLOR_AREA.proyectos.color,
                }}
              />
              <View
                style={{ flex: cuerpo.masaGrasa, backgroundColor: COLOR_AREA.gimnasio.color }}
              />
            </View>
            <View className="flex-row justify-between gap-3">
              <Texto peso="negrita">Masa magra {escribirNumero(cuerpo.masaMagra)} kg</Texto>
              <Texto peso="negrita">
                Grasa {escribirNumero(cuerpo.grasa)} % · {escribirNumero(cuerpo.masaGrasa)} kg
              </Texto>
            </View>
            {tendencia ? (
              <Texto variante="secundario" peso="negrita">
                En 3 meses: magra {cambioEnKilos(tendencia.magra)} · grasa{' '}
                {cambioEnKilos(tendencia.grasa)} ({conSigno(tendencia.porcentaje, 'igual')}
                {tendencia.porcentaje === 0 ? '' : ' puntos'})
              </Texto>
            ) : (
              <Texto variante="secundario">Con 2 meses de medidas verás la tendencia.</Texto>
            )}
            <Texto variante="secundario">
              Es aproximada: sale de cintura, cuello y estatura, con una fórmula hecha para hombres.
              Importa cómo cambia en 2 o 3 meses, no el número de hoy.
            </Texto>
          </Tarjeta>
        ) : (
          <Tarjeta className="gap-1">
            <Texto peso="negrita">Masa magra y grasa</Texto>
            <Texto variante="secundario">
              Se estiman con peso, cintura, cuello y estatura.
              {estatura === null ? ' Te falta la estatura.' : ''}
            </Texto>
            {estatura === null ? (
              <Enlace texto="Poner mi estatura" alTocar={alPonerEstatura} />
            ) : null}
          </Tarjeta>
        )}
        <RegistrarHoy yaHoy={yaHoy} />
      </ScrollView>
    </SafeAreaView>
  );
}
