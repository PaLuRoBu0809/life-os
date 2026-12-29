/** Un paso del ciclo: el id de una rutina, o `null` si es Descanso. */
export type Paso = string | null;

export const ESTADOS_CICLO_DIA = ['previsto', 'hecho', 'faltado', 'saltado'] as const;
export type EstadoCicloDia = (typeof ESTADOS_CICLO_DIA)[number];

/** Qué toca en una fecha. `orden` va de 1 a `total`; `vuelta` cuenta los ciclos. */
export type DiaDeCiclo = {
  readonly fecha: string;
  readonly vuelta: number;
  readonly orden: number;
  readonly total: number;
  /** Puede no ser la del paso, si se cambió solo por ese día. */
  readonly rutinaId: Paso;
  readonly estado: EstadoCicloDia;
  /** Fecha del entreno faltado que se hace este día. */
  readonly recupera: string | null;
};

type Posicion = Pick<DiaDeCiclo, 'vuelta' | 'orden'>;

/** Después del último paso vuelve al primero (HU-GYM-06, criterio 4). */
export const siguientePosicion = ({ vuelta, orden }: Posicion, total: number): Posicion =>
  orden >= total ? { vuelta: vuelta + 1, orden: 1 } : { vuelta, orden: orden + 1 };

export const diaEn = (pasos: readonly Paso[], fecha: string, posicion: Posicion): DiaDeCiclo => ({
  fecha,
  ...posicion,
  total: pasos.length,
  rutinaId: pasos[posicion.orden - 1] ?? null,
  estado: 'previsto',
  recupera: null,
});

/**
 * Todos los días desde el primero fijado hasta `hasta`. Los que la persona no fijó se calculan desde el
 * anterior: así dos teléfonos sin internet no se pisan escribiendo días por su cuenta.
 */
export function recorrerCiclo(
  pasos: readonly Paso[],
  fijados: readonly DiaDeCiclo[],
  hasta: string,
  sumarDias: (fecha: string, dias: number) => string,
): readonly DiaDeCiclo[] {
  const primero = fijados[0];
  if (pasos.length === 0 || !primero) return [];
  const porFecha = new Map(fijados.map((dia) => [dia.fecha, dia]));
  const dias: DiaDeCiclo[] = [];
  let actual = primero;
  while (actual.fecha <= hasta) {
    dias.push(actual);
    const fecha = sumarDias(actual.fecha, 1);
    actual = porFecha.get(fecha) ?? diaEn(pasos, fecha, siguientePosicion(actual, pasos.length));
  }
  return dias;
}

/** Si es Descanso, cuál de los seguidos: "día 1 de 2" (HU-GYM-07, criterio 4). */
export function descansoSeguido(
  pasos: readonly Paso[],
  orden: number,
): { readonly dia: number; readonly de: number } | null {
  if (pasos[orden - 1] !== null) return null;
  let desde = orden;
  let hasta = orden;
  while (pasos[desde - 2] === null) desde -= 1;
  while (pasos[hasta] === null) hasta += 1;
  return { dia: orden - desde + 1, de: hasta - desde + 1 };
}

/** La próxima vez que esa rutina (o un Descanso) aparece en el ciclo, contando el paso actual. */
export function proximaPosicion(
  pasos: readonly Paso[],
  desde: Posicion,
  paso: Paso,
): Posicion | null {
  let posicion = desde;
  for (let i = 0; i < pasos.length; i += 1) {
    if (pasos[posicion.orden - 1] === paso) return posicion;
    posicion = siguientePosicion(posicion, pasos.length);
  }
  return null;
}

/** El ciclo sin una rutina. `orden` sigue apuntando a lo que toca hoy o, si se quitó, a lo que le sigue. */
export function quitarRutina(
  pasos: readonly Paso[],
  orden: number,
  rutinaId: string,
): {
  readonly pasos: readonly Paso[];
  readonly orden: number;
  readonly quitados: readonly number[];
} {
  const quitados = pasos.flatMap((paso, i) => (paso === rutinaId ? [i + 1] : []));
  const quedan = pasos.filter((paso) => paso !== rutinaId);
  const antes = quitados.filter((quitado) => quitado < orden).length;
  const nuevo = orden - antes;
  return { pasos: quedan, orden: nuevo > quedan.length ? 1 : nuevo, quitados };
}

/** Días seguidos con lo mismo, para "Vie–Sáb Descanso". */
export type Tanda = { readonly desde: string; readonly hasta: string; readonly rutinaId: Paso };

export function agruparDias(dias: readonly DiaDeCiclo[]): readonly Tanda[] {
  const tandas: Tanda[] = [];
  for (const { fecha, rutinaId } of dias) {
    const ultima = tandas.at(-1);
    if (ultima && ultima.rutinaId === rutinaId)
      tandas[tandas.length - 1] = { ...ultima, hasta: fecha };
    else tandas.push({ desde: fecha, hasta: fecha, rutinaId });
  }
  return tandas;
}

const ENLACES = new Set(['y', 'e', 'de', 'del', 'la', 'el', 'con']);

/** Lo que cabe en un círculo: "Tor", "P+E". */
export function abreviar(nombre: string): string {
  const palabras = nombre
    .split(/\s+/)
    .filter((palabra) => palabra && !ENLACES.has(palabra.toLowerCase()));
  const [primera = '', segunda] = palabras;
  return segunda ? `${primera.charAt(0)}+${segunda.charAt(0)}`.toUpperCase() : primera.slice(0, 3);
}
