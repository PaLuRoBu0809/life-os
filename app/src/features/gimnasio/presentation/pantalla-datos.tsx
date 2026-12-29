import { useState } from 'react';
import { View } from 'react-native';

import { escribirNumero, leerNumero } from '@/shared/numeros/numero';
import { Aviso, Campo, ChipFiltro, Marco, Tarjeta, Texto, type Accion } from '@/shared/ui';

import { guardarDatos } from '../application/acciones';
import { useMisDatos, type MisDatos } from '../application/consultas';
import {
  calcularGrasa,
  FASES,
  MEDIDAS,
  NOMBRE_FASE,
  revisarMedida,
  type Medida,
} from '../domain/fisico';

const CAMPO: Readonly<Record<Medida, { readonly etiqueta: string; readonly ejemplo: string }>> = {
  estatura: { etiqueta: 'Estatura (cm)', ejemplo: 'Ej. 175' },
  peso: { etiqueta: 'Peso (kg)', ejemplo: 'Ej. 74' },
  cintura: { etiqueta: 'Cintura (cm)', ejemplo: 'Ej. 81' },
  cuello: { etiqueta: 'Cuello (cm)', ejemplo: 'Ej. 38' },
};

type Props = {
  readonly pasos?: { readonly actual: number; readonly total: number };
  readonly antetitulo?: string;
  readonly otra: Accion;
  readonly textoSeguir: string;
  readonly alSeguir: () => void;
};

function Formulario({ datos, textoSeguir, alSeguir, ...marco }: Props & { datos: MisDatos }) {
  const [textos, setTextos] = useState<Readonly<Partial<Record<Medida, string>>>>({});
  const [fase, setFase] = useState(datos.fase);

  const leer = (medida: Medida) => {
    const guardado = datos[medida];
    const texto = textos[medida] ?? (guardado === null ? '' : escribirNumero(guardado));
    const valor = leerNumero(texto);
    const error =
      texto.trim() === ''
        ? null
        : valor === null
          ? 'Escribe solo un número.'
          : revisarMedida(medida, valor);
    return { texto, error, valor: error ? null : valor };
  };
  const campos = Object.fromEntries(MEDIDAS.map((medida) => [medida, leer(medida)])) as Readonly<
    Record<Medida, ReturnType<typeof leer>>
  >;
  const conError = MEDIDAS.some((medida) => campos[medida].error);
  const grasa = calcularGrasa({
    estatura: campos.estatura.valor,
    cintura: campos.cintura.valor,
    cuello: campos.cuello.valor,
  });

  const seguir = async () => {
    // Solo lo que cambió: abrir y guardar sin tocar nada no crea una medida de hoy.
    const cambios = MEDIDAS.flatMap((medida) => {
      const { valor } = campos[medida];
      return valor !== null && valor !== datos[medida] ? [[medida, valor]] : [];
    });
    await guardarDatos({
      ...Object.fromEntries(cambios),
      ...(fase && fase !== datos.fase && { fase }),
    });
    alSeguir();
  };

  return (
    <Marco
      titulo="Tus datos de partida"
      descripcion="Con esto la app estima tu % de grasa. Puedes cambiarlo cuando quieras."
      seguir={{ texto: textoSeguir, alTocar: () => void seguir(), inactivo: conError }}
      {...marco}
    >
      {[['estatura', 'peso'] as const, ['cintura', 'cuello'] as const].map((fila) => (
        <View key={fila[0]} className="flex-row gap-3">
          {fila.map((medida) => (
            <View key={medida} className="flex-1">
              <Campo
                etiqueta={CAMPO[medida].etiqueta}
                placeholder={CAMPO[medida].ejemplo}
                keyboardType="decimal-pad"
                maxLength={6}
                value={campos[medida].texto}
                error={campos[medida].error}
                onChangeText={(texto) => setTextos({ ...textos, [medida]: texto })}
              />
            </View>
          ))}
        </View>
      ))}
      <Texto variante="etiqueta">TU FASE</Texto>
      <View className="flex-row flex-wrap gap-2">
        {FASES.map((opcion) => (
          <ChipFiltro
            key={opcion}
            texto={NOMBRE_FASE[opcion]}
            activo={fase === opcion}
            alTocar={() => setFase(opcion)}
          />
        ))}
      </View>
      {conError ? (
        <Aviso
          tipo="atencion"
          titulo="Corrige lo marcado para seguir"
          descripcion="Los demás datos están bien."
        />
      ) : null}
      {grasa !== null ? (
        <Tarjeta className="gap-1">
          <Texto peso="negrita">Grasa estimada: {escribirNumero(grasa)} %</Texto>
          <Texto variante="secundario">
            Es aproximada (método de la Marina de EE. UU. para hombres). Importa más cómo cambia en
            2 o 3 meses.
          </Texto>
        </Tarjeta>
      ) : null}
    </Marco>
  );
}

/** HU-GYM-02. Mockups: Gimnasio › GdConfig y GdConfigError. */
export function PantallaDatos(props: Props) {
  const datos = useMisDatos();
  return datos ? <Formulario datos={datos} {...props} /> : null;
}
