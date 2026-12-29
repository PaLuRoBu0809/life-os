import {
  marcar,
  numeroDe,
  pasosDe,
  pendientes,
  porResponder,
  siguienteDe,
  SIN_EMPEZAR,
  tarjetaDe,
} from './recorrido';

const SIN_GIMNASIO = pasosDe(SIN_EMPEZAR, { activo: false, conCiclo: false });
const CON_GIMNASIO = pasosDe(SIN_EMPEZAR, { activo: true, conCiclo: false });

it('la bienvenida es el paso 1; Gimnasio solo aparece si está activo (HU-AJU-07)', () => {
  expect(SIN_GIMNASIO).toEqual(['areas', 'horario', 'avisos']);
  expect(numeroDe(SIN_GIMNASIO, 'horario')).toBe(3);
  expect(CON_GIMNASIO).toEqual(['areas', 'gimnasio', 'horario', 'avisos']);
  expect(numeroDe(CON_GIMNASIO, 'horario')).toBe(4);
});

it('si ya armó su ciclo en Gimnasio, el paso no sale; si lo hizo aquí, sigue contando', () => {
  const conCiclo = { activo: true, conCiclo: true };
  expect(pasosDe(SIN_EMPEZAR, conCiclo)).toEqual(SIN_GIMNASIO);
  expect(pasosDe(marcar(SIN_EMPEZAR, 'gimnasio', 'hecho'), conCiclo)).toEqual(CON_GIMNASIO);
});

it('saltar deja el paso pendiente y sigue con el próximo', () => {
  const saltado = marcar(SIN_EMPEZAR, 'areas', 'saltado');
  expect(pendientes(saltado, SIN_GIMNASIO)).toContain('areas');
  expect(siguienteDe(saltado, SIN_GIMNASIO, 'areas')).toBe('horario');
  expect(siguienteDe(saltado, CON_GIMNASIO, 'areas')).toBe('gimnasio');
  expect(porResponder(saltado, SIN_GIMNASIO)).toBe('horario');
});

it('hacer un paso saltado lo quita de los pendientes', () => {
  const hecho = marcar(marcar(SIN_EMPEZAR, 'areas', 'saltado'), 'areas', 'hecho');
  expect(hecho).toMatchObject({ hechos: ['areas'], saltados: [] });
});

it('después del último no sigue nada', () => {
  expect(siguienteDe(SIN_EMPEZAR, SIN_GIMNASIO, 'avisos')).toBeNull();
});

it('la tarjeta sale al cerrar el recorrido con pasos pendientes y no vuelve si se cierra', () => {
  const de = (recorrido: typeof SIN_EMPEZAR) => tarjetaDe(recorrido, SIN_GIMNASIO);
  const conUno = marcar(marcar(SIN_EMPEZAR, 'areas', 'hecho'), 'avisos', 'hecho');
  expect(de(conUno)).toBeNull();
  expect(de({ ...conUno, cerrado: true })?.titulo).toBe('Te falta 1 paso');
  expect(de({ ...SIN_EMPEZAR, cerrado: true })).toEqual({
    titulo: 'Te faltan 3 pasos',
    descripcion: 'Áreas, Horario y Avisos. Así tu día sale más completo.',
  });
  expect(de({ ...SIN_EMPEZAR, cerrado: true, tarjetaCerrada: true })).toBeNull();
  expect(de({ ...marcar(conUno, 'horario', 'hecho'), cerrado: true })).toBeNull();
});
