import { describe, expect, it } from 'vitest';
import {
  ERRORES_DE_ENLACE,
  esquemaCorreo,
  esquemaNombreVisible,
  leerErrorDeRetorno,
  necesitaZonaHoraria,
} from './perfil.ts';

describe('esquemaNombreVisible', () => {
  it('acepta un nombre y le quita espacios', () => {
    expect(esquemaNombreVisible.parse('  Pablo ')).toBe('Pablo');
  });

  it('rechaza vacío y más de 60 caracteres', () => {
    expect(esquemaNombreVisible.safeParse('   ').success).toBe(false);
    expect(esquemaNombreVisible.safeParse('a'.repeat(61)).success).toBe(false);
  });
});

describe('esquemaCorreo', () => {
  it('acepta un correo válido y rechaza uno incompleto', () => {
    expect(esquemaCorreo.parse(' isaac@correo.com ')).toBe('isaac@correo.com');
    expect(esquemaCorreo.safeParse('isaac@').success).toBe(false);
  });
});

describe('necesitaZonaHoraria', () => {
  it('es true solo si el perfil no tiene zona', () => {
    expect(necesitaZonaHoraria({ userId: 'u', nombreVisible: 'P', zonaHoraria: null })).toBe(true);
    expect(necesitaZonaHoraria({ userId: 'u', nombreVisible: 'P', zonaHoraria: 'America/Bogota' })).toBe(false);
  });
});

describe('leerErrorDeRetorno', () => {
  it('sin error devuelve null', () => {
    expect(leerErrorDeRetorno('#access_token=x', '')).toBeNull();
  });

  it('reconoce el enlace vencido', () => {
    expect(
      leerErrorDeRetorno('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid', ''),
    ).toBe(ERRORES_DE_ENLACE.VENCIDO);
  });

  it('reconoce Google cancelado (en la consulta)', () => {
    expect(leerErrorDeRetorno('', '?error=access_denied')).toBe(ERRORES_DE_ENLACE.CANCELADO);
  });

  it('otros errores', () => {
    expect(leerErrorDeRetorno('#error=server_error', '')).toBe(ERRORES_DE_ENLACE.OTRO);
  });
});
