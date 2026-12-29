import vectores from '../../../../../contracts/vectores-constancia.json';
import {
  calcularConstancia,
  periodoDeConstancia,
  type DiaResumido,
  type Pausas,
} from './constancia';

it.each(vectores.casos)('$nombre', ({ dias, pausas, hoyCerrado, esperado }) => {
  const periodo = periodoDeConstancia(vectores.hoy, hoyCerrado);
  expect(calcularConstancia(dias as readonly DiaResumido[], pausas as Pausas, periodo)).toEqual(
    esperado,
  );
});
