import { fechaLocal, inicioDeFecha } from '@/shared/fechas/momento';

import { calcularCambio, calcularVolumen } from '../domain/calculos';
import { CICLOS_VISIBLES, type CicloHecho } from '../domain/ciclos';
import type { Grupo } from '../domain/ejercicio';
import type { SerieDeCiclo } from '../domain/volumen';
import type { FilaDeSerieDeCiclo } from './filas-progreso';

export type VolumenDeCiclo = {
  readonly ciclo: CicloHecho;
  readonly series: readonly SerieDeCiclo[];
  readonly volumen: number;
  /** En % frente al ciclo anterior. `null`: es el actual, o no hay con qué comparar. */
  readonly cambio: number | null;
};

/** Los que se muestran y uno más, para comparar el primero. */
const ciclosQueMira = (ciclos: readonly CicloHecho[]) => ciclos.slice(-CICLOS_VISIBLES - 1);

/** Desde cuándo hay que leer las series. */
export const desdeCuando = (ciclos: readonly CicloHecho[], hoy: string): string =>
  inicioDeFecha(ciclosQueMira(ciclos)[0]?.dias[0]?.fecha ?? hoy).toISOString();

const serieDeFila = (fila: FilaDeSerieDeCiclo): SerieDeCiclo => ({
  sesionId: fila.sesion_id,
  rutinaId: fila.rutina_id,
  ejercicioId: fila.ejercicio_id,
  nombre: fila.nombre,
  grupo: fila.grupo_principal as Grupo,
  secundario: fila.grupo_secundario as Grupo | null,
  peso: fila.peso_kg,
  reps: fila.reps,
  rir: fila.rir,
});

/** Una entrada por ciclo, del más viejo al actual (HU-GYM-23, criterio 4). */
export function armarVolumen(
  ciclos: readonly CicloHecho[],
  filas: readonly FilaDeSerieDeCiclo[],
): readonly VolumenDeCiclo[] {
  const porFecha = new Map<string, SerieDeCiclo[]>();
  for (const fila of filas) {
    const fecha = fechaLocal(new Date(fila.inicio));
    porFecha.set(fecha, [...(porFecha.get(fecha) ?? []), serieDeFila(fila)]);
  }
  const todos = ciclosQueMira(ciclos).map((ciclo) => {
    const series = ciclo.dias.flatMap(({ fecha }) => porFecha.get(fecha) ?? []);
    return { ciclo, series, volumen: calcularVolumen(series) };
  });
  return todos
    .map((uno, i) => {
      const anterior = todos[i - 1];
      // A medio ciclo siempre parecería que falta volumen.
      const comparable = uno.ciclo.terminado && anterior;
      return { ...uno, cambio: comparable ? calcularCambio(uno.volumen, anterior.volumen) : null };
    })
    .slice(-CICLOS_VISIBLES);
}
