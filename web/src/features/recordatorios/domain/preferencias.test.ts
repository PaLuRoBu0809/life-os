import { describe, expect, it } from 'vitest';
import { esquemaPreferencias, estadoDeRecordatorios, horaCorta, llaveABytes } from './preferencias.ts';

describe('preferencias de recordatorios (HU-10)', () => {
  it('límite de 0 a 20 y horas HH:MM', () => {
    expect(esquemaPreferencias.safeParse({ limiteDiario: 4, silencioDesde: '22:00', silencioHasta: '07:00' }).success).toBe(true);
    expect(esquemaPreferencias.safeParse({ limiteDiario: 21, silencioDesde: '22:00', silencioHasta: '07:00' }).success).toBe(false);
    expect(esquemaPreferencias.safeParse({ limiteDiario: 4, silencioDesde: '24:00', silencioHasta: '07:00' }).success).toBe(false);
    expect(horaCorta('22:00:00')).toBe('22:00');
  });

  it('convierte la llave base64url a bytes', () => {
    expect([...llaveABytes('AQID_-8')]).toEqual([1, 2, 3, 255, 239]);
  });

  it('estado según soporte, llave, permiso y suscripción', () => {
    const base = { soportaPush: true, llavePublica: 'x', permiso: 'default' as NotificationPermission, suscrito: false };
    expect(estadoDeRecordatorios({ ...base, soportaPush: false })).toBe('NO_SOPORTADO');
    expect(estadoDeRecordatorios({ ...base, llavePublica: undefined })).toBe('SIN_CONFIGURAR');
    expect(estadoDeRecordatorios({ ...base, permiso: 'denied' })).toBe('BLOQUEADO');
    expect(estadoDeRecordatorios(base)).toBe('INACTIVO');
    expect(estadoDeRecordatorios({ ...base, permiso: 'granted', suscrito: true })).toBe('ACTIVO');
  });
});
