import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { escribirNumero } from '@/shared/numeros/numero';
import { ChipFiltro, Opcion, Tarjeta, Texto } from '@/shared/ui';

import { useEjerciciosDeRutina, type Rutina } from '../application/consultas';
import type { Progreso } from '../application/consultas-progreso';
import { medirFuerza } from '../domain/fuerza';

type Props = {
  readonly rutinas: readonly Rutina[];
  readonly progreso: Progreso;
  readonly elegido: string | null;
  readonly alElegir: (id: string) => void;
};

/** La rutina y uno de sus ejercicios, con su 1RM (HU-GYM-19, criterio 1). */
export function ElegirEjercicioDeMeta({ rutinas, progreso, elegido, alElegir }: Props) {
  const [rutinaId, setRutinaId] = useState(rutinas[0]?.id ?? '');
  const ejercicios = useEjerciciosDeRutina(rutinaId);
  const { marcas, metas, hoy } = progreso;
  const conMeta = new Set(
    metas.flatMap(({ estado, ejercicioId }) => (estado === 'cerrada' ? [] : [ejercicioId])),
  );
  const detalle = (id: string): string => {
    const actual = medirFuerza(marcas.get(id) ?? [], hoy)?.actual;
    const marca = actual === undefined ? 'Sin 1RM todavía' : `1RM ${escribirNumero(actual)} kg`;
    return conMeta.has(id) ? `${marca} · ya tiene meta: guardar la cambia` : marca;
  };
  return (
    <Tarjeta className="gap-3">
      <Texto variante="etiqueta">EJERCICIO</Texto>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
      >
        {rutinas.map(({ id, nombre }) => (
          <ChipFiltro
            key={id}
            texto={nombre}
            activo={id === rutinaId}
            alTocar={() => setRutinaId(id)}
          />
        ))}
      </ScrollView>
      {ejercicios?.length === 0 ? (
        <Texto variante="secundario">Esta rutina aún no tiene ejercicios.</Texto>
      ) : null}
      <View accessibilityRole="radiogroup" className="gap-2">
        {ejercicios?.map(({ ejercicio: { id, nombre } }) => (
          <Opcion
            key={id}
            titulo={nombre}
            detalle={detalle(id)}
            elegida={id === elegido}
            alElegir={() => alElegir(id)}
          />
        ))}
      </View>
    </Tarjeta>
  );
}
