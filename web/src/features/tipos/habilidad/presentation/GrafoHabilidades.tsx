// Vista de grafo (HU-66; ADR 0020). Se carga de forma diferida para no pesar en Hoy (RNF-05).
import { Background, Controls, MarkerType, Position, ReactFlow, type Edge, type Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { nivelesDelGrafo, type Habilidad, type Relacion } from '../domain/habilidad.ts';
import { SIN_RETENCION, type Retencion } from '../domain/retencion.ts';
import { COLOR_DE_RETENCION, describirRetencion } from './estilos.ts';

const SEPARACION = { HORIZONTAL: 220, VERTICAL: 90 } as const;

interface Props {
  readonly habilidades: readonly Habilidad[];
  readonly relaciones: readonly Relacion[];
  readonly retenciones: ReadonlyMap<string, Retencion>;
}

export default function GrafoHabilidades({ habilidades, relaciones, retenciones }: Props) {
  const nodos: Node[] = nivelesDelGrafo(habilidades, relaciones).flatMap((nivel, columna) =>
    nivel.map((habilidad, fila) => {
      const retencion = retenciones.get(habilidad.id) ?? SIN_RETENCION;
      return {
        id: habilidad.id,
        position: { x: columna * SEPARACION.HORIZONTAL, y: fila * SEPARACION.VERTICAL },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        data: { label: `${habilidad.nombre} · ${describirRetencion(retencion)}` },
        ariaLabel: `${habilidad.nombre}, ${describirRetencion(retencion)}`,
        style: { borderColor: COLOR_DE_RETENCION[retencion.color], borderWidth: 3, borderStyle: habilidad.enRoadmap ? 'solid' : 'dashed' },
      };
    }),
  );
  const flechas: Edge[] = relaciones.map((relacion) => ({
    id: relacion.id,
    source: relacion.origenId,
    target: relacion.destinoId,
    markerEnd: { type: MarkerType.ArrowClosed },
  }));

  return (
    <div className="h-[60vh] rounded-2xl border border-borde bg-superficie">
      <ReactFlow nodes={nodos} edges={flechas} fitView nodesConnectable={false} proOptions={{ hideAttribution: true }}>
        <Background />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
