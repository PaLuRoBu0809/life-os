import { limpiarCodigo, saludar } from './cuenta';
import { FALLAS_DE_CUENTA, MENSAJE_DE_FALLA } from './errores';

describe('limpiarCodigo', () => {
  it.each([
    ['123456', '123456'],
    [' 123 456 ', '123456'],
    ['123-4567', '123456'],
    ['abc', ''],
  ])('"%s" queda "%s"', (texto, codigo) => expect(limpiarCodigo(texto)).toBe(codigo));
});

describe('saludar', () => {
  it('usa el nombre', () => expect(saludar(' Ana ')).toBe('Hola, Ana'));
  it.each([null, '', '  '])('sin nombre saluda igual', (nombre) =>
    expect(saludar(nombre)).toBe('Hola'),
  );
});

it('toda falla tiene un mensaje', () => {
  for (const falla of FALLAS_DE_CUENTA) expect(MENSAJE_DE_FALLA[falla]).toMatch(/\.$/);
});
