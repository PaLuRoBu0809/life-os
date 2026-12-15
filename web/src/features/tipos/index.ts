export { CATALOGO_DE_TIPOS, CLAVES_DE_TIPO, RELEASES, esClaveTipo } from './domain/claves.ts';
export type { ClaveTipo, EntradaDelCatalogo, Release } from './domain/claves.ts';
export { ESTADOS_DE_CHECK_IN, NIVELES_DE_CHECK_IN, evaluarAlertas } from './domain/contrato.ts';
export type {
  Alerta,
  CheckInDelTipo,
  EntradaDelTipo,
  EstadoCheckIn,
  NivelCheckIn,
  PreguntaDeReflexion,
  ReglaAlerta,
  TipoDeSeguimiento,
  ValorKpi,
} from './domain/contrato.ts';
export { crearRegistro, registroDeTipos } from './domain/registro.ts';
export type { EstadoDelTipo, RegistroDeTipos, TipoRegistrado } from './domain/registro.ts';
export { esquemaDatosPersonalizado } from './personalizado/domain/esquema.ts';
export type { DatosPersonalizado } from './personalizado/domain/esquema.ts';
