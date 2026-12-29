import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { formatearPlazo } from '@/shared/fechas/fecha-corta';
import { escribirNumero, leerNumero } from '@/shared/numeros/numero';
import { Tarjeta, Texto } from '@/shared/ui';

import { LIMITE_META, type NivelConFecha, type Punto, type TipoMeta } from '../domain/metas';
import { NOMBRE_NIVEL, nivelesDeCadaDia } from './textos-de-meta';

type PropsNivel = {
  readonly nivel: NivelConFecha;
  readonly tipo: TipoMeta;
  readonly hoy: string;
  readonly alEditar: (punto: Punto) => void;
};

function CampoNivel({ nivel: { nivel, fecha, valor }, tipo, hoy, alEditar }: PropsNivel) {
  /** Lo que se está escribiendo. Al salir del campo vuelve a mandar el camino. */
  const [texto, setTexto] = useState<string | null>(null);
  const plazo = formatearPlazo(fecha, hoy);
  const escribir = (nuevo: string) => {
    setTexto(nuevo);
    const leido = leerNumero(nuevo);
    if (leido === null || leido > LIMITE_META[tipo]) return;
    alEditar({ fecha, valor: tipo === 'constancia' ? Math.floor(leido) : leido });
  };
  return (
    <View className="flex-row items-center gap-3">
      <Texto variante="secundario" peso="semi" className="flex-1 text-aprendizaje-texto">
        {NOMBRE_NIVEL[nivel]} · {plazo}
      </Texto>
      <View className="flex-1 flex-row items-center rounded-chip border border-borde bg-superficie px-3">
        <TextInput
          accessibilityLabel={`${NOMBRE_NIVEL[nivel]}, al ${plazo}`}
          value={texto ?? escribirNumero(valor)}
          onChangeText={escribir}
          onBlur={() => setTexto(null)}
          keyboardType={tipo === 'constancia' ? 'number-pad' : 'decimal-pad'}
          selectTextOnFocus
          maxLength={6}
          className="min-h-[44px] min-w-0 flex-1 p-0 font-semi text-cuerpo text-tinta"
        />
        <Texto variante="secundario">{tipo === 'constancia' ? 'ciclos' : 'kg'}</Texto>
      </View>
    </View>
  );
}

type Props = {
  readonly tipo: TipoMeta;
  readonly hoy: string;
  readonly niveles: readonly NivelConFecha[];
  readonly entrenosPorCiclo: number;
  readonly alEditar: (punto: Punto) => void;
};

/** De la meta grande a lo de hoy (HU-GYM-22). Mockup: Gimnasio › GdNuevaMeta. */
export function CaminoDeMeta({ tipo, hoy, niveles, entrenosPorCiclo, alEditar }: Props) {
  return (
    <Tarjeta className="gap-3 bg-aprendizaje-suave">
      <Texto variante="etiqueta" className="text-aprendizaje-texto">
        CAMINO ESTIMADO{niveles.length > 0 ? ' · EDITABLE' : ''}
      </Texto>
      {niveles.map((nivel) => (
        <CampoNivel key={nivel.fecha} nivel={nivel} tipo={tipo} hoy={hoy} alEditar={alEditar} />
      ))}
      {nivelesDeCadaDia(tipo, entrenosPorCiclo).map(({ nivel, texto }) => (
        <View key={nivel} className="flex-row gap-3">
          <Texto variante="secundario" peso="semi" className="flex-1 text-aprendizaje-texto">
            {nivel}
          </Texto>
          <Texto variante="secundario" className="flex-1 text-tinta">
            {texto}
          </Texto>
        </View>
      ))}
      {niveles.length > 0 ? (
        <Texto variante="secundario">
          Si editas un nivel, los siguientes se recalculan desde tu valor.
        </Texto>
      ) : null}
    </Tarjeta>
  );
}
