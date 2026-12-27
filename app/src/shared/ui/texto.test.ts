import { clasesDeTexto } from './texto';

const fuentes = (clases: string) => clases.split(' ').filter((c) => c.startsWith('font-'));

describe('clasesDeTexto', () => {
  it('usa el peso de su variante', () => {
    expect(fuentes(clasesDeTexto('titulo'))).toEqual(['font-negrita']);
    expect(fuentes(clasesDeTexto('cuerpo'))).toEqual(['font-normal']);
  });

  it('al cambiar el peso queda una sola fuente', () => {
    expect(fuentes(clasesDeTexto('cuerpo', 'negrita'))).toEqual(['font-negrita']);
  });
});
