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
export { DIRECCIONES_DE_KPI } from './domain/contrato.ts';
export type { DireccionKpi } from './domain/contrato.ts';
export { redondear, esSesion, sesionesDeLaSemana, diasDesdeLaUltimaSesion } from './domain/comunes.ts';
export { esquemaDatosPersonalizado } from './personalizado/domain/esquema.ts';
export type { DatosPersonalizado } from './personalizado/domain/esquema.ts';
export { esquemaMetricas, metricaNueva } from './personalizado/domain/metrica.ts';
export type { Metrica } from './personalizado/domain/metrica.ts';
export { COLUMNAS_METRICA, guardarMetricas, metricasDesdeFilas } from './personalizado/infrastructure/metricas.ts';
export type { FilaMetrica } from './personalizado/infrastructure/metricas.ts';
export { EditorDeMetricas } from './personalizado/presentation/EditorDeMetricas.tsx';
export { FORMULARIOS_DE_TIPO } from './presentation/mapa.ts';
export type { FormularioDelTipo, PropsFormularioDelTipo } from './presentation/formularios.ts';
export { PantallaRutinas } from './fuerza/presentation/PantallaRutinas.tsx';
export { PantallaSesion } from './fuerza/presentation/PantallaSesion.tsx';
export { PantallaBiblioteca } from './lectura/presentation/PantallaBiblioteca.tsx';
export { PantallaLibro } from './lectura/presentation/PantallaLibro.tsx';
export { FUERZAS_DE_RELACION, MINIMO_DE_PARES, calcularRelacion, promedio as promedioBienestar } from './bienestar/domain/calculos.ts';
export type { FuerzaDeRelacion, Relacion } from './bienestar/domain/calculos.ts';
export { esquemaDatosBienestar } from './bienestar/domain/tipo.ts';
export type { DatosBienestar } from './bienestar/domain/tipo.ts';
export { useLibros } from './lectura/application/useLectura.ts';
export { PantallaProyectos } from './proyecto/presentation/PantallaProyectos.tsx';
export type { AreaParaProyecto } from './proyecto/presentation/PantallaProyectos.tsx';
export { PantallaProyecto } from './proyecto/presentation/PantallaProyecto.tsx';
export { useLlevarRojosAProblemas, useProyectos } from './proyecto/application/useProyectos.ts';
export { porcentajeDeResultado, esquemaMedicionResultado, TIPOS_DE_MEDICION } from './proyecto/domain/okr.ts';
export { PantallaHabilidades } from './habilidad/presentation/PantallaHabilidades.tsx';
export { useHabilidades } from './habilidad/application/useHabilidades.ts';
export { calcularRetencion, COLORES_DE_RETENCION, DIAS_DE_RETENCION, SIN_RETENCION } from './habilidad/domain/retencion.ts';
export type { ColorDeRetencion, RepasoRespondido, Retencion } from './habilidad/domain/retencion.ts';
