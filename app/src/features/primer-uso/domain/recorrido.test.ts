import {
  marcar,
  numeroDe,
  pendientes,
  porResponder,
  siguienteDe,
  SIN_EMPEZAR,
  tarjetaDe,
  TOTAL_PASOS,
} from './recorrido';

it('la bienvenida es el paso 1 y las áreas el 2', () => {
  expect([numeroDe('areas'), numeroDe('avisos'), TOTAL_PASOS]).toEqual([2, 4, 4]);
});

it('saltar deja el paso pendiente y sigue con el próximo', () => {
  const saltado = marcar(SIN_EMPEZAR, 'areas', 'saltado');
  expect(pendientes(saltado)).toContain('areas');
  expect(siguienteDe(saltado, 'areas')).toBe('horario');
  expect(porResponder(saltado)).toBe('horario');
});

it('hacer un paso saltado lo quita de los pendientes', () => {
  const hecho = marcar(marcar(SIN_EMPEZAR, 'areas', 'saltado'), 'areas', 'hecho');
  expect(hecho).toMatchObject({ hechos: ['areas'], saltados: [] });
});

it('después del último no sigue nada', () => {
  expect(siguienteDe(SIN_EMPEZAR, 'avisos')).toBeNull();
});

it('la tarjeta sale al cerrar el recorrido con pasos pendientes y no vuelve si se cierra', () => {
  const conUno = marcar(marcar(SIN_EMPEZAR, 'areas', 'hecho'), 'avisos', 'hecho');
  expect(tarjetaDe(conUno)).toBeNull();
  expect(tarjetaDe({ ...conUno, cerrado: true })?.titulo).toBe('Te falta 1 paso');
  expect(tarjetaDe({ ...SIN_EMPEZAR, cerrado: true })).toEqual({
    titulo: 'Te faltan 3 pasos',
    descripcion: 'Áreas, Horario y Avisos. Así tu día sale más completo.',
  });
  expect(tarjetaDe({ ...SIN_EMPEZAR, cerrado: true, tarjetaCerrada: true })).toBeNull();
  expect(tarjetaDe({ ...marcar(conUno, 'horario', 'hecho'), cerrado: true })).toBeNull();
});
