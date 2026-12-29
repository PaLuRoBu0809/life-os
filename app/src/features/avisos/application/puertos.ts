export type Notificacion = {
  readonly id: string;
  readonly titulo: string;
  readonly texto: string;
  readonly momento: Date;
};

/** Quién hace sonar el teléfono. Lo implementa `expo-notifications` en `infrastructure/`. */
export type ServicioDeNotificaciones = {
  /** Pregunta solo la primera vez. `false`: la persona no quiere notificaciones. */
  readonly pedirPermiso: () => Promise<boolean>;
  /** Quita todo lo programado y deja solo esto. */
  readonly reemplazar: (notificaciones: readonly Notificacion[]) => Promise<void>;
};
