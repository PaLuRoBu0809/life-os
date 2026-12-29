import { column, Schema, Table } from '@powersync/common';

/**
 * Espejo local de `supabase/migrations/`. Cambian en el mismo PR (ADR 0017).
 * SQLite solo guarda texto y números: fechas y JSON van como texto, sí/no como 1 y 0 (ver `convertir.ts`).
 */
const COMUNES = {
  user_id: column.text,
  creado_en: column.text,
  actualizado_en: column.text,
  borrado_en: column.text,
};

// La versión que la persona tenía delante al editar: con ella se sabe si pisó un cambio que no vio.
const OPCIONES = { trackPrevious: { columns: ['actualizado_en'] } };

/** En orden de subida: un bloque necesita que su día ya exista; una rutina, sus ejercicios. */
const TABLAS_LOCALES = {
  perfil: new Table(
    {
      ...COMUNES,
      nombre: column.text,
      zona_horaria: column.text,
      hora_despertar: column.text,
      hora_cierre: column.text,
      horario_fin_semana: column.text,
      hora_limite_organiza: column.text,
      primer_uso: column.text,
      unidad_peso: column.text,
      formato_hora: column.text,
      primer_dia_semana: column.text,
    },
    OPCIONES,
  ),
  area_config: new Table(
    {
      ...COMUNES,
      area: column.text,
      estado: column.text,
      color: column.text,
      pausada_desde: column.text,
    },
    OPCIONES,
  ),
  config_avisos: new Table(
    {
      ...COMUNES,
      tipos: column.text,
      anticipacion_min: column.integer,
      limite_diario: column.integer,
      silencio_desde: column.text,
      silencio_hasta: column.text,
    },
    OPCIONES,
  ),
  dia: new Table(
    {
      ...COMUNES,
      fecha: column.text,
      estado: column.text,
      energia: column.text,
      horas_sueno: column.real,
      bloque_foco_id: column.text,
      idea_aplicada: column.integer,
      cerrado_en: column.text,
      hora_despertar: column.text,
      hora_cierre: column.text,
      hora_limite_organiza: column.text,
    },
    { ...OPCIONES, indexes: { por_fecha: ['fecha'] } },
  ),
  bloque: new Table(
    {
      ...COMUNES,
      dia_id: column.text,
      inicio: column.text,
      fin: column.text,
      area: column.text,
      titulo: column.text,
      objeto_tipo: column.text,
      objeto_id: column.text,
      estado: column.text,
      resultado: column.text,
      origen: column.text,
      id_evento_google: column.text,
    },
    { ...OPCIONES, indexes: { por_dia: ['dia_id'], por_inicio: ['inicio'] } },
  ),
  aviso: new Table(
    {
      ...COMUNES,
      grupo: column.text,
      tipo: column.text,
      texto: column.text,
      ruta: column.text,
      visto_en: column.text,
    },
    { ...OPCIONES, indexes: { por_fecha: ['creado_en'] } },
  ),
  config_gym: new Table(
    {
      ...COMUNES,
      estatura_cm: column.real,
      umbral_rir: column.integer,
      asistente_cerrado: column.integer,
      recordar_medidas: column.integer,
    },
    OPCIONES,
  ),
  ejercicio: new Table(
    {
      ...COMUNES,
      nombre: column.text,
      grupo_principal: column.text,
      grupo_secundario: column.text,
      descanso_seg: column.integer,
      vibrar_descanso: column.integer,
      incremento_kg: column.real,
    },
    OPCIONES,
  ),
  rutina: new Table({ ...COMUNES, nombre: column.text, color: column.integer }, OPCIONES),
  rutina_ejercicio: new Table(
    {
      ...COMUNES,
      rutina_id: column.text,
      ejercicio_id: column.text,
      orden: column.integer,
      series: column.integer,
    },
    { ...OPCIONES, indexes: { por_rutina: ['rutina_id'] } },
  ),
  ciclo: new Table({ ...COMUNES, pasos: column.text }, OPCIONES),
  ciclo_dia: new Table(
    {
      ...COMUNES,
      fecha: column.text,
      vuelta: column.integer,
      orden: column.integer,
      total: column.integer,
      rutina_id: column.text,
      estado: column.text,
      recupera: column.text,
    },
    { ...OPCIONES, indexes: { por_fecha: ['fecha'] } },
  ),
  fase_gym: new Table({ ...COMUNES, fecha: column.text, fase: column.text }, OPCIONES),
  medida_cuerpo: new Table(
    {
      ...COMUNES,
      fecha: column.text,
      peso_kg: column.real,
      cintura_cm: column.real,
      cuello_cm: column.real,
    },
    { ...OPCIONES, indexes: { por_fecha: ['fecha'] } },
  ),
  meta_gym: new Table(
    {
      ...COMUNES,
      tipo: column.text,
      estado: column.text,
      ejercicio_id: column.text,
      inicio: column.text,
      valor_inicial: column.real,
      valor: column.real,
      fecha: column.text,
      incluir_en_total: column.integer,
      niveles: column.text,
    },
    OPCIONES,
  ),
  sesion_gym: new Table(
    {
      ...COMUNES,
      bloque_id: column.text,
      rutina_id: column.text,
      inicio: column.text,
      fin: column.text,
    },
    { ...OPCIONES, indexes: { por_bloque: ['bloque_id'] } },
  ),
  sesion_ejercicio: new Table(
    {
      ...COMUNES,
      sesion_id: column.text,
      ejercicio_id: column.text,
      orden: column.integer,
      series: column.integer,
      terminado: column.integer,
      objetivo_peso_kg: column.real,
      objetivo_reps: column.integer,
      objetivo_rir: column.integer,
      proximo_peso_kg: column.real,
      proximo_reps: column.integer,
      proximo_rir: column.integer,
    },
    { ...OPCIONES, indexes: { por_sesion: ['sesion_id'], por_ejercicio: ['ejercicio_id'] } },
  ),
  serie: new Table(
    {
      ...COMUNES,
      sesion_id: column.text,
      ejercicio_id: column.text,
      hecha_en: column.text,
      peso_kg: column.real,
      reps: column.integer,
      rir: column.integer,
      descanso_seg: column.integer,
      uno_rm_estimado: column.real,
    },
    { ...OPCIONES, indexes: { por_sesion: ['sesion_id'], por_ejercicio: ['ejercicio_id'] } },
  ),
  resumen_dia: new Table(
    {
      ...COMUNES,
      fecha: column.text,
      planeados: column.integer,
      hechos: column.integer,
      parciales: column.integer,
      cumplimiento: column.integer,
      minutos: column.integer,
      areas: column.text,
      version_formula: column.integer,
    },
    { ...OPCIONES, indexes: { por_fecha: ['fecha'] } },
  ),
};

export const ESQUEMA = new Schema(TABLAS_LOCALES);

type FilasLocales = (typeof ESQUEMA)['types'];
export type NombreDeTabla = keyof FilasLocales;
export type Fila<T extends NombreDeTabla> = FilasLocales[T];

type Automaticas = 'id' | keyof typeof COMUNES;
/** Lo que una acción puede escribir: el id, el dueño y las fechas los pone `guardarFila`. */
export type Cambios<T extends NombreDeTabla> = Partial<Omit<Fila<T>, Automaticas>>;

export const TABLAS = Object.keys(TABLAS_LOCALES) as readonly NombreDeTabla[];

export const columnasDe = (tabla: NombreDeTabla): readonly string[] =>
  TABLAS_LOCALES[tabla].columns.map(({ name }) => name);
