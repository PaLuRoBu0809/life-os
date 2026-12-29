import type { NombreDeTabla } from './esquema';

const JSON_EN_TEXTO: Partial<Record<NombreDeTabla, readonly string[]>> = {
  perfil: ['horario_fin_semana', 'primer_uso'],
  config_avisos: ['tipos'],
  bloque: ['resultado'],
  ciclo: ['pasos'],
  resumen_dia: ['areas'],
  meta_gym: ['niveles'],
};
const SI_O_NO: Partial<Record<NombreDeTabla, readonly string[]>> = {
  dia: ['idea_aplicada'],
  config_gym: ['asistente_cerrado', 'recordar_medidas'],
  meta_gym: ['incluir_en_total'],
  ejercicio: ['vibrar_descanso'],
  sesion_ejercicio: ['terminado'],
};

/** De como lo guarda SQLite a como lo espera Postgres. */
export function convertirParaSubir(
  tabla: NombreDeTabla,
  datos: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  const fila = { ...datos };
  for (const columna of JSON_EN_TEXTO[tabla] ?? []) {
    const valor = fila[columna];
    if (typeof valor === 'string') fila[columna] = JSON.parse(valor);
  }
  for (const columna of SI_O_NO[tabla] ?? []) {
    const valor = fila[columna];
    if (typeof valor === 'number') fila[columna] = valor === 1;
  }
  return fila;
}
