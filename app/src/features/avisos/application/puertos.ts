import type { TipoDeRecordatorio } from '../domain/programar';

export type RecordatorioDelDia = {
  readonly id: string;
  readonly tipo: TipoDeRecordatorio;
  readonly minuto: number;
  readonly titulo: string;
  readonly texto: string;
};

export type Notificacion = Pick<RecordatorioDelDia, 'id' | 'tipo' | 'titulo' | 'texto'> & {
  readonly momento: Date;
};

/** Quién hace sonar el teléfono. Lo implementa `expo-notifications` en `infrastructure/`. */
export type ServicioDeNotificaciones = {
  /** Pregunta solo la primera vez. `false`: la persona no quiere notificaciones. */
  readonly pedirPermiso: () => Promise<boolean>;
  /** Quita todo lo programado y deja solo esto. */
  readonly reemplazar: (notificaciones: readonly Notificacion[]) => Promise<void>;
};

/** Lo último que se programó en este teléfono. Con eso se sabe qué ya sonó y qué va a la bandeja. */
export type Programado = {
  readonly fecha: string;
  readonly suenan: readonly { readonly id: string; readonly minuto: number }[];
  readonly aBandeja: readonly RecordatorioDelDia[];
};

export type MemoriaDeAvisos = {
  readonly leer: () => Promise<Programado | null>;
  readonly guardar: (programado: Programado) => Promise<void>;
};
