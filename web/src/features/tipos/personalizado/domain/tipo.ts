// Módulo del tipo Personalizado (ADR 0011, HU-15). KPI = la métrica principal en su periodo.
import { RELEASES } from '../../domain/claves.ts';
import { NIVELES_DE_CHECK_IN, type TipoDeSeguimiento } from '../../domain/contrato.ts';
import { diasDesdeLaUltimaSesion } from '../../domain/comunes.ts';
import { valorDeMetrica } from './calculos.ts';
import { esquemaDatosPersonalizado, type DatosPersonalizado } from './esquema.ts';
import { esquemaConfigPersonalizado, metricaPrincipal, type ConfigPersonalizado } from './metrica.ts';

export const DIAS_SIN_REGISTRO_PARA_ALERTA = 7;

export const tipoPersonalizado: TipoDeSeguimiento<DatosPersonalizado, ConfigPersonalizado> = {
  clave: 'PERSONALIZADO',
  nombre: 'Personalizado',
  release: RELEASES.R1A,
  esquemaDatos: esquemaDatosPersonalizado,
  esquemaConfig: esquemaConfigPersonalizado,
  calcularKpiPrincipal({ checkIns, config, hoy }) {
    const metrica = metricaPrincipal(config.metricas);
    if (!metrica) return { nombre: 'Sin métricas', valor: null, meta: null, unidad: '', direccion: 'MAS', rango: null };
    return {
      nombre: metrica.nombre,
      valor: valorDeMetrica(checkIns, metrica, hoy),
      meta: metrica.meta,
      unidad: metrica.unidad,
      direccion: metrica.direccion,
      rango: metrica.rango,
    };
  },
  preguntasDeReflexion: [{ texto: '¿Cómo te fue y qué aprendiste?', nivel: NIVELES_DE_CHECK_IN.ESTANDAR }],
  reglasDeAlerta: [
    {
      clave: 'personalizado-sin-registro',
      prioridad: 2,
      evaluar({ checkIns, hoy }) {
        const dias = diasDesdeLaUltimaSesion(checkIns, hoy);
        if (dias === null || dias < DIAS_SIN_REGISTRO_PARA_ALERTA) return null;
        return `Llevas ${dias} días sin registrar este hábito`;
      },
    },
  ],
  manualDelAgente:
    'Personalizado: métricas definidas por la persona (número, duración, sí/no, escala 1–5, texto o lista). ' +
    'Cada una tiene dirección (más, menos o rango) y periodo. Interpreta el % de cumplimiento ya calculado; no sumes valores.',
};
