import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { ENERGIAS, guardarLlegada, pasarAManana, type Dia } from '@/features/hoy';
import type { BloqueDelDia } from '@/shared/bloques/proveedor';
import { formatearMinuto } from '@/shared/fechas/hora';
import { Aviso, Chip, ChipFiltro, Marco, Tarjeta, Texto } from '@/shared/ui';

import { AhoraNo } from './ahora-no';
import { FilaDePlan } from './fila-de-plan';
import { NOMBRE_ENERGIA } from './textos';

type Props = {
  readonly dia: Dia;
  readonly ahora: number;
  readonly bloques: readonly BloqueDelDia[];
  /** Los que ya pasaron sin cerrarse. */
  readonly sinHacer: readonly BloqueDelDia[];
  readonly focoId: string | null;
  readonly alElegirFoco: (id: string) => void;
  readonly alPosponer: () => void;
  readonly alComenzar: () => void;
  readonly children?: ReactNode;
};

/** Un solo paso, después de la hora límite (HU-HOY-01, criterio 2). Mockup: Hoy › HdTarde. */
export function VersionCorta({
  dia,
  ahora,
  bloques,
  sinHacer,
  focoId,
  alElegirFoco,
  alPosponer,
  alComenzar,
  children,
}: Props) {
  const [pasando, setPasando] = useState(false);
  const pasarTodos = async () => {
    if (pasando) return;
    setPasando(true);
    // Uno por uno: el hueco de mañana depende de los que ya pasaron.
    for (const { id } of sinHacer) await pasarAManana(id);
    setPasando(false);
  };
  return (
    <Marco
      antetitulo="Organiza tu día · versión corta"
      titulo="Ya va la tarde"
      descripcion={
        bloques.length > 0
          ? `Son las ${formatearMinuto(ahora)}. Te queda esto; toca el que será tu foco.`
          : `Son las ${formatearMinuto(ahora)}. No te queda nada planeado.`
      }
      seguir={{ texto: 'Comenzar mi día', alTocar: alComenzar }}
    >
      {children}
      {bloques.length > 0 ? (
        <Tarjeta>
          {bloques.map((bloque) => (
            <FilaDePlan
              key={bloque.id}
              bloque={bloque}
              etiqueta={bloque.id === focoId ? 'Es tu foco' : 'Elegir como foco'}
              alTocar={() => alElegirFoco(bloque.id)}
            >
              {bloque.id === focoId ? <Chip texto="Foco" /> : null}
            </FilaDePlan>
          ))}
        </Tarjeta>
      ) : null}
      {sinHacer.length > 0 ? (
        <Aviso
          tipo="atencion"
          titulo={
            sinHacer.length === 1
              ? '1 bloque ya pasó sin cerrarse'
              : `${sinHacer.length} bloques ya pasaron sin cerrarse`
          }
          descripcion="Pásalos a mañana o déjalos."
          accion={{ texto: 'Pasar a mañana', alTocar: () => void pasarTodos() }}
        />
      ) : null}
      <Tarjeta className="gap-3">
        <Texto variante="etiqueta">¿CÓMO LLEGAS?</Texto>
        <View className="flex-row gap-2">
          {ENERGIAS.map((energia) => (
            <ChipFiltro
              key={energia}
              texto={NOMBRE_ENERGIA[energia]}
              activo={dia.energia === energia}
              alTocar={() => void guardarLlegada(dia.fecha, { energia })}
            />
          ))}
        </View>
      </Tarjeta>
      <AhoraNo alTocar={alPosponer} />
    </Marco>
  );
}
